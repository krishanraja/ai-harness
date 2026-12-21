#!/usr/bin/env node
/**
 * The observer: what actually happened, collected nightly, never interpreted.
 *
 * This is the input half of the learning loop. It measures and records; it does
 * not reason. Reasoning happens once a week, over the ledger, in a separate job
 * with a deterministic gate after it. Keeping the two apart is what stops the
 * system from quietly rewriting its own evidence.
 *
 * What it reads, all of it reachable from a cloud job with no machine awake:
 *
 *   rulings        `Ruling (Krish, YYYY-MM-DD): ...` and `Krish, YYYY-MM-DD: ...`
 *                  in commit bodies across the fleet. The highest-value corpus,
 *                  already in use, machine-detectable, and it needs no new habit.
 *   reverts        a revert is a correction with the reason usually attached.
 *   inbound-edit   a canon block edited in place, from the reconciler.
 *   waiting        the "waiting on Krish" bullets in every NOW.md, because a
 *                  thing that stays on that list for weeks is itself evidence.
 *   audit          findings from scripts/audit-harness.mjs.
 *
 * The ledger is state/observations/YYYY-MM.jsonl: append-only, one JSON object
 * per line, committed so it is diffable and cannot be quietly rewritten. Each
 * line carries a stable id, so a re-run over the same window adds nothing.
 *
 * The window starts at the last recorded head per repository, never at "the
 * last 24 hours". A night the observer did not run must not become a night the
 * evidence skipped.
 *
 *   node scripts/observe.mjs [--dry-run] [--repo <name>] [--since-days <n>]
 *
 * FLEET_TOKEN is required. Without it the run fails loudly rather than
 * recording an empty night that looks like a quiet one.
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync, appendFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { Gh } from './lib/github.mjs'
import {
  observationId, extractRulings, rulingKey, seenRulingKeys, parseAuditReport, parseReconcileReport,
  bootstrapStanding, updateStanding, proposalRows,
} from './lib/observe-parse.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const args = process.argv.slice(2)
const has = (f) => args.includes(f)
const flag = (f) => { const i = args.indexOf(f); return i === -1 ? null : args[i + 1] }

const dryRun = has('--dry-run')
const only = flag('--repo')
const sinceDays = Number(flag('--since-days') || 0)
const token = process.env.FLEET_TOKEN
if (!token) {
  console.error('::error::FLEET_TOKEN is not set. The observer reads commit history across the fleet from one job and cannot do it without a cross-repository credential. An observer that records nothing looks exactly like a quiet night, which is why this fails instead.')
  process.exit(1)
}

const fleet = parseYaml(readFileSync(join(HARNESS, 'state/fleet.yaml'), 'utf8'))
const gh = new Gh(token, { owner: fleet.owner })
const today = new Date().toISOString().slice(0, 10)
const month = today.slice(0, 7)

const LEDGER_DIR = join(HARNESS, 'state/observations')
const CURSOR = join(LEDGER_DIR, 'cursor.json')
const LEDGER = join(LEDGER_DIR, `${month}.jsonl`)
mkdirSync(LEDGER_DIR, { recursive: true })

// Every id already in the ledger, so a re-run over an overlapping window is a
// no-op rather than a duplicate. Reads every month, not just this one, because
// a window can straddle a month boundary.
const seen = new Set()
const ledgerRows = []
for (const f of existsSync(LEDGER_DIR) ? readdirSync(LEDGER_DIR) : []) {
  if (!f.endsWith('.jsonl')) continue
  for (const line of readFileSync(join(LEDGER_DIR, f), 'utf8').split('\n')) {
    if (!line.trim()) continue
    try { const row = JSON.parse(line); seen.add(row.id); ledgerRows.push(row) } catch { /* a malformed line is not a reason to stop */ }
  }
}
// The same ruling quoted in several commits is one decision, not a pattern.
const rulingKeys = seenRulingKeys(ledgerRows)

const cursor = existsSync(CURSOR) ? JSON.parse(readFileSync(CURSOR, 'utf8')) : {}
const cursorBefore = JSON.stringify(cursor)
const fresh = []
const id = observationId

function record(o) {
  const row = { id: id(o), seen_at: today, ...o }
  if (seen.has(row.id)) return false
  seen.add(row.id)
  fresh.push(row)
  return true
}

// the patterns
//
// Rulings (`Ruling (Krish, DATE): ...` and `Krish, DATE: ...`) are parsed in
// scripts/lib/observe-parse.mjs, where they are tested. Each ruling is unwrapped
// on its own and deduped by its text across commits.
const WAITING_HEAD = /^##\s+What is next and what is waiting on Krish\s*$/m

const stats = { repos: 0, commits: 0, rulings: 0, rulingsRepeated: 0, reverts: 0, waiting: 0, canaries: 0, proposals: 0, proposalRows: 0, standingOpened: 0, standingClosed: 0 }
const unread = []

for (const repo of fleet.repos) {
  if (only && repo.name !== only) continue
  const name = repo.name
  try {
    const { branch } = await gh.defaultBranch(name)

    // the window
    // Start at the last commit this observer recorded for this repository. Only
    // when there is no cursor at all does it fall back to a bounded lookback,
    // and that fallback is stated in the run rather than assumed.
    let since = cursor[name]
    let windowNote = `since ${since}`
    let backfill = false
    if (!since) {
      const days = sinceDays || 14
      since = new Date(Date.now() - days * 86400000).toISOString()
      windowNote = `first run, last ${days} days`
      // Everything a first run finds already happened and was probably already
      // acted on. Marking it keeps the first weekly proposal from reading like
      // a backlog of urgent new evidence, which would train you to skim it.
      backfill = true
    }
    const q = since.includes('T') ? `since=${encodeURIComponent(since)}` : `sha=${branch}`
    let commits = await gh.req('GET', `/repos/${fleet.owner}/${name}/commits?${q}&per_page=100`)
    // A busy week can pass 100 commits. Page a since-window rather than silently
    // dropping the oldest, which are the ones the cursor already skipped past.
    for (let page = 2; since.includes('T') && commits.length === (page - 1) * 100 && page <= 5; page++) {
      commits = commits.concat(await gh.req('GET', `/repos/${fleet.owner}/${name}/commits?${q}&per_page=100&page=${page}`))
    }

    // When the cursor is a sha, the API returns history from that sha backwards,
    // so trim to the commits that came after it.
    let list = commits
    if (!since.includes('T')) {
      const at = commits.findIndex((c) => c.sha.startsWith(since))
      list = at === -1 ? commits : commits.slice(0, at)
    }
    stats.commits += list.length

    for (const c of list) {
      const msg = c.commit.message || ''
      const subject = msg.split('\n')[0]

      for (const r of extractRulings(msg)) {
        const key = rulingKey(r.quote, r.dated)
        if (rulingKeys.has(key)) { stats.rulingsRepeated++; continue }
        if (record({
          source: 'commit', repo: name, evidence: c.sha.slice(0, 12), class: 'ruling',
          dated: r.dated, quote: r.quote, ruling_key: key,
          author: c.commit.author?.name || null, url: c.html_url, backfill,
        })) { rulingKeys.add(key); stats.rulings++ }
      }

      // A revert is a correction whose reason is usually in the body. Worth
      // recording even when the body is thin: the pattern is the signal.
      if (/^Revert\b/i.test(subject) || /^revert\(/i.test(subject)) {
        if (record({
          source: 'commit', repo: name, evidence: c.sha.slice(0, 12), class: 'revert',
          dated: (c.commit.author?.date || '').slice(0, 10),
          quote: msg.split('\n').filter(Boolean).slice(0, 4).join(' ').replace(/\s+/g, ' ').slice(0, 400),
          author: c.commit.author?.name || null, url: c.html_url, backfill,
        })) stats.reverts++
      }
    }

    if (list.length) cursor[name] = list[0].sha.slice(0, 12)
    else if (!cursor[name]) cursor[name] = (commits[0]?.sha || '').slice(0, 12) || null

    // what is waiting on Krish
    // A bullet that has sat on this list for weeks is evidence about the system,
    // not just about the repository. The proposer decides what that means.
    const now = await gh.getFile(name, 'NOW.md', branch)
    if (now) {
      const at = now.text.search(WAITING_HEAD)
      if (at !== -1) {
        const rest = now.text.slice(at).split('\n').slice(1)
        for (const line of rest) {
          if (/^##\s/.test(line)) break
          const m = line.match(/^-\s+(?:\*\*)?Waiting on Krish(?:\*\*)?[^:]*:\s*(.+)$/i) || line.match(/^-\s+(.+)$/)
          if (!m) continue
          const quote = m[1].replace(/\s+/g, ' ').trim()
          if (quote.length < 12) continue
          if (/^Next:/i.test(quote)) continue
          if (record({
            source: 'now', repo: name, evidence: `${branch}:NOW.md`, class: 'waiting',
            dated: today, quote: quote.slice(0, 400), author: null,
            url: `https://github.com/${fleet.owner}/${name}/blob/${branch}/NOW.md`,
          })) stats.waiting++
        }
      }
    }

    // Counted once it was read to the end, so the heartbeat never claims a repository it did not see.
    stats.repos++
    console.log(`${name.padEnd(24)} ${String(list.length).padStart(3)} commits (${windowNote})`)
  } catch (e) {
    unread.push(name)
    console.log(`::warning::${name}: ${e.message}`)
  }
}

// findings from this repository
// The audit and the reconciler already write findings. Folding them into the same
// ledger means the weekly proposer reads one stream, not four.
//
// An audit finding is a standing condition. It is recorded once when it opens
// (or reopens after closing), never again while it stays open, and the date it
// closed is kept in state/observations/standing.json. Keying it by the date, as
// this did before, re-recorded the same condition every night.
const STANDING = join(LEDGER_DIR, 'standing.json')
const standingBefore = existsSync(STANDING) ? readFileSync(STANDING, 'utf8') : null
let standing = standingBefore ? JSON.parse(standingBefore) : bootstrapStanding(ledgerRows)
const auditPath = join(HARNESS, 'audit.md')
const reconcilePath = join(HARNESS, 'reconcile.md')
const findings = []
if (existsSync(auditPath)) findings.push(...parseAuditReport(readFileSync(auditPath, 'utf8')))
if (existsSync(reconcilePath)) {
  const { edits, errors } = parseReconcileReport(readFileSync(reconcilePath, 'utf8'))
  for (const e of errors) findings.push({ klass: 'reconcile-error', subject: e.name, detail: e.detail })
  for (const e of edits) {
    record({
      source: 'reconcile', repo: e.name, evidence: `reconcile:${e.state}:${e.name}:${e.stamp}`, class: 'inbound-edit',
      dated: today, quote: `${e.name}: ${e.detail || `canon block edited in place (${e.state})`}`.slice(0, 400), author: null, url: null,
    })
  }
}
if (existsSync(auditPath) || existsSync(reconcilePath)) {
  const next = updateStanding(standing, findings, today)
  standing = next.standing
  for (const f of next.opened) {
    const klass = f.klass === 'reconcile-error' ? 'reconcile' : 'audit'
    if (record({
      source: klass, repo: 'ai-harness', evidence: `${klass}:${f.key}${f.reopened ? `:reopened:${today}` : ''}`, class: klass,
      dated: today, quote: `${f.subject}: ${f.detail}`.replace(/\s+/g, ' ').slice(0, 400), author: null, url: null,
      finding_class: f.klass,
    })) stats.standingOpened++
  }
  stats.standingClosed = next.closed.length
}

// canaries
// The audit reads canary reports; the observer did not. So a canary failure
// could never become a proposal, and the one instrument that finds real defects
// on real clients fed nothing back into the canon.
//
// The report already carries the instrument's own verdict, so this does not
// re-derive case polarity. A negative case that legitimately did not fire is
// not a failure and must not enter the ledger as one.
const canaryDir = join(HARNESS, 'state/canaries')
for (const f of existsSync(canaryDir) ? readdirSync(canaryDir).sort() : []) {
  if (!f.endsWith('.json')) continue
  let report
  try { report = JSON.parse(readFileSync(join(canaryDir, f), 'utf8')) } catch { continue }
  const where = `state/canaries/${f}`
  const when = report.ran_at || today
  for (const failure of report.failures || []) {
    if (record({
      source: 'canary', repo: 'ai-harness', evidence: `canary:${report.release}:${report.surface}:${String(failure).slice(0, 80)}`,
      class: 'canary', dated: when, quote: `${report.surface}: ${String(failure).replace(/\s+/g, ' ')}`.slice(0, 400),
      author: null, url: where,
    })) stats.canaries++
  }
  // A skill with no passing positive on a surface is unmeasured there, not
  // healthy. Keeping that distinct from a failure is the whole reason the
  // four outcomes exist.
  const voidBySkill = {}
  for (const v of report.void_results || []) (voidBySkill[v.skill] = voidBySkill[v.skill] || []).push(v.outcome)
  for (const [skill, outcomes] of Object.entries(voidBySkill)) {
    if (record({
      source: 'canary', repo: 'ai-harness', evidence: `canary-void:${report.release}:${report.surface}:${skill}`,
      class: 'canary', dated: when,
      quote: `${skill} is unmeasured on ${report.surface}: ${outcomes.length} result(s) void because no positive canary passed there.`.slice(0, 400),
      author: null, url: where,
    })) stats.canaries++
  }
}

// proposal outcomes
// Accepting a proposal and applying it were never the same event, and nothing
// was watching the gap. Pull request 8 proposed three routing-contract rows,
// merged with one file changed, and all three are still unrouted findings.
//
// This records what happened to each proposal branch so the audit can ask the
// only question that measures trajectory rather than hygiene: did the finding
// go away.
const PROPOSALS = join(HARNESS, 'brain/proposals.jsonl')
if (!only || only === 'ai-harness') {
  try {
    const pulls = await gh.listPulls('ai-harness', { state: 'all', per_page: 100 })
    const known = new Set()
    if (existsSync(PROPOSALS)) {
      for (const line of readFileSync(PROPOSALS, 'utf8').split('\n')) {
        if (!line.trim()) continue
        try { known.add(JSON.parse(line).id) } catch { /* a malformed line is not a reason to stop */ }
      }
    }
    const rows = proposalRows(pulls, known)
    for (const row of rows) {
      const pr = pulls.find((p) => p.number === row.pr) || {}
      if (record({
        source: 'proposal', repo: 'ai-harness', evidence: `proposal:${row.pr}:${row.event}`,
        class: 'proposal', dated: String(row.at || today).slice(0, 10),
        quote: `${row.kind === 'change' ? 'Change request' : 'Proposal'} ${row.branch.replace(/^harness\/(proposals|change)-/, '')} (pull request ${row.pr}) was ${row.event}.`,
        author: pr.user?.login || null, url: pr.html_url || null,
      })) stats.proposals++
    }
    if (rows.length && !dryRun) {
      mkdirSync(dirname(PROPOSALS), { recursive: true })
      appendFileSync(PROPOSALS, rows.map((r) => JSON.stringify(r)).join('\n') + '\n')
    }
    stats.proposalRows = rows.length
  } catch (e) {
    console.log(`::warning::proposal outcomes: ${e.message}`)
  }
}

// write
if (fresh.length && !dryRun) appendFileSync(LEDGER, fresh.map((r) => JSON.stringify(r)).join('\n') + '\n')
// The cursor moves whenever a repository moved, not only on nights that found
// something; otherwise a quiet night re-reads the same window forever.
if (!dryRun && JSON.stringify(cursor) !== cursorBefore) writeFileSync(CURSOR, JSON.stringify(cursor, null, 2) + '\n')
const standingAfter = JSON.stringify(standing, null, 2) + '\n'
if (!dryRun && standingAfter !== standingBefore && (existsSync(auditPath) || existsSync(reconcilePath))) writeFileSync(STANDING, standingAfter)

// Two clocks, each watching the other. The audit reads this and fails loudly
// when the observer has gone quiet, because the way the old documentation
// Routines died was by stopping without anyone noticing.
const HEARTBEATS = join(HARNESS, 'state/heartbeats.json')
if (!dryRun) {
  const hb = existsSync(HEARTBEATS) ? JSON.parse(readFileSync(HEARTBEATS, 'utf8')) : {}
  hb.observer = { last_run: new Date().toISOString(), observations_added: fresh.length, repos_read: stats.repos, ...(unread.length ? { repos_unread: unread } : {}) }
  writeFileSync(HEARTBEATS, JSON.stringify(hb, null, 2) + '\n')
}

console.log(`\n${stats.repos} repos, ${stats.commits} commits read.`)
console.log(`New observations: ${fresh.length} (${stats.rulings} rulings, ${stats.rulingsRepeated} repeated rulings skipped, ${stats.reverts} reverts, ${stats.waiting} waiting, ${stats.canaries} canaries, ${stats.proposals} proposals, ${stats.standingOpened} findings opened, ${stats.standingClosed} closed).`)
if (stats.proposalRows) console.log(`brain/proposals.jsonl: ${stats.proposalRows} new row(s)${dryRun ? ' (dry run, nothing written)' : ''}`)
console.log(`Ledger: state/observations/${month}.jsonl${dryRun ? ' (dry run, nothing written)' : ''}`)
for (const r of fresh.slice(0, 20)) console.log(`  ${r.class.padEnd(10)} ${r.repo.padEnd(22)} ${r.quote.slice(0, 90)}`)
if (fresh.length > 20) console.log(`  ... ${fresh.length - 20} more`)

// What was read is kept either way. In the steward's observe job the ledger is
// committed first and a later step fails the run on this output; anywhere else
// this process fails itself.
if (unread.length) {
  console.log(`\n${unread.length} repositor${unread.length === 1 ? 'y was' : 'ies were'} not read: ${unread.join(', ')}.`)
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `unread=${unread.join(', ')}\n`)
  else process.exitCode = 1
}

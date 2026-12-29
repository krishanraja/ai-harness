#!/usr/bin/env node
/**
 * The harness's own pull requests merge themselves, under guards
 * (Ruling, Krish, 2026-10-28).
 *
 * Two kinds of pull request carry nothing a person needs to read: the canon
 * sync in every fleet repository, and the PC's machine evidence here. On
 * 2026-10-28 ten canon-sync pull requests had sat open for up to eleven days,
 * so fractionl-circle, full-time and mm-ctrl still carried the 10-15 and 10-17
 * canon without the North Star or taste rulings. Nothing merged them but Krish.
 *
 * A canon-sync pull request (harness/canon-sync, every fleet repository the
 * sync covers) merges when:
 *   - the fleet owner opened it from the same repository;
 *   - it changes exactly one file, the repository's canon target, and that
 *     file on its head is exactly what the current canon renders onto the
 *     current base: nothing outside the markers, nothing stale;
 *   - every check finished green, the harness's operating-context among them
 *     where the repository's base runs it (.github/workflows/harness-repository-context.yml).
 *     A repository the publisher does not administer runs no such check, so
 *     there the pull request must also have been open ten minutes, long enough
 *     for its own checks to register, before "no check is pending" counts as
 *     green. Until 2026-11-14 operating-context was required everywhere, and
 *     the first sync into seven newly admitted repositories waited on a check
 *     none of them runs.
 * A machine-evidence pull request (machine-sync/<host>/<release>-<run>, here
 * only) merges when the fleet owner opened it from this repository, it changes
 * only machine records (state/deployments/, state/canaries/,
 * state/machine-runs/, brain/usage.jsonl), and every check finished green,
 * closeout among them.
 *
 * The merge names the head it checked, so a head that moved since is refused
 * by GitHub, never merged unread. Afterwards the files are read back from the
 * base branch. One pull request failing stops that pull request, never the run.
 *
 * Replaced bot pull requests close themselves: a canon sync whose base already
 * carries the current block, a machine-evidence pull request that conflicts
 * while a newer one for the same machine is open, and a docs steward fallback
 * (steward/YYYY-MM-DD) once a later steward commit landed on its base.
 *
 * A steward fallback branch that never got a pull request is given one: the
 * steward's own token cannot always open it, and on 2026-10-29 content-engine
 * held eight such branches, a night of NOW.md work each, that nobody had seen.
 * Only the newest one per repository gets a pull request, and only when no
 * later steward commit replaced it; older ones are reported, never deleted. A
 * canon-sync branch that is behind or conflicts is rebuilt on the base: it is
 * the harness's own file, so nothing a person wrote is lost. A branch someone
 * added other files to is held and reported here, never rebuilt:
 * internal-auditor repairs a conflict on it, and its merger merges it once it
 * is green and has no conflict.
 *
 * Every pull request in ai-harness itself merges itself when green (Ruling,
 * Krish, 2026-11-18: "ai-harness always needs to auto merge, 100% of the
 * time"). Until then a session's pull request there waited for his merge as
 * the release approval (Ruling, Krish, 2026-10-15), and a green, judged
 * batch could sit unmerged. A session pull request (the fleet owner's, from
 * this repository, on any branch but the canon sync, machine evidence and
 * steward fallbacks, so change requests on harness/ branches too) merges at
 * the head it checked when it is not a draft, has no conflict, no review
 * asks for changes on that head, no hold label (keep, do-not-merge or wip,
 * which stop every kind above too), and every check finished green with
 * closeout, the validation build and the judge panel among them. A code fix
 * by internal-auditor has two conditions more (see fixHold): the files GitHub
 * lists for it pass the wall in scripts/lib/auditor-fix.mjs, and the panel's
 * own status says that it measured the change. GitHub writes the squash body
 * from the commits, so each Ruling line survives.
 *
 * Every other open pull request is listed, with its age and state
 * (`waitingOnKrish`, read by the nightly housekeeping for the digest). Nothing
 * here merges a person's work outside ai-harness: internal-auditor's merger
 * does that, on the terms in the operating contract's Authority section.
 *
 *   node scripts/merge-bot-prs.mjs [--dry-run] [--repo <name>] [--wait <seconds>] [--out <file.json>]
 *
 * Needs FLEET_TOKEN: contents and pull-request write on the fleet.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { Gh } from './lib/github.mjs'
import { blockFor, splice, inspect } from './render.mjs'
import { canonSyncRepos } from './lib/fleet.mjs'
import { filesFromGitHub, fixWall, isAuditorFix } from './lib/auditor-fix.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const FOOTER = '\n\n---\n_Generated by [Claude Code](https://claude.ai/code)_\n'
export const CANON_BRANCH = 'harness/canon-sync'
export const MACHINE_BRANCH = /^machine-sync\/([a-z0-9-]+)\/[A-Za-z0-9._-]+$/
export const STEWARD_BRANCH = /^steward\/(\d{4}-\d{2}-\d{2})(?:-[a-z0-9]+)?$/
export const MACHINE_FILES = /^(?:state\/(?:deployments|canaries|machine-runs)\/[^\s]+|brain\/usage\.jsonl)$/
const GREEN = new Set(['success', 'skipped', 'neutral'])
// This merger's own job runs as a check on the machine-evidence pull request it
// is waiting on; counting it would wait for itself forever.
export const SELF_CHECK = 'bot-pr-merge'
// What a session pull request in ai-harness must have passed, by name, before it merges.
export const SESSION_CHECKS = ['closeout', 'validate-and-repeat-build', 'judge']

// A label a person puts on to hold a pull request. The operating contract says a held one never merges itself, and
// internal-auditor's central merger reads the same three.
export const HOLD_LABELS = ['keep', 'do-not-merge', 'wip']
/** The status the judge job writes only when the panel really read the change. A green `judge` check alone can mean that nothing was read. */
export const PANEL_STATUS = 'harness/judge'
/** The text scripts/judge.mjs carries while the panel reads these fixes. It is read from main, where this program runs. */
export const FIX_MARK = 'auditor-fix-code-is-judged'
const judgeOnMain = () => readFileSync(join(HARNESS, 'scripts/judge.mjs'), 'utf8')

/**
 * Why a code fix by internal-auditor may not merge, or null when it may, and
 * null for any other branch. The terms are in contract/closing-the-loops.md,
 * section 1. The judge job runs the pull request's own copy of the panel, so
 * the files GitHub lists are held to the wall again here. A list that was not
 * given, or whose length is not GitHub's own count, holds the fix. `modes` is
 * the git mode of each file at the head, and `target` is the branch the pull
 * request aims at beside the main branch.
 */
export function fixHold({ ref, listed, count, modes, target, judge = judgeOnMain() }) {
  if (!isAuditorFix(ref)) return null
  if (!judge.includes(FIX_MARK)) return 'a code fix by internal-auditor, and the judge panel does not read it yet'
  if (!Array.isArray(listed) || !listed.length || listed.length !== count) return 'a code fix by internal-auditor, and GitHub did not list every file it changes'
  const crossed = fixWall(filesFromGitHub(listed, modes), target)
  if (!crossed.length) return null
  const shown = crossed.slice(0, 3).map((c) => `${c.path}: ${c.why}`).join('; ')
  return `a code fix by internal-auditor that its fixed check refuses (${shown}${crossed.length > 3 ? `; and ${crossed.length - 3} more` : ''})`
}
/** The label that holds a pull request, `keep` before the other two, or null. */
export const heldBy = (pr) => {
  const names = new Set((pr.labels || []).map((l) => String(l.name || '').toLowerCase()))
  return HOLD_LABELS.find((l) => names.has(l)) || null
}

/** Which lifecycle a pull request belongs to. Pure. */
export function kindOf(pr, repo, owner) {
  const ref = pr.head?.ref || ''
  const own = !!pr.head?.repo?.full_name && pr.head.repo.full_name === pr.base?.repo?.full_name && pr.user?.login === owner
  if (own && ref === CANON_BRANCH) return 'canon-sync'
  if (own && repo === 'ai-harness' && MACHINE_BRANCH.test(ref)) return 'machine-evidence'
  if (own && STEWARD_BRANCH.test(ref)) return 'steward-fallback'
  // In ai-harness every other pull request of the owner's merges itself once green and judged, change
  // requests on harness/ branches included (Rulings, Krish, 2026-11-18). A change request opens as a draft
  // and housekeeping marks it ready only once every check passed and the judge measured it.
  if (own && repo === 'ai-harness') return 'session'
  // Elsewhere, change requests, learning reviews and the administration publisher have owners of their own.
  if (own && ref.startsWith('harness/')) return 'harness'
  return 'person'
}

export const CONTEXT_WORKFLOW = '.github/workflows/harness-repository-context.yml'
export const SETTLE_MS = 10 * 60 * 1000

/**
 * What a canon sync waits for before it may merge. Pure. Where the base runs
 * the operating-context workflow, that check is required; elsewhere nothing is
 * required by name, but the pull request must have been open SETTLE_MS so a
 * repository's own checks have had time to start.
 */
export function canonGate({ runsContext, openedAt, now }) {
  if (runsContext) return { required: ['operating-context'], settled: true }
  return { required: [], settled: now - Date.parse(openedAt) >= SETTLE_MS }
}

/** Whether every check finished green, with the named ones among them. Pure. */
export function checksGreen(checks, required = [], requiredStatuses = []) {
  const runs = (checks?.runs || []).filter((r) => r.name !== SELF_CHECK)
  const statuses = Object.entries(checks?.statuses || {})
  const pending = [...runs.filter((r) => r.status !== 'completed').map((r) => r.name), ...statuses.filter(([, s]) => s === 'pending').map(([n]) => n)]
  const failing = [...runs.filter((r) => r.status === 'completed' && !GREEN.has(r.conclusion)).map((r) => r.name), ...statuses.filter(([, s]) => s === 'failure' || s === 'error').map(([n]) => n)]
  const missing = [
    ...required.filter((n) => !runs.some((r) => r.name === n && r.status === 'completed' && r.conclusion === 'success')),
    ...requiredStatuses.filter((n) => checks?.statuses?.[n] !== 'success'),
  ]
  return { green: !pending.length && !failing.length && !missing.length, pending, failing, missing }
}

/** What to do with an open canon-sync pull request. Pure. */
export function canonPlan({ baseText, headText, files, target, wanted, mergeable }) {
  if (wanted === baseText) return { action: 'close', reason: 'base-already-current' }
  if (files.length !== 1 || files[0] !== target) return { action: 'hold', reason: 'branch-has-other-files' }
  if (headText !== wanted || mergeable === 'dirty' || mergeable === 'behind') return { action: 'rebuild', reason: headText !== wanted ? 'stale' : mergeable }
  return { action: 'merge' }
}

/** What to do with an open machine-evidence pull request. Pure. */
export function machinePlan({ files, mergeable, newer }) {
  if (!files.length || files.some((f) => !MACHINE_FILES.test(f))) return { action: 'hold', reason: 'not-only-machine-records' }
  if (mergeable === 'dirty') return newer ? { action: 'close', reason: 'superseded-by-newer-evidence' } : { action: 'hold', reason: 'conflict' }
  if (mergeable === 'behind') return { action: 'update-branch' }
  return { action: 'merge' }
}

/**
 * What to do with an open session pull request in ai-harness. Pure. A review
 * asking for changes holds it only while it stands on the current head: a
 * judge panel review on an earlier head was answered by the push after it.
 * `fix` is what fixHold needs for a code fix by internal-auditor, which is held without it.
 */
export function sessionPlan({ draft, mergeable, reviews = [], head, ref, fix = {} }) {
  const fixed = fixHold({ ...fix, ref })
  if (fixed) return { action: 'hold', reason: fixed }
  if (draft) return { action: 'hold', reason: 'draft' }
  const latest = new Map()
  for (const r of reviews) if (r.state !== 'COMMENTED') latest.set(r.user, r)
  const asks = [...latest.values()].filter((r) => r.state === 'CHANGES_REQUESTED' && r.commit_id === head)
  if (asks.length) return { action: 'hold', reason: `changes requested: ${asks.map((r) => r.user).join(', ')}` }
  if (mergeable === 'dirty') return { action: 'hold', reason: 'conflict' }
  if (mergeable === 'behind') return { action: 'update-branch' }
  return { action: 'merge' }
}

/** Whether a docs steward fallback was replaced by a later steward commit on its base. Pure. */
export function stewardPlan({ ref, commits }) {
  const date = ref.match(STEWARD_BRANCH)?.[1]
  const later = date && commits.find((c) => /^docs\(steward\):/.test(c.subject) && c.date > date)
  return later ? { action: 'close', reason: 'later-steward-run', by: later.sha.slice(0, 7) } : { action: 'none' }
}

/**
 * Which orphan steward fallback branches get a pull request. Pure. Only the
 * newest fallback branch of all, with or without a pull request, can; and only
 * when it is an orphan no later steward commit replaced. Every other orphan is
 * replaced and only reported. On 2026-10-29 the first version compared orphans
 * with each other, so each hourly run opened a pull request for the next older
 * branch in content-engine (#243, #244, #266), each then closed as replaced.
 */
export function orphanPlan({ orphans, branches = orphans, commits }) {
  const sorted = [...orphans].filter((b) => STEWARD_BRANCH.test(b)).sort()
  const newest = [...branches, ...orphans].filter((b) => STEWARD_BRANCH.test(b)).sort().at(-1)
  const open = newest && sorted.includes(newest) && stewardPlan({ ref: newest, commits }).action !== 'close' ? newest : null
  return { open, superseded: sorted.filter((b) => b !== open) }
}

const ageDays = (iso, now) => Math.max(0, Math.floor((now - Date.parse(iso)) / 86400000))

export class BotPrs {
  constructor(gh, { fleet, now = Date.now(), log = () => {} } = {}) {
    this.gh = gh
    this.fleet = fleet
    this.now = now
    this.log = log
    this.results = []
    this.waiting = []
    this.awaiting = []
  }

  record(repo, pr, kind, outcome) {
    const row = { repo, number: pr.number, kind, url: pr.html_url, ...outcome }
    this.results.push(row)
    this.log(`${repo}#${pr.number} ${kind}: ${outcome.action}${outcome.reason ? ` (${outcome.reason})` : ''}`)
    return row
  }

  async repo(entry) {
    const name = entry.name
    const pulls = await this.gh.openPulls(name)
    const base = (await this.gh.defaultBranch(name)).branch
    let stewardCommits = null
    for (const listed of pulls.sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))) {
      const kind = kindOf(listed, name, this.gh.owner)
      try {
        if (kind === 'canon-sync') await this.canon(entry, listed, base)
        else if (kind === 'machine-evidence') await this.machine(name, listed, pulls)
        else if (kind === 'session') await this.session(name, listed)
        else if (kind === 'steward-fallback') {
          // Every steward run touches NOW.md; on a busy main the last fifty commits may hold none of them.
          stewardCommits ||= await this.gh.recentCommits(name, base, 30, 'NOW.md')
          const plan = stewardPlan({ ref: listed.head.ref, commits: stewardCommits })
          if (plan.action === 'close') await this.close(name, listed, kind, plan, `A later docs steward run (${plan.by}) rewrote NOW.md on ${base}, so this fallback is replaced.`)
          else await this.person(name, listed, kind)
        } else if (kind === 'person') await this.person(name, listed, kind)
      } catch (e) {
        this.record(name, listed, kind, { action: 'error', reason: String(e.status ? `github-${e.status}` : e.message).slice(0, 160) })
      }
    }
    try { await this.orphanFallbacks(name, base, stewardCommits || await this.gh.recentCommits(name, base, 30, 'NOW.md')) }
    catch (e) { this.record(name, { number: 0 }, 'steward-fallback', { action: 'error', reason: String(e.status ? `github-${e.status}` : e.message).slice(0, 160) }) }
  }

  /** Steward fallback branches with no pull request: open one for the newest, report the rest. */
  async orphanFallbacks(repo, base, commits) {
    const branches = (await this.gh.branchesWithPrefix(repo, 'steward/')).filter((b) => STEWARD_BRANCH.test(b)).sort()
    const orphans = []
    for (const branch of branches) if (!(await this.gh.listPulls(repo, { state: 'all', head: branch, per_page: 1 })).length) orphans.push(branch)
    const plan = orphanPlan({ orphans, branches, commits })
    for (const branch of plan.superseded) this.record(repo, { number: 0, html_url: null }, 'steward-fallback', { action: 'orphan-superseded', reason: branch })
    if (!plan.open) return
    // The steward records the guard that failed in its fallback commit (runbook Step 6), because it cannot always open the pull request itself.
    const why = String(await this.gh.headMessage(repo, plan.open) || '').trim().slice(0, 3000)
    const pr = await this.gh.openPull(repo, {
      title: `docs(steward): ${plan.open.match(STEWARD_BRANCH)[1]} needs review`, head: plan.open, base,
      body: `The nightly docs steward wrote \`${plan.open}\` as its fallback and no pull request was opened, so its work would sit unseen. Opened by \`scripts/merge-bot-prs.mjs\` in krishanraja/ai-harness (Ruling, Krish, 2026-10-28). A fallback means one of the steward's guards failed; it waits for a person, and closes itself once a later steward run lands on \`${base}\`.${why ? `\n\nThe steward's commit message:\n\n${why.split('\n').map((l) => `> ${l}`).join('\n')}` : ''}${FOOTER}`,
    })
    this.record(repo, { number: pr.number, html_url: pr.html_url }, 'steward-fallback', { action: 'opened', reason: plan.open })
  }

  async close(repo, pr, kind, plan, why) {
    await this.gh.comment(repo, pr.number, `Closing as replaced: ${why} Bot pull requests that a newer one replaces close themselves (Ruling, Krish, 2026-10-28).${FOOTER}`)
    await this.gh.closePull(repo, pr.number)
    this.record(repo, pr, kind, plan)
  }

  /** What fixHold needs to know about a pull request: nothing for any branch but a code fix by internal-auditor. */
  async fixFacts(repo, pr) {
    if (!isAuditorFix(pr.head.ref)) return {}
    return {
      listed: await this.gh.pullChanges(repo, pr.number), count: pr.changed_files, modes: await this.gh.fileModes(repo, pr.head.sha),
      target: { base: pr.base?.ref, main: pr.base?.repo?.default_branch },
    }
  }

  async person(repo, listed, kind) {
    const pr = await this.gh.getPull(repo, listed.number)
    const checks = await this.gh.checksFor(repo, pr.head.sha)
    const fix = kind === 'session' && isAuditorFix(pr.head.ref)
    const state = checksGreen(checks, [], fix ? [PANEL_STATUS] : [])
    const held = fix ? fixHold({ ref: pr.head.ref, ...await this.fixFacts(repo, pr) }) || (state.missing.length ? 'a code fix by internal-auditor that the judge panel has not passed' : null) : null
    this.waiting.push({
      repo, number: pr.number, title: pr.title, url: pr.html_url, kind,
      age_days: ageDays(pr.created_at, this.now), draft: !!pr.draft,
      mergeable: pr.mergeable_state || 'unknown', failing: state.failing, pending: state.pending.length > 0,
      label: heldBy(pr), ...(held ? { held } : {}),
    })
  }

  async canon(entry, listed, base) {
    const name = entry.name, target = entry.canon_target
    const pr = await this.gh.getPull(name, listed.number)
    const baseSha = await this.gh.headSha(name, base)
    const baseFile = await this.gh.getFile(name, target, baseSha)
    const baseText = baseFile ? baseFile.text : ''
    const wanted = splice(baseText, blockFor(baseText, entry))
    const found = inspect(baseText)
    if (found.present && !found.intact) return this.record(name, pr, 'canon-sync', { action: 'hold', reason: 'block-edited-in-place' })
    const headFile = await this.gh.getFile(name, target, pr.head.sha)
    const files = await this.gh.pullFiles(name, pr.number)
    const plan = canonPlan({ baseText, headText: headFile?.text ?? null, files, target, wanted, mergeable: pr.mergeable_state })
    if (plan.action === 'close') return this.close(name, pr, 'canon-sync', plan, `\`${base}\` already carries the current canon block.`)
    if (plan.action === 'hold') { this.waiting.push({ repo: name, number: pr.number, title: pr.title, url: pr.html_url, kind: 'canon-sync', age_days: ageDays(pr.created_at, this.now), draft: !!pr.draft, mergeable: pr.mergeable_state || 'unknown', failing: [], pending: false, held: plan.reason }); return this.record(name, pr, 'canon-sync', plan) }
    if (plan.action === 'rebuild') {
      await this.gh.rebuildBranch(name, CANON_BRANCH, baseSha, { [target]: wanted }, `docs(canon): sync the canon block to ${inspect(wanted).release}\n\nRendered from krishanraja/ai-harness onto ${base} at ${baseSha.slice(0, 7)}. Only the text between the\nkrish-canon markers changed; everything outside them is untouched.`)
      this.awaiting.push({ kind: 'canon-sync', entry, number: pr.number, base })
      return this.record(name, pr, 'canon-sync', plan)
    }
    const gate = canonGate({ runsContext: !!(await this.gh.getFile(name, CONTEXT_WORKFLOW, baseSha)), openedAt: pr.created_at, now: this.now })
    if (!gate.settled) {
      this.awaiting.push({ kind: 'canon-sync', entry, number: pr.number, base })
      return this.record(name, pr, 'canon-sync', { action: 'await-checks', reason: 'settling: opened under ten minutes ago, its checks may not have started' })
    }
    return this.tryMerge(name, pr, 'canon-sync', gate.required, async (merged) => {
      const after = await this.gh.getFile(name, target, merged.sha || base)
      return after?.text === wanted
    }, { entry, base })
  }

  async machine(repo, listed, pulls) {
    const pr = await this.gh.getPull(repo, listed.number)
    const host = pr.head.ref.match(MACHINE_BRANCH)[1]
    const newer = pulls.some((p) => p.number !== pr.number && MACHINE_BRANCH.test(p.head?.ref || '') && p.head.ref.match(MACHINE_BRANCH)[1] === host && String(p.created_at) > String(pr.created_at))
    const files = await this.gh.pullFiles(repo, pr.number)
    const plan = machinePlan({ files, mergeable: pr.mergeable_state, newer })
    if (plan.action === 'close') return this.close(repo, pr, 'machine-evidence', plan, `a newer evidence pull request from the same machine is open, and this one no longer merges cleanly.`)
    if (plan.action === 'hold') { this.waiting.push({ repo, number: pr.number, title: pr.title, url: pr.html_url, kind: 'machine-evidence', age_days: ageDays(pr.created_at, this.now), draft: !!pr.draft, mergeable: pr.mergeable_state || 'unknown', failing: [], pending: false, held: plan.reason }); return this.record(repo, pr, 'machine-evidence', plan) }
    if (plan.action === 'update-branch') {
      await this.gh.updateBranch(repo, pr.number, pr.head.sha)
      this.awaiting.push({ kind: 'machine-evidence', repo, number: pr.number })
      return this.record(repo, pr, 'machine-evidence', plan)
    }
    const expected = {}
    for (const f of files) expected[f] = (await this.gh.getFile(repo, f, pr.head.sha))?.text ?? null
    return this.tryMerge(repo, pr, 'machine-evidence', ['closeout'], async (merged) => {
      for (const [f, text] of Object.entries(expected)) if ((await this.gh.getFile(repo, f, merged.sha))?.text !== text) return false
      return true
    }, { repo })
  }

  async session(repo, listed) {
    const pr = await this.gh.getPull(repo, listed.number)
    const plan = sessionPlan({ draft: !!pr.draft, mergeable: pr.mergeable_state, reviews: await this.gh.pullReviews(repo, pr.number), head: pr.head.sha, ref: pr.head.ref, fix: await this.fixFacts(repo, pr) })
    if (plan.action === 'hold') { this.waiting.push({ repo, number: pr.number, title: pr.title, url: pr.html_url, kind: 'session', age_days: ageDays(pr.created_at, this.now), draft: !!pr.draft, mergeable: pr.mergeable_state || 'unknown', failing: [], pending: false, held: plan.reason }); return this.record(repo, pr, 'session', plan) }
    if (plan.action === 'update-branch') {
      await this.gh.updateBranch(repo, pr.number, pr.head.sha)
      this.awaiting.push({ kind: 'session', repo, number: pr.number })
      return this.record(repo, pr, 'session', plan)
    }
    const files = (await this.gh.pullFiles(repo, pr.number)).slice(0, 40)
    const expected = {}
    for (const f of files) expected[f] = (await this.gh.getFile(repo, f, pr.head.sha))?.text ?? null
    return this.tryMerge(repo, pr, 'session', SESSION_CHECKS, async (merged) => {
      for (const [f, text] of Object.entries(expected)) if ((await this.gh.getFile(repo, f, merged.sha))?.text !== text) return false
      return true
    }, { repo })
  }

  /** Merge when green; leave it for the wait loop while checks run; report red. A hold label stops every kind. */
  async tryMerge(repo, pr, kind, required, readBack, retry) {
    const label = heldBy(pr)
    const state = checksGreen(await this.gh.checksFor(repo, pr.head.sha), required, isAuditorFix(pr.head.ref) ? [PANEL_STATUS] : [])
    if (label) {
      this.waiting.push({ repo, number: pr.number, title: pr.title, url: pr.html_url, kind, age_days: ageDays(pr.created_at, this.now), draft: !!pr.draft, mergeable: pr.mergeable_state || 'unknown', failing: state.failing, pending: !!state.pending.length, held: `label ${label}` })
      return this.record(repo, pr, kind, { action: 'hold', reason: `labelled ${label}` })
    }
    if (state.failing.length) {
      this.waiting.push({ repo, number: pr.number, title: pr.title, url: pr.html_url, kind, age_days: ageDays(pr.created_at, this.now), draft: !!pr.draft, mergeable: pr.mergeable_state || 'unknown', failing: state.failing, pending: false, held: 'checks-failing' })
      return this.record(repo, pr, kind, { action: 'hold', reason: `checks failing: ${state.failing.join(', ')}` })
    }
    if (!state.green) {
      this.awaiting.push({ kind, ...retry, repo, number: pr.number })
      return this.record(repo, pr, kind, { action: 'await-checks', reason: [...state.pending, ...state.missing].join(', ') || 'pending' })
    }
    const title = kind === 'canon-sync' ? `docs(canon): sync the canon block to ${inspect((await this.gh.getFile(repo, retry.entry.canon_target, pr.head.sha))?.text || '').release} (#${pr.number})` : `${pr.title} (#${pr.number})`
    const message = kind === 'canon-sync' ? 'Only the text between the krish-canon markers changed. Merged by scripts/merge-bot-prs.mjs.' : kind === 'session' ? null : 'Closeout: not needed, machine evidence. Merged by scripts/merge-bot-prs.mjs.'
    const merged = await this.gh.mergePull(repo, pr.number, { sha: pr.head.sha, title, message })
    if (merged?.merged !== true) return this.record(repo, pr, kind, { action: 'error', reason: 'merge-not-confirmed' })
    if (!merged.dryRun && !(await readBack(merged))) return this.record(repo, pr, kind, { action: 'error', reason: 'readback-mismatch', merge: merged.sha })
    return this.record(repo, pr, kind, { action: 'merged', merge: merged.sha || null })
  }

  /** Re-check what was waiting on checks until it merges or time runs out. */
  async drain(seconds, { sleep = (ms) => new Promise((r) => setTimeout(r, ms)), every = 20 } = {}) {
    const deadline = Date.now() + seconds * 1000
    while (this.awaiting.length && Date.now() < deadline) {
      await sleep(every * 1000)
      const batch = this.awaiting.splice(0)
      for (const item of batch) {
        const repo = item.entry ? item.entry.name : item.repo
        try {
          const listed = await this.gh.getPull(repo, item.number)
          if (listed.state !== 'open') continue
          // Drop this pull request's earlier rows: the latest outcome is the one that counts.
          this.results = this.results.filter((r) => !(r.repo === repo && r.number === item.number))
          this.waiting = this.waiting.filter((r) => !(r.repo === repo && r.number === item.number))
          if (item.kind === 'canon-sync') await this.canon(item.entry, listed, item.base)
          else if (item.kind === 'session') await this.session(repo, listed)
          else await this.machine(repo, listed, await this.gh.openPulls(repo))
        } catch (e) {
          this.record(repo, { number: item.number }, item.kind, { action: 'error', reason: String(e.status ? `github-${e.status}` : e.message).slice(0, 160) })
        }
      }
    }
  }

  report() {
    return { schema_version: 1, generated_at: new Date(this.now).toISOString(), results: this.results, waiting: this.waiting.sort((a, b) => b.age_days - a.age_days) }
  }
}

/** The repositories this runs over: every repository the canon sync covers. */
export function targets(fleet, only = null) {
  return canonSyncRepos(fleet).filter((r) => !only || r.name.toLowerCase() === String(only).toLowerCase())
}

/** Pull requests still open after a day, across the fleet, for the digest. Read-only. */
export async function waitingOnKrish(gh, fleet, { now = Date.now(), minAgeDays = 1 } = {}) {
  const run = new BotPrs(gh, { fleet, now })
  for (const entry of targets(fleet)) {
    try {
      for (const listed of await gh.openPulls(entry.name)) {
        const kind = kindOf(listed, entry.name, gh.owner)
        // A session pull request in ai-harness still open a day on is stuck: held, red or conflicting.
        if ((kind === 'person' || kind === 'session') && !listed.draft && ageDays(listed.created_at, now) >= minAgeDays) await run.person(entry.name, listed, kind)
      }
    } catch { /* one unreadable repository never hides the rest */ }
  }
  return run.waiting.sort((a, b) => b.age_days - a.age_days)
}

const nameOf = (w) => `[${w.repo}#${w.number}](${w.url}) ${w.title}, open for ${w.age_days === 1 ? '1 day' : `${w.age_days} days`}`
const conditionOf = (w) => w.mergeable === 'dirty' ? 'it conflicts with the main branch'
  : w.failing.length ? `these checks failed: ${w.failing.slice(0, 2).join(', ')}${w.failing.length > 2 ? ` and ${w.failing.length - 2} more` : ''}`
    : w.held ? `held: ${w.held}` : w.pending ? 'its checks are still running' : 'no check on it failed'

/**
 * The digest section that lists the pull requests still open, as markdown
 * lines. Pure. It asks for nothing, so it never makes the digest speak.
 */
export function waitingSection(waiting, { max = 8 } = {}) {
  if (!waiting?.length) return []
  return [
    '## Pull requests still open', '',
    'Each of these has been open for a day or more. One that you or your bots opened merges itself once it is finished and passes its checks. One that the label `keep` holds waits for your decision.', '',
    ...waiting.slice(0, max).map((w) => `- ${nameOf(w)}: ${conditionOf(w)}${w.label ? `; the label \`${w.label}\` holds it` : ''}.`),
    ...(waiting.length > max ? [`- And ${waiting.length - max} more.`] : []), '',
  ]
}

/**
 * The digest item for the pull requests that the label `keep` holds, or null.
 * Pure. Nothing else in the list needs Krish: a finished pull request merges
 * itself, and a red or conflicting one is repaired without him (Ruling, Krish,
 * 2026-12-28; docs/proposals/2026-12-28-everything-merges-itself.md).
 */
export function waitingBlocker(waiting, { max = 8 } = {}) {
  const kept = waiting.filter((w) => w.label === 'keep')
  if (!kept.length) return null
  const one = kept.length === 1
  return {
    kind: 'review', only_you: 'permission',
    title: one ? '1 pull request is held by the label keep' : `${kept.length} pull requests are held by the label keep`,
    detail: `${kept.slice(0, max).map((w) => `${nameOf(w)} (${conditionOf(w)})`).join('; ')}${kept.length > max ? `; and ${kept.length - max} more` : ''}. The label \`keep\` stops a pull request from merging itself. A session puts it on one whose merge would itself publish a post, send a message or spend money. Take the label off to let ${one ? 'it' : 'one'} merge once its checks pass, or close it.`,
  }
}

/**
 * Every repository, one after another: one that cannot be read never stops the
 * rest, and is returned by name. An expired credential would otherwise read as
 * a quiet night, with nothing to merge anywhere.
 */
export async function sweep(run, entries) {
  const unread = []
  for (const entry of entries) {
    try { await run.repo(entry) } catch (e) { unread.push({ repo: entry.name, reason: String(e.status ? `github-${e.status}` : e.message).slice(0, 160) }) }
  }
  return unread
}

/** What did not work, one line each. Any line fails the run, after everything else was done. Pure. */
export function failures(report, unread) {
  return [
    ...unread.map((u) => `${u.repo} could not be read (${u.reason}), so nothing there was merged or closed.`),
    ...report.results.filter((r) => r.action === 'error').map((e) => `${e.repo}#${e.number} ${e.kind}: ${e.reason}`),
  ]
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const args = process.argv.slice(2), flag = (f) => { const i = args.indexOf(f); return i < 0 ? null : args[i + 1] }
  const token = process.env.FLEET_TOKEN
  if (!token) { console.error('::error::FLEET_TOKEN is not set; bot pull requests cannot be read or merged without it.'); process.exit(1) }
  const fleet = parseYaml(readFileSync(join(HARNESS, 'state/fleet.yaml'), 'utf8'))
  const gh = new Gh(token, { owner: fleet.owner, dryRun: args.includes('--dry-run') })
  const run = new BotPrs(gh, { fleet, log: (l) => console.log(l) })
  const unread = await sweep(run, targets(fleet, flag('--repo')))
  await run.drain(Number(flag('--wait') || 0))
  const report = run.report()
  if (flag('--out')) { mkdirSync(dirname(resolve(flag('--out'))), { recursive: true }); writeFileSync(flag('--out'), JSON.stringify(report, null, 2) + '\n') }
  const merged = report.results.filter((r) => r.action === 'merged').length, closed = report.results.filter((r) => r.action === 'close').length
  console.log(`\n${merged} merged, ${closed} closed as replaced, ${run.awaiting.length} still waiting on checks, ${report.waiting.length} other open pull requests left to the checks, a repair or a hold label.`)
  const failed = failures(report, unread)
  for (const line of failed) console.log(`::error::${line}`)
  if (failed.length) process.exitCode = 1
}

#!/usr/bin/env node
/**
 * The process reviews itself, once a week, inside the same run.
 *
 * Krish asked for a weekly look at whether the learning loop is working, and
 * for it not to become more machinery to maintain (Ruling, Krish, 2026-10-14).
 * So this is deterministic, needs no model, and has exactly one lever: it may
 * propose an edit to contract/learning-policy.yaml, as an ordinary change
 * request that competes for the same decision budget. It never edits code, never
 * adds a stage, and is measured by the same scoreboard as everything else.
 *
 * Diagnostics, first match that was not already refused wins, silent when
 * healthy:
 *
 *   low acceptance    fewer than half of the change requests decided in the
 *                     last 28 days were merged (at least four decided): raise
 *                     the ordinary threshold, or once it is at five, ask for
 *                     fewer decisions a week
 *   dead type         a candidate type with three or more decided change
 *                     requests and none merged in the retirement window:
 *                     retire it (disabled_types)
 *   always-on drift   the always-on surface grew two weeks running: keep a
 *                     second consolidation slot
 *
 * It remembers its own requests. The third rule reads two rows of the
 * scoreboard, and those rows are new every week, so while the always-on text
 * kept growing it asked the same question every week whatever the answer had
 * been: #205, #339, #365 and #402 were one request. The retirement rule could
 * never stop it, because process requests are exempt from retirement. Now a
 * meaning that is open, or was closed without merging, is asked again only when
 * the measurement behind it is at least REOPEN_AT times what it was
 * (scripts/lib/change-memory.mjs).
 *
 *   node scripts/process-review.mjs [--dry-run] [--dir changes]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadPolicy } from './propose.mjs'
import { REOPEN_AT, changeHistory, holding } from './lib/change-memory.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const num = (v, d) => (v === undefined || v === null || v === '' ? d : Number(v))
const jsonl = (p) => (existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).flatMap((l) => { try { return [JSON.parse(l)] } catch { return [] } }) : [])
const TYPES = ['ineffective-change', 'inbound-edit', 'ruling-cluster', 'correction-cluster', 'standing-condition', 'canary-failure', 'consolidation', 'friction', 'pattern', 'process']
const NEVER_RETIRE = new Set(['process', 'ineffective-change'])

/** The candidate type a change-request branch was opened for. */
export function typeOfBranch(branch) {
  const rest = String(branch).replace(/^harness\/change-\d{4}-\d{2}-\d{2}-/, '')
  return TYPES.filter((t) => rest.startsWith(`${t}-`)).sort((a, b) => b.length - a.length)[0] || null
}

/** Final outcome per change request, from brain/proposals.jsonl. */
export function decided(proposals) {
  return changeHistory(proposals).filter((e) => e.event !== 'opened').map((e) => ({ ...e, type: typeOfBranch(e.branch) }))
}

/** Set one value in the policy file, keeping every other byte. Supports top-level and one level of nesting. */
export function setPolicyValue(text, path, value) {
  const [a, b] = path.split('.')
  const render = Array.isArray(value) ? `[${value.join(', ')}]` : String(value)
  const lines = text.split('\n')
  if (!b) {
    const i = lines.findIndex((l) => l.startsWith(`${a}:`))
    if (i === -1) throw new Error(`policy has no ${a}`)
    lines[i] = `${a}: ${render}`
    return lines.join('\n')
  }
  const s = lines.findIndex((l) => l === `${a}:`)
  if (s === -1) throw new Error(`policy has no section ${a}`)
  for (let i = s + 1; i < lines.length && (lines[i].startsWith(' ') || !lines[i].trim()); i++) {
    if (lines[i].startsWith(`  ${b}:`)) { lines[i] = `  ${b}: ${render}`; return lines.join('\n') }
  }
  throw new Error(`policy has no ${path}`)
}

/**
 * Everything the review could say today, in order, before memory is applied.
 * `measured` is the size of the condition, so that a later week can tell the
 * same evidence from much stronger evidence.
 */
export function conditions({ scoreboard = [], proposals = [], policy, today }) {
  const found = []
  const from28 = new Date(Date.parse(`${today}T00:00:00Z`) - 28 * 86400000).toISOString()
  const all = decided(proposals)
  const recent = all.filter((p) => String(p.at) >= from28)
  const merged = recent.filter((p) => p.event === 'merged').length
  if (recent.length >= 4 && merged / recent.length < 0.5) {
    const ordinary = num(policy.thresholds?.ordinary, 3)
    const budget = num(policy.decision_budget, 3)
    const edit = ordinary < 5 ? { path: 'thresholds.ordinary', from: ordinary, to: ordinary + 1 } : budget > 1 ? { path: 'decision_budget', from: budget, to: budget - 1 } : null
    if (edit) {
      found.push({
        // Two different requests, so two meanings: refusing one is not refusing the other.
        key: edit.path === 'decision_budget' ? 'low-acceptance-budget' : 'low-acceptance', edit, measured: recent.length - merged,
        title: edit.path === 'decision_budget' ? 'Ask for one fewer decision a week' : 'Raise the bar for an ordinary pattern by one occurrence',
        why: `${merged} of ${recent.length} change requests decided in the last 28 days were merged. Below half means the brief is offering changes Krish does not want; a higher bar offers fewer, stronger ones.`,
        evidence: recent.map((p) => `pr-${p.pr}`),
      })
    }
  }
  const windowStart = new Date(Date.parse(`${today}T00:00:00Z`) - num(policy.retirement?.idle_weeks, 6) * 7 * 86400000).toISOString()
  const byType = {}
  for (const p of all.filter((x) => String(x.at) >= windowStart && x.type)) (byType[p.type] = byType[p.type] || []).push(p)
  for (const [type, ps] of Object.entries(byType)) {
    if (NEVER_RETIRE.has(type) || (policy.disabled_types || []).includes(type)) continue
    if (ps.length >= 3 && !ps.some((p) => p.event === 'merged')) {
      found.push({
        key: `retire-${type}`, measured: ps.length, edit: { path: 'disabled_types', from: policy.disabled_types || [], to: [...(policy.disabled_types || []), type] },
        title: `Retire the ${type} candidate type`,
        why: `${ps.length} ${type} change requests were decided in the retirement window and none was merged. A type that never earns a merge is noise in the brief.`,
        evidence: ps.map((p) => `pr-${p.pr}`),
      })
    }
  }
  const last2 = scoreboard.slice(-2)
  const slots = num(policy.consolidation?.slots, 1)
  if (last2.length === 2 && last2.every((r) => num(r.always_on_delta, 0) > 0) && slots < 2) {
    found.push({
      key: 'always-on-drift', measured: last2.reduce((sum, r) => sum + num(r.always_on_delta, 0), 0), edit: { path: 'consolidation.slots', from: slots, to: slots + 1 },
      title: 'Keep a second consolidation slot while the always-on surface is growing',
      why: `The always-on surface grew two weeks running (${last2.map((r) => `${r.week} +${r.always_on_delta}`).join(', ')}). Smarter must not mean heavier.`,
      evidence: last2.map((r) => `scoreboard-${r.week}`),
    })
  }
  return found
}

/**
 * This review's own past requests, each with its meaning and the measurement it
 * rested on. Requests opened before the log kept these are read by running the
 * same rules over what was known on the day they opened, which is why no old
 * row has to be edited. A meaning that cannot be recovered is left out: it can
 * never hold another request back. A measurement that cannot be is null, and
 * its request is held, because nothing can show that today is stronger.
 */
export function ownRequests({ scoreboard = [], proposals = [], policy }) {
  return changeHistory(proposals).filter((e) => typeOfBranch(e.branch) === 'process').flatMap((e) => {
    const day = String(e.opened_at).slice(0, 10)
    const known = conditions({
      policy, today: day,
      scoreboard: scoreboard.filter((r) => String(r.computed) <= day),
      proposals: proposals.filter((p) => String(p.at) < String(e.opened_at)),
    })
    const recorded = e.candidate?.replace(/^process:/, '')
    const then = recorded ? known.find((c) => c.key === recorded) : known[0]
    const key = recorded || then?.key
    return key ? [{ ...e, key, measured: e.measured ?? then?.measured ?? null }] : []
  })
}

/** Today's conditions, split into the one to propose and those an earlier request already answered. */
export function review(input) {
  const past = ownRequests(input)
  const held = []
  for (const c of conditions(input)) {
    const by = holding(past, (e) => e.key === c.key)
    // An open request waits for its answer. A stronger case does not open a second one beside it.
    const open = by.some((e) => e.event === 'opened')
    const known = by.every((e) => e.measured !== null)
    if (!by.length || (!open && known && c.measured >= REOPEN_AT * Math.max(...by.map((e) => e.measured)))) return { propose: c, held }
    held.push({ ...c, by: by.map((e) => ({ pr: e.pr, event: e.event, measured: e.measured })) })
  }
  return { propose: null, held }
}

/** One held request in a sentence: what was asked, what became of it, and what would reopen it. */
export function heldLine({ title, by }) {
  const outcomes = by.map((b) => `Pull request ${b.pr} ${b.event === 'opened' ? 'is still open' : b.event === 'expired' ? 'expired without merging' : 'was closed without merging'}`).join('; ')
  const unknown = by.filter((b) => b.measured === null).map((b) => b.pr)
  const next = by.some((b) => b.event === 'opened') ? 'It waits for the open one to be decided.'
    : unknown.length ? `How large the condition was at pull request ${unknown.join(' and ')} is not on record, so this review will not ask again by itself.`
    : `It may be asked again when the measurement behind it is at least ${REOPEN_AT} times what it was.`
  return `"${title}" is not proposed again. ${outcomes}. ${next}`
}

export const diagnose = (input) => review(input).propose

export function writePackage(diag, { root = HARNESS, dir, today }) {
  const slug = `process-${today}`
  const pkg = join(dir, slug)
  const policyText = readFileSync(join(root, 'contract/learning-policy.yaml'), 'utf8')
  const after = setPolicyValue(policyText, diag.edit.path, diag.edit.to)
  mkdirSync(join(pkg, 'files/contract'), { recursive: true })
  writeFileSync(join(pkg, 'files/contract/learning-policy.yaml'), after)
  const from = Array.isArray(diag.edit.from) ? `[${diag.edit.from.join(', ')}]` : diag.edit.from
  const to = Array.isArray(diag.edit.to) ? `[${diag.edit.to.join(', ')}]` : diag.edit.to
  writeFileSync(join(pkg, 'change.json'), JSON.stringify({
    slug, type: 'process', candidate_id: `process:${diag.key}`,
    title: diag.title, measured: diag.measured,
    why: `${diag.why} The change: ${diag.edit.path} from ${from} to ${to} in contract/learning-policy.yaml.`,
    evidence_ids: diag.evidence,
    alternative_explanations: 'A short run of weeks can be noise: one busy or quiet week moves these numbers. The scoreboard keeps measuring after the change, and the same review can move the value back.',
    if_wrong: 'The brief offers too few or too many changes. The scoreboard shows it within two weeks, and the next process review proposes the reverse.',
    validation: 'The next two scoreboard rows: acceptance, always-on delta and decisions asked move in the intended direction.',
    rollback: `Revert this pull request, which restores ${diag.edit.path} to ${from}.`,
  }, null, 2) + '\n')
  return pkg
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const args = process.argv.slice(2)
  const flag = (f) => { const i = args.indexOf(f); return i === -1 ? null : args[i + 1] }
  const today = new Date().toISOString().slice(0, 10)
  const { propose: diag, held } = review({
    scoreboard: jsonl(join(HARNESS, 'state/scoreboard.jsonl')),
    proposals: jsonl(join(HARNESS, 'brain/proposals.jsonl')),
    policy: loadPolicy(), today,
  })
  for (const h of held) console.log(`process review: ${heldLine(h)}`)
  if (!diag && held.length) { console.log('process review: nothing new to propose.'); console.log('used=0'); process.exit(0) }
  if (!diag) { console.log('process review: healthy, or not enough evidence yet. Nothing proposed.'); console.log('used=0'); process.exit(0) }
  console.log(`process review: ${diag.title}\n  ${diag.why}`)
  if (args.includes('--dry-run')) { console.log('used=0'); process.exit(0) }
  const pkg = writePackage(diag, { dir: resolve(flag('--dir') || join(HARNESS, 'changes')), today })
  console.log(`wrote ${pkg}`)
  console.log('used=1')
}

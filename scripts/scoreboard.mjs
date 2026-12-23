#!/usr/bin/env node
/**
 * The scoreboard: is the brain getting smarter and leaner, or only busier?
 *
 * One row per ISO week in state/scoreboard.jsonl, computed from evidence the
 * repository already holds. It is never pushed at Krish; the weekly digest
 * quotes it and the process review reads it.
 *
 *   repeated_correction_rate   share of direct corrections and rulings in the
 *                              last 28 days through the last closed Sunday
 *                              that had to be given on two or more days.
 *   change_acceptance          merged / decided steward change requests, all time.
 *   median_hours_to_decision   how long a change request waited for him.
 *   always_on_chars            the context every session pays for, and its delta.
 *   real_use_citation_share    live rules cited by real use (not synthetic canaries).
 *   canary_pass_rate           cases on the approved local release. Null
 *                              while any local client lacks complete evidence.
 *   decisions_asked            in this week's digest.
 *   auto_merge_revisit_due     the revisit trigger in contract/learning-policy.yaml.
 *
 *   node scripts/scoreboard.mjs [--json] [--append] [--force]
 *
 * --append writes this week's row once, and only on a Sunday (UTC) unless
 * --force: the Sunday observer run closes the week, and the weekly proposer
 * runs an hour later on the same day. GitHub starts the Sunday run late, often
 * into Monday (2026-12-14: the 20:40 Sunday run started 09:08 Monday), so a
 * Monday run with no row for the week just closed writes it, measured as of
 * that Sunday. Any later day with that row still missing says so as a warning
 * annotation, never a quiet "nothing appended".
 */

import { existsSync, readFileSync } from 'node:fs'
import { readEvidenceFile, replaceEvidenceFile } from './lib/evidence-file.mjs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { loadPolicy, normaliseRulings, cluster } from './propose.mjs'
import { measure as measureWeek, mondayOf, priorReadings, readCorrectionInputs } from './north-star.mjs'
import { readSurfaceCanary } from './lib/canary-evidence.mjs'
import { safeId, isRelease } from './lib/canary-sheet.mjs'
import { validUtcTime } from './lib/heartbeat-evidence.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { loadBudget, measure, reader } from './context-budget.mjs'
import { repositoryHealth } from './repository-health.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const num = (v, d) => (v === undefined || v === null || v === '' ? d : Number(v))
const jsonl = (p) => (existsSync(p) ? readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).flatMap((l) => { try { return [JSON.parse(l)] } catch { return [] } }) : [])

export function isoWeek(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`)
  const day = (d.getUTCDay() + 6) % 7
  d.setUTCDate(d.getUTCDate() - day + 3)
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4))
  const week = 1 + Math.round(((d - firstThursday) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

const daysBefore = (today, n) => new Date(Date.parse(`${today}T00:00:00Z`) - n * 86400000).toISOString().slice(0, 10)
export const lastClosedSunday = (today) => daysBefore(mondayOf(today), 1)
const median = (xs) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2 }

// Skipping a damaged row here could authorize a second append for its week.
function weeklyHistory(path) {
  const original = readEvidenceFile(path)
  const raw = original ? new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(original) : ''
  const weeks = new Set()
  const rows = raw.split('\n').filter((line) => line.trim()).map((line) => {
    let row
    try { row = evidenceJson(line) } catch { /* Do not echo the original line. */ }
    if (!validUtcTime(`${row?.computed}T00:00:00Z`) || isoWeek(row.computed) !== row.week || weeks.has(row.week)) {
      throw new Error('Scoreboard history has an invalid or duplicate week. Preserve the file and compare it with the last good revision before retrying.')
    }
    weeks.add(row.week)
    return row
  })
  return { rows, raw, original }
}

/** Repeated-correction rate over a window: clusters of direct corrections given on two or more days. */
export function repeatedCorrectionRate(rows, { today, asOf = today, windowDays = 28, jaccard = 0.5 }) {
  const from = daysBefore(today, windowDays - 1)
  // A late delivery still belongs to the day Krish gave the correction.
  const arrived = rows.filter((r) => (r.seen_at || r.dated) <= asOf)
  const day = (r) => r.dated || r.seen_at
  const inWin = arrived.filter((r) => day(r) >= from && day(r) <= today)
  const prior = arrived.filter((r) => day(r) < from)
  const direct = [...normaliseRulings(inWin, prior), ...inWin.filter((r) => r.class === 'correction')]
  const clusters = cluster(direct, jaccard, () => 'direct')
  if (!clusters.length) return { rate: null, clusters: 0, repeated: 0 }
  const repeated = clusters.filter((c) => new Set(c.rows.map((r) => r.dated || r.seen_at)).size >= 2).length
  return { rate: Number((repeated / clusters.length).toFixed(3)), clusters: clusters.length, repeated }
}

/** Steward change-request outcomes from brain/proposals.jsonl. */
export function changeOutcomes(proposals) {
  const latest = new Map()
  for (const p of proposals) {
    if (p.kind !== 'change') continue
    const order = { opened: 0, closed: 1, expired: 1, merged: 2 }
    const prev = latest.get(p.pr)
    if (!prev || (order[p.event] ?? -1) >= (order[prev.event] ?? -1)) latest.set(p.pr, p)
  }
  const all = [...latest.values()]
  const merged = all.filter((p) => p.event === 'merged').length
  const closed = all.filter((p) => p.event === 'closed').length
  const expired = all.filter((p) => p.event === 'expired').length
  const decided = merged + closed + expired
  return {
    opened: all.length, open: all.filter((p) => p.event === 'opened').length, merged, closed, expired,
    acceptance: decided ? Number((merged / decided).toFixed(3)) : null,
    median_hours_to_decision: median(all.filter((p) => p.hours_to_decision !== undefined && p.event !== 'opened').map((p) => p.hours_to_decision)),
  }
}

// Read the registry links, never a filename sort or saved pass count. A
// malformed current report must not reveal an older green result underneath.
function localCanaries(root, now) {
  const coverage = { surfaces: {}, manual: 0, stale: 0 }
  let registry
  try { registry = parseYaml(readFileSync(join(root, 'state/skill-registry.yaml'), 'utf8')) } catch { /* no evidence */ }
  const release = registry?.latest_approved_release?.release_id
  const local = Object.entries(registry?.surface_deployments || {}).filter(([id]) => !id.endsWith('-cloud'))
  if (!isRelease(release) || !local.length || !local.every(([id]) => safeId(id))) {
    return { rate: null, coverage: { ...coverage, reason: 'release or local client inventory unavailable' } }
  }
  coverage.release = release
  let results = 0, failures = 0, complete = true
  for (const [surface, deployment] of local) {
    const checked = readSurfaceCanary(surface, deployment, { root, release, now })
    coverage.surfaces[surface] = checked.verdict
    if (checked.verdict === 'manual-required') coverage.manual++
    if (checked.verdict === 'stale') coverage.stale++
    if (!['passed', 'failed'].includes(checked.verdict) || checked.vacuous.length || checked.unmeasuredRoutes.length || checked.unmeasuredCapabilities.length) {
      complete = false
      continue
    }
    results += checked.report.results.length
    failures += checked.failing.length
  }
  if (!complete || !results || failures > results) return { rate: null, coverage: { ...coverage, reason: 'incomplete local client evidence' } }
  return { rate: (results - failures) / results, coverage }
}

export function canaryPassRate(root, now = new Date()) {
  return localCanaries(root, now).rate
}

export function computeScoreboard({ root = HARNESS, now = new Date(), today = now.toISOString().slice(0, 10), rows: supplied, policy = loadPolicy(root) } = {}) {
  const asOf = today === now.toISOString().slice(0, 10) ? now : new Date(`${today}T23:59:59.999Z`)
  const { rows, ...sources } = readCorrectionInputs(root, supplied)
  const current = measureWeek(rows, { today, now: asOf.toISOString(), ...sources })
  const through = lastClosedSunday(today)
  const gap = current.current === null ? current : priorReadings(root, rows, today, 3).find((r) => r.current === null)
  const canaries = localCanaries(root, asOf)
  const proposals = jsonl(join(root, 'brain/proposals.jsonl'))
  const { rows: history } = weeklyHistory(join(root, 'state/scoreboard.jsonl'))
  const usage = jsonl(join(root, 'brain/usage.jsonl'))
  const rules = parseYaml(readFileSync(join(root, 'brain/rules.yaml'), 'utf8'))
  const live = [...(rules.contract_rules || []), ...(rules.skill_sections || [])].filter((e) => e.status === 'live' || e.status === 'contested')
  const realCited = new Set(usage.filter((u) => u.evidence_class !== 'synthetic-evaluation' && u.producer !== 'canary').map((u) => u.rule_id))
  const alwaysOn = measure(loadBudget(root), reader(null, root)).total
  const prev = history.filter((h) => h.week !== isoWeek(today)).at(-1)
  const weekFrom = daysBefore(today, 7)
  const standingPath = join(root, 'state/observations/standing.json')
  const standing = existsSync(standingPath) ? Object.values(JSON.parse(readFileSync(standingPath, 'utf8'))) : []
  const digestPath = join(root, 'state/digest/latest.json')
  const digest = existsSync(digestPath) ? JSON.parse(readFileSync(digestPath, 'utf8')) : null
  const reverts = rows.filter((r) => r.class === 'revert' && r.repo === 'ai-harness' && (r.dated || '') >= daysBefore(today, 28)).length
  const changes = changeOutcomes(proposals)
  const row = {
    week: isoWeek(today), computed: today,
    observations_week: rows.filter((r) => (r.seen_at || '') >= weekFrom).length,
    work_signals_week: rows.filter((r) => r.source === 'harness-inbox' && (r.seen_at || '') >= weekFrom).length,
    repeated_correction_rate: gap ? null : repeatedCorrectionRate(rows, { today: through, asOf: today }).rate,
    correction_coverage: gap ? { status: 'unmeasured', through, week: gap.week, reason: gap.reason } : { status: 'measured', through },
    change_requests: changes,
    always_on_chars: alwaysOn,
    always_on_delta: prev ? alwaysOn - prev.always_on_chars : null,
    live_rules: live.length,
    real_use_citation_share: live.length ? Number((live.filter((e) => realCited.has(e.id)).length / live.length).toFixed(3)) : null,
    canary_pass_rate: canaries.rate,
    canary_coverage: canaries.coverage,
    decisions_asked: digest && digest.week === isoWeek(today) ? (digest.decisions || []).length : 0,
    standing_open: standing.filter((e) => e.open).length,
    standing_closed_28d: standing.filter((e) => !e.open && (e.closed_at || '') >= daysBefore(today, 28)).length,
    reverts_28d: reverts,
    ...(existsSync(join(root,'contract/repository-administration.json')) ? {repository_administration:repositoryHealth(root)} : {}),
  }
  const weeks = num(policy.revisit?.auto_merge_after_weeks, 4)
  const minAcc = num(policy.revisit?.auto_merge_min_acceptance, 0.8)
  const recent = [...history.filter((h) => h.week !== row.week), row].slice(-weeks)
  row.auto_merge_revisit_due = recent.length >= weeks && recent.every((h) => h.change_requests?.acceptance !== null && h.change_requests?.acceptance >= minAcc) && reverts === 0
  return row
}

/**
 * Whether --append writes a row today, and measured as of which day. Sunday
 * writes this week's row; Monday writes the week just closed when the Sunday
 * run was late or failed; any other day only reports, and loudly when the week
 * before has no row. `weeks` are the recorded rows' weeks. Pure.
 */
export function appendPlan(weeks, today, { force = false } = {}) {
  const day = new Date(`${today}T00:00:00Z`).getUTCDay()
  const has = (w) => weeks.includes(w)
  const sunday = day === 0 ? today : daysBefore(today, day)
  if (has(isoWeek(today)) && (day === 0 || force)) return { action: 'skip', message: `scoreboard: ${isoWeek(today)} already recorded.` }
  if (day === 0 || force) return { action: 'append', as_of: today }
  if (!has(isoWeek(sunday))) {
    if (day === 1) return { action: 'append', as_of: sunday }
    return { action: 'skip', message: `::warning title=Scoreboard week missing::scoreboard: no row for ${isoWeek(sunday)}; its Sunday and Monday runs did not write one, so that week stays unscored.` }
  }
  return { action: 'skip', message: `scoreboard: not Sunday (UTC), ${isoWeek(sunday)} recorded, nothing appended.` }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const args = process.argv.slice(2)
  let row = computeScoreboard()
  if (args.includes('--append')) {
    const path = join(HARNESS, 'state/scoreboard.jsonl')
    const { rows, raw, original } = weeklyHistory(path)
    const plan = appendPlan(rows.map((h) => h.week), row.computed, { force: args.includes('--force') })
    if (plan.action === 'append') {
      if (plan.as_of !== row.computed) row = computeScoreboard({ today: plan.as_of })
      const separator = raw && !raw.endsWith('\n') ? '\n' : ''
      replaceEvidenceFile(path, original, raw + separator + JSON.stringify(row) + '\n')
      console.log(`scoreboard: appended ${row.week}${plan.as_of === new Date().toISOString().slice(0, 10) ? '' : ` (late Sunday run, measured as of ${plan.as_of})`}.`)
    } else console.log(plan.message)
  }
  if (args.includes('--json') || !args.includes('--append')) console.log(JSON.stringify(row, null, args.includes('--json') ? 0 : 2))
}

#!/usr/bin/env node
/**
 * Measure the North Star number and write it where every reader looks: the
 * north-star-state line under "Where it is right now" in NOW.md
 * (contract/north-star-metric.md §2, which Control Center reads).
 *
 * The number (docs/NORTH_STAR.md): corrections Krish had to give twice in a
 * week, across the fleet. It is read for the last whole ISO week, Monday to
 * Sunday UTC, never a week still running, and it adds two counts:
 *
 *   - the taste ledger's repeats. krishanraja/taste-engine counts, per
 *     venture, each correction slug from its fixed vocabulary that Krish gave
 *     in two or more pieces of evidence about machine work in one week, and
 *     sends each as one explicit_correction envelope (event id
 *     taste-ledger:<week>:<venture>:<slug>). Each such row is already one
 *     repeat; most of his corrections land there, not in this ledger.
 *   - this ledger's own repeats: the direct corrections and new rulings of the
 *     week, clustered by meaning the way scripts/scoreboard.mjs does, where a
 *     cluster seen on two or more days is one repeat.
 *
 * A week with no taste-ledger row at all is not a 0: the ledger may simply not
 * have been read yet (it runs at 05:47 UTC, after the nightly steward), or its
 * clock may have failed. taste-engine therefore sends one reading marker a
 * week (event id taste-ledger:<week>:reading, evidence_ref ending in the
 * week's total), also when the total is 0. Without the marker and without any
 * repeat row, or with fewer repeat rows than the marker's total, the reading is
 * "not measured" with its reason, never 0. The observation intake re-measures
 * after every successful intake, so the number moves when the evidence lands.
 *
 * The harness's own count reads corrections from commits, NOW.md, the inbox
 * and audits; the corrections Krish types into AI conversations reach it only
 * through the session miner (inbox:session-miner rows, and the cloud miner's
 * checkpoints in state/session-miner/checkpoints.jsonl). When that source
 * processed nothing from the measured week on (its last event is before the
 * week's Monday, or there is none), a 0 would only say nobody looked, so the
 * reading is "not measured" with the date the source went silent, never a
 * clean 0. This checks that the source reached the week, not that it read all
 * of it. Also require a healthy local heartbeat for the current reading:
 * the cloud checkpoint cannot stand in for a blocked local run.
 *
 * It sets the measured fields (week_of, current, current_as_of,
 * current_source), and works out week_target and urgency from them: the target
 * is the rung of the ladder in docs/NORTH_STAR.md for the week measured, and
 * the urgency is the contract's table (contract/north-star-metric.md,
 * Urgency), against the readings of the two weeks before for its rules over
 * time. The ladder is Krish's and this script only reads it: until he sets
 * one the urgency stays U4, "ladder pending baseline". A measured week never
 * keeps an earlier "not measured" reason, target or urgency.
 *
 *   node scripts/north-star.mjs            print the reading
 *   node scripts/north-star.mjs --write    and write it into NOW.md
 */

import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadLedger, normaliseRulings, cluster, isTasteReading } from './propose.mjs'
import { loadCloudCheckpointState, CLOUD_CHECKPOINT_PATH } from './lib/miner-checkpoint.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
export const TASTE_PREFIX = 'inbox:taste-ledger:'
export const MINER_PREFIX = 'inbox:session-miner:'
export const SOURCE = 'state/observations: taste ledger repeats + harness correction clusters'

const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10)

/** The Monday (UTC) of the ISO week that holds the day. */
export function mondayOf(iso) {
  const d = new Date(`${iso}T00:00:00Z`)
  return addDays(iso, -((d.getUTCDay() + 6) % 7))
}

/**
 * The newest day the AI-conversation source processed: the later of the newest
 * inbox:session-miner row and the cloud miner's newest checkpoint cursor
 * (`checkpointAt`, an ISO time or null). Null when it never delivered. Pure.
 */
export function aiHistoryAt(rows, checkpointAt = null) {
  const days = rows.filter((r) => String(r.evidence || '').startsWith(MINER_PREFIX)).map((r) => r.dated || r.seen_at || '').filter(Boolean)
  if (checkpointAt) days.push(String(checkpointAt).slice(0, 10))
  return days.sort().at(-1) || null
}

/**
 * The reading for the last whole week before the week that holds `today`.
 * `aiHistory` is the newest day the AI-conversation source processed
 * (aiHistoryAt), or null when it never did; leave it undefined only to skip
 * that coverage check, as the CLI never does. Pure.
 */
export function measure(rows, { today, jaccard = 0.5, aiHistory, localMiner }) {
  const week = addDays(mondayOf(today), -7)
  const end = addDays(week, 7)
  const day = (r) => r.dated || r.seen_at || ''
  const inWeek = (r) => day(r) >= week && day(r) < end
  const taste = rows.filter((r) => r.class === 'correction' && String(r.evidence || '').startsWith(TASTE_PREFIX) && inWeek(r))
  const own = rows.filter((r) => !String(r.evidence || '').startsWith(TASTE_PREFIX))
  const direct = [...normaliseRulings(own.filter(inWeek), own.filter((r) => day(r) < week)), ...own.filter((r) => r.class === 'correction' && inWeek(r))]
  const repeatedClusters = cluster(direct, jaccard, () => 'direct').filter((c) => new Set(c.rows.map(day)).size >= 2).length
  const marker = rows.find((r) => isTasteReading(r) && r.evidence === `${TASTE_PREFIX}${week}:reading`)
  const expected = marker ? Number(/:(\d+)$/.exec(String(marker.evidence_ref || ''))?.[1]) : NaN
  let reason = null
  if (!marker && taste.length === 0) reason = 'taste ledger not yet read for this week'
  else if (Number.isInteger(expected) && taste.length < expected) reason = `taste ledger partly received (${taste.length} of ${expected} repeats)`
  // A silent AI-conversation source is a coverage gap, not a 0: say when it went quiet.
  const aiGap = aiHistory === undefined || (aiHistory && aiHistory >= week) ? null
    : aiHistory ? `AI-conversation corrections unread: the session miner last processed ${aiHistory}` : 'AI-conversation corrections unread: the session miner never delivered'
  let localGap = null
  if (localMiner !== undefined) {
    const date = localMiner?.last_run
    const day = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(date) && Number.isFinite(Date.parse(date))
      ? new Date(date).toISOString().slice(0, 10) : null
    if (!day || day > today || day < week) localGap = 'local session miner heartbeat missing or stale'
    else if (localMiner.status !== 'ok') localGap = 'local session miner did not confirm both sources'
  }
  if (reason || aiGap || localGap) return { week, current: null, taste: reason ? null : taste.length, harness: repeatedClusters, reason: [reason, aiGap, localGap].filter(Boolean).join('; '), ai_history: aiHistory ?? null }
  return { week, current: taste.length + repeatedClusters, taste: taste.length, harness: repeatedClusters, reason: null, ...(aiHistory === undefined ? {} : { ai_history: aiHistory }) }
}

/**
 * The number block of a North Star file (the `yaml north-star-metric` fence):
 * direction, target, deadline, ladder shape, status and ladder rows, or
 * ladder null while it is pending its baseline. Read only, never written. Pure.
 */
export function readNumber(text) {
  const block = /```yaml north-star-metric\n([\s\S]*?)```/.exec(String(text || ''))?.[1]
  if (!block) return { ladder: null }
  const field = (k) => new RegExp(`^${k}:\\s*"?([^"#\\n]*?)"?\\s*(?:#.*)?$`, 'm').exec(block)?.[1]?.trim() ?? null
  const num = (v) => (v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : v)
  const rows = [...block.matchAll(/^\s*-\s*\[\s*(\d{4}-\d{2}-\d{2})\s*,\s*(-?[\d.]+)\s*\]/gm)].map((m) => [m[1], Number(m[2])])
  return {
    direction: field('direction'),
    target: num(field('target')),
    deadline: field('deadline'),
    ladder_shape: field('ladder_shape'),
    status: field('status'),
    ladder: rows.length ? rows.sort((a, b) => a[0].localeCompare(b[0])) : null,
  }
}

/** The rung for a week: the newest ladder row on or before it, or week one before the ladder starts. Pure. */
export function rungFor(ladder, week) {
  if (!ladder?.length) return null
  let at = ladder[0]
  for (const row of ladder) if (row[0] <= week) at = row
  return at[1]
}

/** How far a reading is toward a target, by direction: 1 means on target. A countdown is on target only at or below it. */
export function shareOf(direction, current, target) {
  if (direction === 'down') return current <= target ? 1 : target > 0 ? target / current : 0
  if (target <= 0) return 1
  return current / target
}

export const URGENCY_LABEL = { 1: 'on pace', 2: 'behind', 3: 'well behind', 4: 'far behind', 5: 'stalled' }

/**
 * The contract's urgency for a whole week's reading (contract/north-star-metric.md,
 * Urgency): U1 at or above the week's target, U2 75% or more, U3 40% to 75%,
 * U4 under 40% or not measured, U5 under 40% two weeks running, or no movement
 * for 14 days, or past the deadline off target; a number never measured stays
 * U4. `history` holds the readings of earlier weeks ({ week, current }). Pure.
 */
export function urgencyOf(number, reading, { today, history = [] }) {
  const week_target = rungFor(number?.ladder, reading.week)
  if (number?.status === 'paused') return { week_target, urgency: null, reason: 'paused by Krish' }
  if (reading.current == null) return { week_target, urgency: 4, reason: `not measured: ${reading.reason}` }
  if (week_target == null) return { week_target, urgency: 4, reason: 'ladder pending baseline' }
  const direction = number.direction === 'down' ? 'down' : 'up'
  const pct = shareOf(direction, reading.current, week_target)
  const finalTarget = typeof number.target === 'number' ? number.target : null
  const pastDeadline = number.deadline != null && today > number.deadline
  if (pastDeadline && (finalTarget == null || shareOf(direction, reading.current, finalTarget) < 1)) {
    return { week_target, urgency: 5, reason: 'past the deadline, off target' }
  }
  const share = `${Math.round(pct * 100)}%`
  const urgency = pct >= 1 ? 1 : pct >= 0.75 ? 2 : pct >= 0.4 ? 3 : 4
  if (urgency === 4) {
    const prevWeek = addDays(reading.week, -7)
    const prev = history.find((h) => h.week === prevWeek && h.current != null)
    const prevTarget = rungFor(number.ladder, prevWeek)
    if (prev && prevTarget != null && shareOf(direction, prev.current, prevTarget) < 0.4) {
      return { week_target, urgency: 5, reason: `under 40% of the week's target two weeks running (${share} now)` }
    }
  }
  if (urgency > 1) {
    const back = (n) => history.find((h) => h.week === addDays(reading.week, -7 * n))
    if ([back(1), back(2)].every((h) => h && h.current === reading.current)) {
      return { week_target, urgency: 5, reason: `no movement in 14 days (at ${share} of the week's target)` }
    }
  }
  return { week_target, urgency, reason: `at ${share} of the week's target` }
}

const STATE = /<!-- north-star-state (\{.*?\}) -->[^\n]*/

/**
 * Rewrite only the state line; everything else in NOW.md stays byte for byte.
 * `number` is the North Star file's block (readNumber), `history` the earlier
 * weeks' readings for the urgency rules over time. Pure.
 */
export function writeState(now, reading, { asOf, number = { ladder: null }, history = [] }) {
  const m = STATE.exec(now)
  if (!m) throw new Error('NOW.md has no north-star-state line')
  const prior = JSON.parse(m[1])
  const unmeasured = reading.current == null
  const u = urgencyOf(number, reading, { today: asOf, history })
  const state = {
    ...prior,
    week_of: reading.week,
    week_target: u.week_target,
    current: reading.current,
    current_as_of: asOf,
    current_source: SOURCE,
    urgency: u.urgency,
    urgency_reason: u.reason,
  }
  // The same reading is not re-dated every night: NOW.md changes only when the number, its target, its urgency or why it is missing does.
  const same = ['week_of', 'week_target', 'current', 'current_source', 'urgency', 'urgency_reason'].every((k) => prior[k] === state[k])
  if (same) return now
  const level = u.urgency == null ? 'paused' : `U${u.urgency}`
  const against = u.week_target == null ? '' : ` against a target of ${u.week_target} that week`
  const sentence = unmeasured
    ? `**North Star number: not measured, U4.** Corrections Krish had to give twice in a week, across the fleet: not measured for the week of ${reading.week} (${reading.reason}; ${reading.taste == null ? '' : `${reading.taste} from the taste ledger, `}${reading.harness} from the harness's own corrections seen so far), checked ${asOf}. Measuring it is the first job.`
    : `**North Star number: ${level}${u.week_target == null ? ', ladder pending Krish' : u.urgency == null ? '' : `, ${URGENCY_LABEL[u.urgency]}`}.** Corrections Krish had to give twice in a week, across the fleet: ${reading.current} in the week of ${reading.week}${against} (${reading.taste} from the taste ledger, ${reading.harness} from the harness's own corrections), measured ${asOf}${u.week_target == null ? '' : `; ${u.reason}`}.`
  return now.replace(STATE, `<!-- north-star-state ${JSON.stringify(state)} --> ${sentence}`)
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const today = new Date().toISOString().slice(0, 10)
  const rows = loadLedger(HARNESS)
  // Always checked here: a missing or unreadable checkpoint file means the cloud miner delivered nothing.
  const cursors = Object.values(loadCloudCheckpointState(join(HARNESS, CLOUD_CHECKPOINT_PATH)).cursors).map((c) => c.at).sort()
  const aiHistory = aiHistoryAt(rows, cursors.at(-1) || null)
  let localMiner = null
  try {
    localMiner = JSON.parse(readFileSync(join(HARNESS, 'state/heartbeats.json'), 'utf8'))['session-miner-lorimer'] ?? null
  } catch { /* An unreadable local clock is missing coverage. */ }
  const reading = measure(rows, { today, aiHistory, localMiner })
  const number = readNumber(readFileSync(join(HARNESS, 'docs/NORTH_STAR.md'), 'utf8'))
  const history = [7, 14].map((n) => measure(rows, { today: addDays(today, -n), aiHistory }))
  const u = urgencyOf(number, reading, { today, history })
  console.log(reading.current == null
    ? `North Star: not measured for the week of ${reading.week} (${reading.reason}).`
    : `North Star: ${reading.current} corrections given twice in the week of ${reading.week} (${reading.taste} taste ledger, ${reading.harness} harness), against ${u.week_target ?? 'no target yet'}: U${u.urgency ?? '-'}, ${u.reason}.`)
  if (process.argv.includes('--write')) {
    const path = join(HARNESS, 'NOW.md')
    const before = readFileSync(path, 'utf8')
    const after = writeState(before, reading, { asOf: today, number, history })
    if (after !== before) writeFileSync(path, after)
    console.log(after === before ? 'NOW.md already carries this reading.' : 'NOW.md state line written.')
  }
}

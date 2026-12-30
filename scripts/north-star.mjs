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
 *   - this ledger's own repeats: the direct corrections, the preferences he
 *     stated and the new rulings of the week (the kinds explicit_correction
 *     and preference that record_harness_observation sends, and ruling lines),
 *     clustered by meaning the way scripts/scoreboard.mjs does, where a
 *     cluster seen on two or more days is one repeat.
 *
 * A week with no taste-ledger row at all is not a 0: the ledger may simply not
 * have been read yet (it runs at 05:47 UTC, after the nightly steward), or its
 * clock may have failed. taste-engine therefore sends one reading marker a
 * week (event id taste-ledger:<week>:reading, evidence_ref ending in the
 * week's total), also when the total is 0. A missing or conflicting marker, or a
 * mismatch between its total and the distinct repeats, leaves the reading
 * "not measured" with its reason, never 0. The observation intake re-measures
 * after every successful intake, so the number moves when the evidence lands.
 *
 * The harness's own count reads corrections from commits, NOW.md, the inbox
 * and audits; the corrections Krish types into AI conversations reach it only
 * through the session miner (inbox:session-miner rows, and the cloud miner's
 * checkpoints in state/session-miner/checkpoints.jsonl). A latest date helps
 * diagnose a gap. To measure a week we also require evidence from that week
 * for both active local clients and a healthy post-close job. A quiet client
 * without a receipt stays unknown. This cannot prove every turn was read.
 *
 * The miner on his PC last read a conversation on 23 October 2026, and for ten
 * weeks the line said only "not measured" while the taste ledger and this
 * ledger held real repeats for every one of them. So when the hub's own
 * records for the week are whole and the only thing missing is the PC, the
 * reading now carries `counted`, the repeats those records hold, and
 * `coverage`, the gap in plain words ("PC conversations unread since
 * 2026-10-23"). `current` stays null and the urgency stays U4: a count with a
 * source missing is a floor, and writing it as the number would let every
 * reader that works out urgency call a floor of 3 "on pace".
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

import { execFileSync } from 'node:child_process'
import { lstatSync, readFileSync, readdirSync } from 'node:fs'
import { readEvidenceFile, replaceEvidenceFile } from './lib/evidence-file.mjs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { assessHeartbeat, validUtcTime } from './lib/heartbeat-evidence.mjs'
import { evidenceJson } from './lib/evidence-json.mjs'
import { loadLedger, normaliseRulings, cluster, isTasteReading } from './propose.mjs'
import { loadCloudCheckpointState, CLOUD_CHECKPOINT_PATH } from './lib/miner-checkpoint.mjs'
import { minerSource, missingReceipts, receiptMap, sameObservation, monthFile } from './lib/miner-receipts.mjs'
import { observationId } from './import-harness-events.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
export const TASTE_PREFIX = 'inbox:taste-ledger:'
export const MINER_PREFIX = 'inbox:session-miner:'
export const SOURCE = 'state/observations: taste ledger repeats + harness correction clusters'
/** The classes of this ledger's own rows that are something he said: said on two days in one week, it was said twice. */
const SAID_TWICE = new Set(['correction', 'preference'])

const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10)

/** The Monday (UTC) of the ISO week that holds the day. */
export function mondayOf(iso) {
  const d = new Date(`${iso}T00:00:00Z`)
  return addDays(iso, -((d.getUTCDay() + 6) % 7))
}

const day = (row) => row.dated || row.seen_at
const validDay = (value) => typeof value === 'string' && validUtcTime(`${value}T00:00:00Z`)
const validObservation = (row) => row && typeof row.class === 'string' && row.class.trim() &&
  validDay(day(row)) && (row.seen_at === undefined || validDay(row.seen_at)) &&
  (!['correction', 'ruling'].includes(row.class) || (typeof row.quote === 'string' && row.quote.trim()))

/** A prefix on a commit is not evidence that a miner delivered an event. */
export function aiHistoryAt(rows, checkpointAt = null) {
  const days = rows.filter(minerSource).map(day)
  if (checkpointAt) {
    if (!validUtcTime(checkpointAt)) return null
    days.push(checkpointAt.slice(0, 10))
  }
  return days.every(validDay) ? days.sort().at(-1) || null : null
}

/** Read the same sources for the weekly number and the scoreboard. No writes. */
export function readCorrectionInputs(root = HARNESS, rows) {
  let sourceGap = null, checkpointAt = null, localMiner = null
  const malformed = () => { sourceGap = 'observation ledger incomplete or unreadable' }
  try {
    if (rows == null) {
      const path = join(root, 'state/observations')
      const months = readdirSync(path).filter((f) => f.endsWith('.jsonl'))
      if (!months.length || months.some((m) => !monthFile(m) || !lstatSync(join(path, m)).isFile())) throw new Error()
      rows = loadLedger(root, { onMalformed: malformed })
    }
    if (rows.some((r) => !validObservation(r))) {
      malformed()
      rows = rows.filter(validObservation)
    }
    const unique = new Map()
    for (const row of rows) {
      if (typeof row.id !== 'string' || !/^[a-f0-9]{16}$/.test(row.id) || !validDay(row.seen_at)) malformed()
      const prior = unique.get(row.id)
      if (prior && !sameObservation(prior, row)) malformed()
      if (!prior || row.seen_at < prior.seen_at) unique.set(row.id, row)
    }
    if (!sourceGap) rows = [...unique.values()]
  } catch { malformed(); rows = [] }
  try {
    const { cursors, checkpoints } = loadCloudCheckpointState(join(root, CLOUD_CHECKPOINT_PATH))
    checkpointAt = Object.values(cursors).map((c) => c.at).sort().at(-1)
    const wanted = receiptMap([...checkpoints.values()].flatMap((c) => c.receipts))
    const relevant = rows.filter((r) => wanted.has(r.id))
    if (missingReceipts(wanted, relevant).size || relevant.some((r) => minerSource(r) !== 'claude-code-web')) {
      sourceGap ??= 'session miner checkpoint receipts missing or mismatched'
    }
  } catch { sourceGap ??= 'session miner checkpoint unreadable' }
  try {
    localMiner = evidenceJson(readFileSync(join(root, 'state/heartbeats.json')))['session-miner-lorimer'] ?? null
  } catch { /* An unreadable local clock is missing coverage. */ }
  return { rows, aiHistory: aiHistoryAt(rows, checkpointAt), localMiner, sourceGap }
}

/** A later recovery cannot confirm last week's run. Reconstruct at most
 * three earlier readings from local history and the append-only ledger.
 * Missing history (for example, a shallow checkout) stays unmeasured. */
export function priorReadings(root, rows, today, count = 2) {
  const git = (...args) => execFileSync('git', args, {
    cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1', GIT_CEILING_DIRECTORIES: resolve(root, '..') },
  }).trim()
  return [1, 8, 15].slice(0, count).map((offset) => {
    const asOf = addDays(mondayOf(today), -offset)
    const then = rows.filter((row) => row.seen_at && row.seen_at <= asOf)
    let localMiner = null
    try {
      const revision = git('log', '-1', '--first-parent', '--format=%H', `--until=${asOf}T23:59:59Z`, '--', 'state/heartbeats.json')
      if (/^[a-f0-9]{40}$/.test(revision)) localMiner = evidenceJson(git('show', `${revision}:state/heartbeats.json`))['session-miner-lorimer']
    } catch { /* Never substitute the current heartbeat for an earlier one. */ }
    return measure(then, { today: asOf, aiHistory: aiHistoryAt(then), localMiner })
  })
}

function tasteReading(rows, week, end, today) {
  const prefix = `${TASTE_PREFIX}${week}:`
  const unique = new Map()
  let expected = null, marker = null
  const gap = (reason) => ({ count: null, reason })
  for (const row of rows) {
    const key = row.evidence
    if (!key.startsWith(prefix) && !(day(row) >= week && day(row) < end)) continue
    if (!key.startsWith(prefix) || day(row) !== week || row.source !== 'harness-inbox') return gap('taste ledger week or source mismatch')
    if (row.id !== observationId(key.slice(6)) || typeof row.payload_sha256 !== 'string' ||
        !/^[a-f0-9]{64}$/.test(row.payload_sha256) || typeof row.quote !== 'string' || !row.quote.trim() ||
        !validDay(row.seen_at) || row.seen_at < week || row.seen_at > today) return gap('invalid taste ledger receipt')
    if (isTasteReading(row)) {
      const reference = /^inspirationhouse:taste_signals:(\d{4}-\d\d-\d\d):reading:(\d+)$/.exec(row.evidence_ref || '')
      const count = Number(reference?.[2])
      if (row.class !== 'successful_pattern' || reference?.[1] !== week || !Number.isSafeInteger(count)
        || !validDay(row.seen_at) || row.seen_at < end || row.seen_at > today) return gap('invalid taste ledger receipt')
      if (marker && (expected !== count || !sameObservation(marker, row))) return gap('conflicting taste ledger receipts')
      marker = row
      expected = count
    } else {
      if (row.class !== 'correction' || !/^[\w.-]+:[\w.-]+$/.test(key.slice(prefix.length))) return gap('invalid taste ledger repeat')
      const prior = unique.get(key)
      if (prior && !sameObservation(prior, row)) return gap('conflicting taste ledger repeats')
      unique.set(key, row)
    }
  }
  // The first recorded week predated the receipt (1feffda). Newer weeks
  // need the marker, even if one or more repeats have already arrived.
  const count = unique.size
  if (expected === null && (!count || week > '2026-11-02')) return gap('taste ledger not yet read for this week')
  if (expected !== null && count < expected) return gap(`taste ledger partly received (${count} of ${expected} repeats)`)
  if (expected !== null && count > expected) return gap(`taste ledger totals disagree (${count} repeats, receipt says ${expected})`)
  return { count, reason: null }
}

// Closed outages are history. Active failure fields contradict an OK result.
export function minerClock(beat, now) {
  const clock = assessHeartbeat(beat, { now, maxAgeSeconds: 7 * 86400, skewSeconds: 0 })
  if (beat?.status === 'ok' && (beat.reason || beat.failing_since || beat.failing_runs ||
      (beat.reasons != null && (!Array.isArray(beat.reasons) || beat.reasons.length)))) {
    return { ...clock, status: 'invalid' }
  }
  return clock
}

/** The last completed ISO week. A missing input is a gap, never a zero. */
export function measure(rows, { today, now = `${today}T23:59:59.999Z`, jaccard = 0.5, aiHistory, localMiner, sourceGap }) {
  const week = addDays(mondayOf(today), -7)
  const end = addDays(week, 7)
  const open = (reason) => ({ week, current: null, taste: null, harness: null, reason, ai_history: null, counted: null, coverage: null })
  if (sourceGap || rows.some((r) => !validObservation(r) || (day(r) < end && r.seen_at > today))) return open(sourceGap || 'invalid observation or arrival date')
  const inWeek = (r) => day(r) >= week && day(r) < end
  const delivered = new Set(), seen = new Map()
  for (const row of rows) {
    if (row.producer !== 'session-miner' && !String(row.evidence || '').startsWith(MINER_PREFIX)) continue
    const source = minerSource(row)
    if (!source || row.seen_at > today || (seen.has(row.id) && !sameObservation(seen.get(row.id), row))) return open('invalid session miner receipt')
    seen.set(row.id, row)
    if (inWeek(row)) delivered.add(source)
  }
  const fromTaste = (r) => typeof r.evidence === 'string' && r.evidence.startsWith(TASTE_PREFIX)
  const taste = tasteReading(rows.filter(fromTaste), week, end, today)
  const own = rows.filter((r) => !fromTaste(r))
  const direct = [...normaliseRulings(own.filter(inWeek), own.filter((r) => day(r) < week)), ...own.filter((r) => SAID_TWICE.has(r.class) && inWeek(r))]
  const harness = cluster(direct, jaccard, () => 'direct').filter((c) => new Set(c.rows.map(day)).size >= 2).length
  const history = validDay(aiHistory) && aiHistory <= today ? aiHistory : null
  let aiGap = null
  if (!history) aiGap = aiHistory == null ? 'AI-conversation corrections unread: the session miner never delivered' : 'invalid session miner date'
  else if (history < week) aiGap = `AI-conversation corrections unread: the session miner last processed ${history}`
  else {
    const missing = ['claude-code', 'codex'].filter((s) => !delivered.has(s))
    if (missing.length) aiGap = `no verified in-week observation for ${missing.join(' or ')}`
  }
  // This is a weekly coverage check, not a liveness alert. Last Monday's
  // successful job cannot confirm the rest of a week it preceded.
  const { status } = minerClock(localMiner, now)
  let localGap = null
  if (status === 'invalid') localGap = 'local session miner heartbeat invalid or contradictory'
  else if (['missing', 'future', 'stale'].includes(status) || localMiner.last_run.slice(0, 10) < end) localGap = 'local session miner heartbeat missing or stale'
  else if (status !== 'ok') localGap = 'local session miner did not confirm both sources'
  const reason = [taste.reason, aiGap, localGap].filter(Boolean).join('; ') || null
  // What the hub holds is whole once the taste ledger's week is whole. Then the only source missing is his PC,
  // and the repeats already counted are stated with that gap beside them, never as the number.
  const counted = taste.reason ? null : taste.count + harness
  const coverage = counted == null || !reason ? null
    : history && history < week ? `PC conversations unread since ${history}`
    : aiHistory == null ? 'PC conversations never read'
    : 'PC conversations not confirmed read for this week'
  return { week, current: reason ? null : counted, taste: taste.count, harness, reason, ai_history: history, counted, coverage }
}

/** True for a week counted from the hub's own records with his PC's conversations missing. */
export const partlyMeasured = (reading) => reading.current == null && Number.isSafeInteger(reading.counted) && typeof reading.coverage === 'string'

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

/** The name a person reads beside each level: the first column of the contract's Urgency table, word for word. */
export const URGENCY_LABEL = { 1: 'on pace', 2: 'nearly there', 3: 'part way', 4: 'a long way to go', 5: 'needs a new route' }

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
  if (partlyMeasured(reading)) return { week_target, urgency: 4, reason: `partly measured: ${reading.coverage}` }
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
  const prior = evidenceJson(m[1])
  const unmeasured = reading.current == null
  const u = urgencyOf(number, reading, { today: asOf, history })
  const partly = partlyMeasured(reading)
  const { counted: _counted, coverage: _coverage, ...kept } = prior
  const state = {
    ...kept,
    week_of: reading.week,
    week_target: u.week_target,
    current: reading.current,
    current_as_of: asOf,
    current_source: SOURCE,
    urgency: u.urgency,
    urgency_reason: u.reason,
    // Only a partly measured week carries these two. `current` stays null beside them.
    ...(partly ? { counted: reading.counted, coverage: reading.coverage } : {}),
  }
  // The same reading is not re-dated every night: NOW.md changes only when the number, its target, its urgency or why it is missing does.
  const same = ['week_of', 'week_target', 'current', 'current_source', 'urgency', 'urgency_reason', 'counted', 'coverage'].every((k) => (prior[k] ?? null) === (state[k] ?? null))
  if (same) return now
  const level = u.urgency == null ? 'paused' : `U${u.urgency}`
  const against = u.week_target == null ? '' : ` against a target of ${u.week_target} that week`
  // Say the distance, then the step (contract, Every document pushes, point 6). The step itself is the page's one Next line.
  const short = unmeasured || u.week_target == null ? 0 : number.direction === 'down' ? reading.current - u.week_target : u.week_target - reading.current
  const distance = short > 0 ? `, ${short} ${number.direction === 'down' ? 'over' : 'short of'} it` : ''
  const step = !unmeasured && u.week_target != null && u.urgency > 1 ? ' The step that moves it most is the Next line below.' : ''
  const seen = [reading.taste == null ? '' : `${reading.taste} from the taste ledger`, reading.harness == null ? '' : `${reading.harness} from the harness's own corrections seen so far`].filter(Boolean).join(', ')
  const sentence = partly
    ? `**North Star number: partly measured, U4.** Corrections Krish had to give twice in a week, across the fleet: ${reading.counted} counted so far for the week of ${reading.week}, from what the hub already holds (${reading.taste} from the taste ledger, ${reading.harness} from the harness's own corrections and stated preferences). ${reading.coverage}, so the true count may be higher and this is not yet the number. Checked ${asOf}. Reading those conversations is the first job.`
    : unmeasured
    ? `**North Star number: not measured, U4.** Corrections Krish had to give twice in a week, across the fleet: not measured for the week of ${reading.week} (${reading.reason}${seen ? `; ${seen}` : ''}), checked ${asOf}. Measuring it is the first job.`
    : `**North Star number: ${level}${u.week_target == null ? ', ladder pending Krish' : u.urgency == null ? '' : `, ${URGENCY_LABEL[u.urgency]}`}.** Corrections Krish had to give twice in a week, across the fleet: ${reading.current} in the week of ${reading.week}${against}${distance} (${reading.taste} from the taste ledger, ${reading.harness} from the harness's own corrections), measured ${asOf}${u.week_target == null ? '' : `; ${u.reason}`}.${step}`
  return now.replace(STATE, `<!-- north-star-state ${JSON.stringify(state)} --> ${sentence}`)
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const now = new Date().toISOString()
  const today = now.slice(0, 10)
  const { rows, ...sources } = readCorrectionInputs()
  const reading = measure(rows, { today, now, ...sources })
  const number = readNumber(readFileSync(join(HARNESS, 'docs/NORTH_STAR.md'), 'utf8'))
  const initial = urgencyOf(number, reading, { today })
  const needsHistory = reading.current != null && initial.week_target != null && [2, 3, 4].includes(initial.urgency)
  const history = needsHistory ? priorReadings(HARNESS, rows, today) : []
  const u = urgencyOf(number, reading, { today, history })
  console.log(partlyMeasured(reading)
    ? `North Star: partly measured for the week of ${reading.week}: ${reading.counted} counted from what the hub holds (${reading.taste} taste ledger, ${reading.harness} harness). ${reading.coverage}, so this is not yet the number (${reading.reason}).`
    : reading.current == null
    ? `North Star: not measured for the week of ${reading.week} (${reading.reason}).`
    : `North Star: ${reading.current} corrections given twice in the week of ${reading.week} (${reading.taste} taste ledger, ${reading.harness} harness), against ${u.week_target ?? 'no target yet'}: U${u.urgency ?? '-'}, ${u.reason}.`)
  if (process.argv.includes('--write')) {
    const path = join(HARNESS, 'NOW.md')
    const original = readEvidenceFile(path)
    const before = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(original)
    const after = writeState(before, reading, { asOf: today, number, history })
    if (after !== before) replaceEvidenceFile(path, original, after)
    console.log(after === before ? 'NOW.md already carries this reading.' : 'NOW.md state line written.')
  }
}

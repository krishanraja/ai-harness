#!/usr/bin/env node
/**
 * The North Star number: corrections Krish had to give twice in a week. A
 * taste-ledger repeat counts once, a harness correction cluster seen on two
 * days counts once, other weeks count nothing, and only the state line of
 * NOW.md changes. A week his PC did not cover is counted from what the hub
 * holds and stated with that gap, never as the number. No network, no ledger:
 * every row is synthetic.
 */

import { measure, writeState, mondayOf, readNumber, urgencyOf, aiHistoryAt, readCorrectionInputs, priorReadings, partlyMeasured, SOURCE, URGENCY_LABEL } from './north-star.mjs'
import { isTasteReading } from './propose.mjs'
import { toEnvelope } from './mine-sessions.mjs'
import { toObservation, envelopeSha } from './import-harness-events.mjs'
import { makeCloudCheckpoints } from './lib/miner-checkpoint.mjs'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

const today = '2026-11-13' // a Friday: the last whole week is 2 to 8 November
const beat = { status: 'ok', last_run: '2026-11-11T00:00:00Z' }
const covered = { today, aiHistory: '2026-11-11', localMiner: beat }
const tasteRow = (week, key, reference, kind) => {
  const e = { event_id: 'taste-ledger:' + week + ':' + key, occurred_at: week + 'T00:00:00Z', surface: 'github-actions',
    kind, summary: 'Synthetic weekly reading for ' + key, evidence_ref: 'inspirationhouse:taste_signals:' + week + ':' + reference,
    outcome: 'succeeded', severity: 'low', confidence: 'high' }
  return toObservation({ ...e, payload_sha256: envelopeSha(e) }, '2026-11-13', { requireInbox: false })
}
const taste = (week, slug) => tasteRow(week, 'publication:' + slug, slug, 'explicit_correction')
const correction = (dated, quote) => ({ class: 'correction', source: 'harness-inbox', evidence: `inbox:e-${dated}-${quote.length}`, dated, seen_at: dated, quote })

test('mondayOf finds the Monday of a Friday, a Sunday and a Monday',
  mondayOf('2026-11-13') === '2026-11-09' && mondayOf('2026-11-15') === '2026-11-09' && mondayOf('2026-11-09') === '2026-11-09')

const marker = (week, total) => tasteRow(week, 'reading', 'reading:' + total, 'successful_pattern')

const event = (dated, surface) => toEnvelope({
  kind: 'successful_pattern', summary: 'Synthetic check of local source delivery.', severity: 'low', confidence: 'high',
}, { surface, session: surface + dated, index: 2, at: dated + 'T00:00:00Z' })
const mined = (dated, surface = 'codex') => {
  const e = event(dated, surface)
  return toObservation({ ...e, payload_sha256: envelopeSha(e) }, dated, { requireInbox: false })
}
const pair = (date) => [mined(date), mined(date, 'claude-code')]
// Count fixtures include evidence of both sources. Source-gap tests below
// call measure directly, without supplying a missing receipt for either one.
const both = (rows, options) => {
  const date = new Date(Date.parse(mondayOf(options.today)) - 6 * 86400000).toISOString().slice(0, 10)
  return measure([...rows, ...pair(date)], options)
}

const empty = both([], covered)
test('a ledger the taste ledger has not reached yet reads "not measured", never 0, for the last whole week',
  empty.week === '2026-11-02' && empty.current === null && empty.reason === 'taste ledger not yet read for this week')
const zero = both([marker('2026-11-02', 0)], covered)
test('the weekly marker with a total of 0 makes a true 0', zero.current === 0 && zero.taste === 0 && zero.reason === null)
test('a marker for another week proves nothing about this one', both([marker('2026-10-26', 0)], covered).current === null)
const partial = both([marker('2026-11-02', 3), taste('2026-11-02', 'graphics.clarity')], covered)
test('fewer repeat rows than the marker announced read "not measured", with the gap', partial.current === null && partial.reason === 'taste ledger partly received (1 of 3 repeats)')
test('repeat rows recorded before the marker existed still count (week of 2 Nov)', both([taste('2026-11-02', 'graphics.clarity')], covered).current === 1)

const rows = [
  taste('2026-11-02', 'production.polished_finish'),
  taste('2026-11-02', 'graphics.clarity'),
  taste('2026-10-26', 'tone.no_hype'),
  taste('2026-11-09', 'editing.pace'),
  correction('2026-11-03', 'stop opening the email with a greeting before the point'),
  correction('2026-11-06', 'stop opening the email with a greeting before the actual point'),
  correction('2026-11-04', 'the chart colours must follow the dataviz palette exactly'),
]
const r = both(rows, covered)
test('each taste-ledger repeat of the week counts once; other weeks count nothing', r.taste === 2)
test('a harness correction given on two days counts once, a single one not at all', r.harness === 1)
test('the number adds both', r.current === 3 && r.week === '2026-11-02')

const now = [
  '---', 'as_of: 2026-11-13', '---', '# The harness', '', '## Where it is right now (as of 2026-11-13)', '',
  '<!-- north-star-state {"week_of": "2026-10-26", "week_target": null, "current": null, "current_as_of": null, "current_source": null, "urgency": 4, "urgency_reason": "not measured yet"} --> **North Star number: U4, far behind.** Corrections Krish had to give twice in a week, across the fleet: not measured yet.',
  '', '- a bullet that must not move', '',
].join('\n')
const out = writeState(now, r, { asOf: today })
const line = out.split('\n').find((l) => l.startsWith('<!-- north-star-state'))
const state = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(line)[1])
test('the state line carries the reading, its week, date and source',
  state.current === 3 && state.week_of === '2026-11-02' && state.current_as_of === today && state.current_source === SOURCE)
test('with no ladder the urgency stays U4 and says the ladder is pending', state.urgency === 4 && state.urgency_reason === 'ladder pending baseline' && state.week_target === null)
test('the sentence states the number in plain words', line.includes('U4, ladder pending Krish') && line.includes(': 3 in the week of 2026-11-02'))
test('nothing else in NOW.md changes', out.split('\n').filter((l) => !l.startsWith('<!-- north-star-state')).join('\n') === now.split('\n').filter((l) => !l.startsWith('<!-- north-star-state')).join('\n'))
test('the same reading the next night leaves NOW.md untouched', writeState(out, r, { asOf: '2026-11-14' }) === out)

const block = (ladder, deadline = '2026-11-30') => readNumber([
  '## The number', '', '```yaml north-star-metric', 'metric: "Corrections Krish had to give twice in a week, across the fleet"',
  'unit: count', 'direction: down', 'target: 0', `deadline: ${deadline}`, 'ladder_shape: countdown', 'status: active', 'ladder:',
  ...ladder.map(([w, v]) => `  - [${w}, ${v}]`), '```',
].join('\n'))
const ladder = [['2026-11-02', 18], ['2026-11-09', 8], ['2026-11-16', 3], ['2026-11-23', 0], ['2026-11-30', 0]]
const number = block(ladder)
test('the number block is read: direction, target, deadline and every rung',
  number.direction === 'down' && number.target === 0 && number.deadline === '2026-11-30' && number.ladder.length === 5 && number.ladder[2][1] === 3)
test('a ladder pending its baseline reads as no ladder', readNumber('```yaml north-star-metric\ndirection: down\nladder: pending-baseline\n```').ladder === null)

const laddered = now.replace('"week_target": null', '"week_target": 2').replace('"urgency": 4', '"urgency": 2')
const s2 = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(writeState(laddered, r, { asOf: today, number }))[1])
test('once Krish sets a ladder, the target is the rung for the week measured and the urgency is worked out from it',
  s2.week_target === 18 && s2.urgency === 1 && s2.urgency_reason === "at 100% of the week's target")

// The real case of 29 November 2026: the state line kept "not measured", U4 and the 2 November target of 18 while it
// carried a measured 29 for the week of 16 November, whose rung is 3; the week of 9 November had read 21 against 8.
const stale = now.replace(/<!-- north-star-state \{.*?\} -->[^\n]*/, '<!-- north-star-state {"week_of":"2026-11-16","week_target":18,"current":29,"current_as_of":"2026-11-26","current_source":"' + SOURCE + '","urgency":4,"urgency_reason":"not measured: taste ledger not yet read for this week"} --> **North Star number: U4.** stale')
const real = { week: '2026-11-16', current: 29, taste: 29, harness: 0, reason: null }
const history = [{ week: '2026-11-09', current: 21 }, { week: '2026-11-02', current: 18 }]
const fixed = writeState(stale, real, { asOf: '2026-11-29', number, history })
const s4 = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(fixed)[1])
test('a measured week replaces a stale target, urgency and "not measured" reason: 29 against 3 after 21 against 8 is U5',
  s4.week_target === 3 && s4.urgency === 5 && !/not measured/.test(s4.urgency_reason) && /two weeks running/.test(s4.urgency_reason))
test('the sentence says U5 and the week\'s target', fixed.includes('**North Star number: U5, needs a new route.**') && fixed.includes('29 in the week of 2026-11-16 against a target of 3 that week'))
test('a line off pace says the distance, then why, then where the next step is (contract, Every document pushes, point 6)',
  /against a target of 3 that week, 26 over it \(.*two weeks running.* The step that moves it most is the Next line below\.$/m.test(fixed))
const upward = writeState(stale, { ...real, current: 2 }, { asOf: '2026-11-29', number: { ...number, direction: 'up' } })
test('a number that should rise says how far short it is', upward.includes('**North Star number: U3, part way.**') && upward.includes('2 in the week of 2026-11-16 against a target of 3 that week, 1 short of it'))
const onPace = writeState(stale, { ...real, current: 3 }, { asOf: '2026-11-29', number })
test('a line on pace has no distance and no pointer', onPace.includes('**North Star number: U1, on pace.**') && !/over it|short of it|Next line/.test(onPace))
const contractRows = [...readFileSync(new URL('../contract/north-star-metric.md', import.meta.url), 'utf8').matchAll(/^\| U([1-5]), ([^|]+?) \|/gm)].map((m) => [m[1], m[2]])
test('the names beside the levels are the contract table\'s own, word for word', contractRows.length === 5 && JSON.stringify(Object.fromEntries(contractRows)) === JSON.stringify(URGENCY_LABEL))
test('no level name grades him or the work', !Object.values(URGENCY_LABEL).some((name) => /behind|stalled|failing|recovery/.test(name)))
test('the corrected line is left alone the next night', writeState(fixed, real, { asOf: '2026-11-30', number, history }) === fixed)
test('29 against 3 with no earlier week on file is U4, under 40%',
  urgencyOf(number, real, { today: '2026-11-29' }).urgency === 4)
test('past the deadline and off target is U5', urgencyOf(number, { ...real, week: '2026-11-30', current: 2 }, { today: '2026-12-08' }).reason === 'past the deadline, off target')
test('a countdown at or below its rung is U1', urgencyOf(number, { ...real, current: 3 }, { today: '2026-11-22' }).urgency === 1)
test('no movement for 14 days is U5', urgencyOf(number, { ...real, week: '2026-11-09', current: 10 }, { today: '2026-11-16', history: [{ week: '2026-11-02', current: 10 }, { week: '2026-10-26', current: 10 }] }).urgency === 5)

const unmeasured = writeState(out, empty, { asOf: '2026-11-16' })
const s3 = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(unmeasured)[1])
test('an unmeasured week writes current null, U4 and the reason, never 0',
  s3.current === null && s3.urgency === 4 && s3.urgency_reason === 'not measured: taste ledger not yet read for this week' && unmeasured.includes('**North Star number: not measured, U4.**'))
test('even with a ladder, an unmeasured number is U4', JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(writeState(laddered, empty, { asOf: today, number }))[1]).urgency === 4)
test('the same unmeasured reading the next night leaves NOW.md untouched', writeState(unmeasured, empty, { asOf: '2026-11-17' }) === unmeasured)
test('once the marker lands, the true reading replaces "not measured"', JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(writeState(unmeasured, zero, { asOf: '2026-11-16' }))[1]).current === 0)

test('the proposer recognises the marker as a receipt, not a lesson', isTasteReading(marker('2026-11-02', 0)) && !isTasteReading(taste('2026-11-02', 'graphics.clarity')))

// The real case of 19 December 2026: NOW.md read a clean 0 for the week of 7 December while the session miner, the only
// reader of the corrections Krish types into AI conversations, had processed nothing since 23 October.
test('the AI-conversation source is the later of its newest mined row and its newest checkpoint',
  aiHistoryAt([mined('2026-10-23'), correction('2026-12-01', 'not mined')], '2026-10-20T10:00:00Z') === '2026-10-23' && aiHistoryAt([mined('2026-10-23')], '2026-11-04T10:00:00Z') === '2026-11-04' && aiHistoryAt([], null) === null)
const silent = both([marker('2026-11-02', 0)], { ...covered, aiHistory: '2026-10-23' })
test('a silent AI-conversation source makes a clean 0 "not measured", with the date it went silent',
  silent.current === null && silent.taste === 0 && silent.harness === 0 && silent.reason === 'AI-conversation corrections unread: the session miner last processed 2026-10-23')
test('a source that never delivered says so', both([marker('2026-11-02', 0)], { ...covered, aiHistory: null }).reason === 'AI-conversation corrections unread: the session miner never delivered')
test('a source that reached the week measured lets the true 0 stand', both([marker('2026-11-02', 0)], { ...covered, aiHistory: '2026-11-03' }).current === 0)
const currentCloud = localMiner => both([marker('2026-11-02', 0)], { ...covered, aiHistory: '2026-11-11', localMiner })
test('a cloud checkpoint cannot hide a failed or missing local source',
  [null, { ...beat, status: 'blocked' }, { ...beat, status: 'degraded' }, { ...beat, last_run: 'unknown' },
    { ...beat, last_run: '2026-10-31T00:00:00Z' }, { ...beat, last_run: '2026-11-15T00:00:00Z' }]
    .every(clock => currentCloud(clock).current === null))
test('a fresh local clock and recent lessons preserve the measured zero', currentCloud(beat).current === 0)
test('both gaps are named together', both([], { ...covered, aiHistory: '2026-10-23' }).reason === 'taste ledger not yet read for this week; AI-conversation corrections unread: the session miner last processed 2026-10-23')
const gapLine = writeState(out, silent, { asOf: '2026-11-16', number })
const s5 = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(gapLine)[1])
test('the coverage gap reaches NOW.md as partly measured, U4, never as the number 0',
  s5.current === null && s5.urgency === 4 && s5.urgency_reason === 'partly measured: PC conversations unread since 2026-10-23' && gapLine.includes('**North Star number: partly measured, U4.**') && gapLine.includes('0 from the taste ledger, 0 from the harness'))

// Counting from what the hub already holds while his PC is unread. Every row is invented.
const preference = (dated, quote) => ({ class: 'preference', source: 'harness-inbox', evidence: `inbox:p-${dated}-${quote.length}`, dated, seen_at: dated, quote })
const pcSilent = { ...covered, aiHistory: '2026-10-23' }
const hubRows = [
  marker('2026-11-02', 2), taste('2026-11-02', 'graphics.clarity'), taste('2026-11-02', 'tone.no_hype'),
  correction('2026-11-03', 'stop opening the email with a greeting before the point'),
  correction('2026-11-06', 'stop opening the email with a greeting before the actual point'),
  preference('2026-11-04', 'show the ferry timetable before the ticket prices on every page'),
  preference('2026-11-05', 'show the ferry timetable before the ticket prices on each page'),
  preference('2026-11-05', 'keep the harbour map in the wide layout always'),
]
const hub = both(hubRows, pcSilent)
test('with the PC unread, the hub counts what it holds: taste repeats, plus corrections and preferences given on two days',
  hub.taste === 2 && hub.harness === 2 && hub.counted === 4)
test('that count is stated with its coverage and is never the number', hub.current === null && hub.coverage === 'PC conversations unread since 2026-10-23' && partlyMeasured(hub))
test('a preference stated once, or twice on one day, is not a repeat',
  both([marker('2026-11-02', 0), preference('2026-11-04', 'keep the harbour map in the wide layout always'), preference('2026-11-04', 'keep the harbour map in the wide layout every time')], pcSilent).counted === 0)
test('a correction and a preference of one meaning on two days are one repeat, not two',
  both([marker('2026-11-02', 0), correction('2026-11-03', 'show the ferry timetable before the ticket prices on every page'), preference('2026-11-05', 'show the ferry timetable before the ticket prices on each page')], pcSilent).counted === 1)
test('a PC that never delivered, and one not confirmed for the week, each say so in plain words',
  both([marker('2026-11-02', 0)], { ...covered, aiHistory: null }).coverage === 'PC conversations never read' &&
  measure([marker('2026-11-02', 0), mined('2026-11-03')], covered).coverage === 'PC conversations not confirmed read for this week' &&
  both([marker('2026-11-02', 0)], { ...covered, localMiner: { ...beat, status: 'blocked' } }).coverage === 'PC conversations not confirmed read for this week')
const noTaste = both([marker('2026-11-02', 3), ...hubRows.slice(1)], pcSilent)
test('when the taste ledger itself is not whole, nothing is counted: the hub cannot vouch for its own records',
  noTaste.counted === null && noTaste.coverage === null && !partlyMeasured(noTaste) && noTaste.current === null)
test('a damaged ledger counts nothing either', measure(hubRows, { ...pcSilent, sourceGap: 'observation ledger incomplete or unreadable' }).counted === null)
const whole = both(hubRows, covered)
test('a week every source covered is the number, with no coverage note', whole.current === 4 && whole.counted === 4 && whole.coverage === null && !partlyMeasured(whole))
// The ladder's rung for that week is 18, so a floor of 4 read as the number would say "on pace".
const partLine = writeState(laddered, hub, { asOf: today, number })
const s6 = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(partLine)[1])
test('the state line keeps current null and U4, and carries the count and its coverage beside them',
  s6.current === null && s6.urgency === 4 && s6.counted === 4 && s6.coverage === 'PC conversations unread since 2026-10-23' && s6.urgency_reason === 'partly measured: PC conversations unread since 2026-10-23')
test('the sentence gives the count, where it came from and what is unread, and never calls it on pace',
  partLine.includes('**North Star number: partly measured, U4.**') && partLine.includes('4 counted so far for the week of 2026-11-02') &&
  partLine.includes('2 from the taste ledger, 2 from the harness') && partLine.includes('PC conversations unread since 2026-10-23, so the true count may be higher') && !/on pace|not measured/.test(partLine.split('-->')[1]))
test('the same partly measured week the next night leaves NOW.md untouched', writeState(partLine, hub, { asOf: '2026-11-14', number }) === partLine)
const recovered = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(writeState(partLine, whole, { asOf: '2026-11-15', number }))[1])
test('once the PC is read, the number replaces the count and the coverage note leaves the line', recovered.current === 4 && !('counted' in recovered) && !('coverage' in recovered) && recovered.urgency === 1)
test('a week with nothing counted keeps the plain "not measured"', !('counted' in s3) && unmeasured.includes('**North Star number: not measured, U4.**'))

// Current receipts: a complete week needs matching source identities,
// unique repeat rows and a local run after the week ended.
const week = '2026-12-14'
const observed = { today: '2026-12-22', now: '2026-12-22T12:00:00Z', aiHistory: '2026-12-16', localMiner: { status: 'ok', last_run: '2026-12-21T07:30:00Z' } }
const receipt = n => ({ ...marker(week, n), seen_at: '2026-12-21' })
const repeat = slug => ({ ...taste(week, slug), seen_at: '2026-12-21' })
const sample = (events, extra) => both(events, { ...observed, ...extra })
const first = repeat('a'), second = repeat('b')
test('omitting the miner evidence cannot manufacture 0', measure([receipt(0)], { today: observed.today }).current === null)
const actual = (rows) => measure([receipt(0), ...rows], observed)
test('a healthy job and a later event cannot cover a missing week', actual(pair('2026-12-21')).current === null)
test('one client, a replay, the retired source or a prefix alone cannot prove coverage', [
  [], [mined(week)], [mined(week), mined(week)], [mined(week, 'claude-code')], [mined(week, 'claude-code-web')],
  [{ class: 'preference', source: 'harness-inbox', dated: week, seen_at: week, evidence: 'inbox:session-miner:fixture' }],
].every((rows) => actual(rows).current === null))
test('both clients with honest receipts and a post-close job can confirm a true zero', actual(pair(week)).current === 0)
test('active failure fields contradict OK while old outages do not', [
  { reason: 'miner-receipts' }, { failing_since: observed.now }, { failing_runs: 1 }, { reasons: [{ reason: 'miner-source' }] },
].every((extra) => sample([receipt(0)], { localMiner: { ...observed.localMiner, ...extra } }).current === null) &&
  sample([receipt(0)], { localMiner: { ...observed.localMiner, outages: [{ until: observed.localMiner.last_run }] } }).current === 0)
test('a duplicate cannot change client, text or day under the same identity and digest', [
  { dated: '2026-12-13' }, { quote: '[codex] Divergent summary for the same event.' },
  { quote: mined(week, 'claude-code').quote, evidence: mined(week).evidence.replace(':codex:', ':claude-code:') },
].every((change) => actual([...pair(week), { ...mined(week), ...change }]).current === null))
test('the receipt has a stable identity, body and digest', [
  [{ ...receipt(0), id: 'bad' }], [{ ...receipt(0), quote: null }], [{ ...receipt(0), payload_sha256: 'bad' }],
  [receipt(0), { ...receipt(0), payload_sha256: 'a'.repeat(64) }],
].every((rows) => sample(rows).current === null))
test('a conflicting payload or future arrival keeps the reading open', [
  { ...mined(week), payload_sha256: 'f'.repeat(64) }, { ...mined(week), seen_at: '2026-12-25' },
  { ...mined(week), evidence_ref: 'session:bad' }, { ...mined(week), id: 'a'.repeat(16) },
].every((bad) => actual([...pair(week), bad]).current === null))
test('repeat rows from a modern week require its marker', sample([first]).current === null)
test('an old ok before the close of the measured week cannot attest to that week', sample([receipt(0)], { localMiner: { ...beat, last_run: '2026-12-20T23:59:59Z' } }).current === null)
test('the first second after close is eligible', sample([receipt(0)], { localMiner: { ...beat, last_run: '2026-12-21T00:00:00Z' } }).current === 0)
test('later today is still in the future', sample([receipt(0)], { localMiner: { ...beat, last_run: '2026-12-22T12:00:01Z' } }).current === null)
test('future, invalid and non-calendar miner evidence stays unknown', ['2026-12-23', '2026-11-31', 'PRIVATE_SENTINEL'].every(aiHistory => {
  const reading = sample([receipt(0)], { aiHistory })
  return reading.current === null && !JSON.stringify(reading).includes('PRIVATE_SENTINEL')
}))
test('a miner-like prefix on a different source proves nothing', aiHistoryAt([{ ...mined(week), source: 'commit' }]) === null)
test('malformed, conflicting or wrong-week reading markers are never zero', [
  [receipt('')], [receipt(-1)], [receipt(1.5)], [receipt('9007199254740993')], [receipt(0), receipt(2)],
  [{ ...receipt(0), class: 'correction' }], [{ ...receipt(0), source: 'commit' }],
  [{ ...receipt(0), evidence_ref: marker('2026-12-07', 0).evidence_ref }],
  [{ ...receipt(0), dated: '2026-12-07' }], [{ ...receipt(0), seen_at: '2026-12-15' }],
].every(events => sample(events).current === null))
test('a duplicate does not fill a gap', sample([receipt(2), first, first]).current === null)
test('a missing correction body or impossible arrival date cannot certify a clean week', [
  { ...mined(week), class: 'correction', quote: null }, { ...mined(week), seen_at: '2026-11-31' }, { ...mined(week), seen_at: '2026-12-23' },
].every(row => sample([receipt(0), row]).current === null))
test('a repeat that has not arrived cannot complete a receipt', sample([receipt(1), { ...first, seen_at: '2026-12-23' }]).current === null)
test('replaying both the row and its marker counts once', sample([first, receipt(1), first, receipt(1)]).current === 1)
test('a total below the unique rows needs reconciliation', sample([receipt(1), first, second]).current === null)
test('an extra repeat with a different week in its identity cannot fill a gap', sample([receipt(1), { ...first, evidence: first.evidence.replace(week, '2026-12-07') }]).current === null)
test('a late unique row recovers the reading once and in either order', sample([receipt(2), first, second]).current === 2 && sample([second, first, receipt(2), second]).current === 2)
test('a second clean cycle can measure its own true zero', sample([{ ...marker('2026-12-21', 0), seen_at: '2026-12-28' }], {
  today: '2026-12-28', now: '2026-12-28T12:00:00Z', aiHistory: '2026-12-24', localMiner: { ...beat, last_run: '2026-12-28T07:30:00Z' },
}).current === 0)

const dir = mkdtempSync(join(tmpdir(), 'correction-evidence-'))
try {
  const ledger = join(dir, 'state/observations/2026-12.jsonl')
  const beats = join(dir, 'state/heartbeats.json')
  mkdirSync(join(dir, 'state/observations'), { recursive: true })
  mkdirSync(join(dir, 'state/session-miner'))
  const git = (day, ...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe', env: {
    ...process.env, GIT_AUTHOR_DATE: day + 'T11:00:00Z', GIT_COMMITTER_DATE: day + 'T11:00:00Z',
  } })
  const run = (date, status) => {
    writeFileSync(beats, JSON.stringify({ 'session-miner-lorimer': { status, last_run: date + 'T07:30:00Z' } }))
    git(date, 'add', 'state/heartbeats.json')
    git(date, '-c', 'user.name=Fixture', '-c', 'user.email=f@example.invalid', 'commit', '--no-gpg-sign', '-qm', 'Synthetic clock')
  }
  git(week, 'init', '-q', '-b', 'main')
  run('2026-12-07', 'blocked')
  run('2026-12-14', 'ok')
  run('2026-12-21', 'ok')
  const sourceRows = [
    { ...marker('2026-11-30', 0), seen_at: '2026-12-07' }, ...pair('2026-12-01'),
    { ...marker('2026-12-07', 0), seen_at: '2026-12-14' }, ...pair('2026-12-08'),
    receipt(0), ...pair('2026-12-16'),
  ]
  const history = priorReadings(dir, sourceRows, observed.today, 3)
  test('prior weeks use their own clock, never the newest success', history[0].current === 0 && history[1].current === null && /did not confirm/.test(history[1].reason))
  test('absent history leaves the earlier week unknown', history[2].current === null)
  const valid = sourceRows.map((r) => JSON.stringify(r)).join('\n') + '\n'
  const read = () => {
    const { rows, ...sources } = readCorrectionInputs(dir)
    return measure(rows, { ...observed, ...sources })
  }
  const damaged = valid + '{"quote": PRIVATE_SENTINEL}\n'
  writeFileSync(ledger, damaged)
  const unreadable = read()
  test('a damaged ledger is unmeasured without echoing or rewriting its content',
    unreadable.current === null && !JSON.stringify(unreadable).includes('PRIVATE_SENTINEL') && readFileSync(ledger, 'utf8') === damaged)
  writeFileSync(ledger, valid)
  test('a repaired ledger restores the reading on replay', read().current === 0)
  const single = { ...correction(week, 'Check the dates before reporting the weekly reading.'), id: 'a'.repeat(16) }
  const withExtra = (...rows) => {
    writeFileSync(ledger, valid + rows.map((row) => JSON.stringify(row) + '\n').join(''))
    return read().current
  }
  test('a direct observation has one stable ID and day even when delivered twice',
    withExtra(single, { ...single, seen_at: '2026-12-21' }) === 0 &&
    withExtra(single, { ...single, dated: '2026-12-15', seen_at: '2026-12-15' }) === null &&
    withExtra({ ...single, id: undefined }) === null)
  const extra = join(dir, 'state/observations/extra.jsonl')
  writeFileSync(extra, JSON.stringify(single) + '\n')
  test('a second nonmonthly ledger cannot silently add results', withExtra() === null)
  rmSync(extra)
  const webEvent = event('2026-12-16', 'claude-code-web')
  const [checkpoint] = makeCloudCheckpoints({ probe: { at: webEvent.occurred_at, ids: ['fixture'] } }, [webEvent])
  writeFileSync(join(dir, 'state/session-miner/checkpoints.jsonl'), JSON.stringify(checkpoint) + '\n')
  test('a checkpoint cannot outlive its receipt', read().current === null)
  writeFileSync(ledger, valid + JSON.stringify(mined('2026-12-16', 'claude-code-web')) + '\n')
  test('restoring the referenced observation restores eligibility', read().current === 0)
  writeFileSync(join(dir, 'state/session-miner/checkpoints.jsonl'), 'PRIVATE_SENTINEL')
  const noCheckpoint = read()
  test('a malformed saved checkpoint cannot leave an old zero in force',
    noCheckpoint.current === null && /checkpoint unreadable/.test(noCheckpoint.reason) && !JSON.stringify(noCheckpoint).includes('PRIVATE_SENTINEL'))
} finally { rmSync(dir, { recursive: true, force: true }) }

let threw = false
try { writeState('# no state line', r, { asOf: today }) } catch { threw = true }
test('a NOW.md without the state line is an error, never a silent skip', threw)

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)

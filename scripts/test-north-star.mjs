#!/usr/bin/env node
/**
 * The North Star number: corrections Krish had to give twice in a week. A
 * taste-ledger repeat counts once, a harness correction cluster seen on two
 * days counts once, other weeks count nothing, and only the state line of
 * NOW.md changes. No network, no ledger: every row is synthetic.
 */

import { measure, writeState, mondayOf, readNumber, urgencyOf, aiHistoryAt, TASTE_PREFIX, MINER_PREFIX, SOURCE } from './north-star.mjs'
import { isTasteReading } from './propose.mjs'

let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

const today = '2026-11-13' // a Friday: the last whole week is 2 to 8 November
const taste = (week, slug) => ({ class: 'correction', source: 'harness-inbox', evidence: `${TASTE_PREFIX}${week}:publication:${slug}`, dated: week, seen_at: '2026-11-13', quote: `[github-actions] Krish gave the same correction (${slug}) in 3 pieces of evidence.` })
const correction = (dated, quote) => ({ class: 'correction', source: 'harness-inbox', evidence: `inbox:e-${dated}-${quote.length}`, dated, seen_at: dated, quote })

test('mondayOf finds the Monday of a Friday, a Sunday and a Monday',
  mondayOf('2026-11-13') === '2026-11-09' && mondayOf('2026-11-15') === '2026-11-09' && mondayOf('2026-11-09') === '2026-11-09')

const marker = (week, total) => ({ class: 'successful_pattern', source: 'harness-inbox', evidence: `${TASTE_PREFIX}${week}:reading`, evidence_ref: `inspirationhouse:taste_signals:${week}:reading:${total}`, dated: week, seen_at: '2026-11-13', quote: `[github-actions] The taste ledger read the week of ${week}: ${total} repeated corrections.` })

const empty = measure([], { today })
test('a ledger the taste ledger has not reached yet reads "not measured", never 0, for the last whole week',
  empty.week === '2026-11-02' && empty.current === null && empty.reason === 'taste ledger not yet read for this week')
const zero = measure([marker('2026-11-02', 0)], { today })
test('the weekly marker with a total of 0 makes a true 0', zero.current === 0 && zero.taste === 0 && zero.reason === null)
test('a marker for another week proves nothing about this one', measure([marker('2026-10-26', 0)], { today }).current === null)
const partial = measure([marker('2026-11-02', 3), taste('2026-11-02', 'graphics.clarity')], { today })
test('fewer repeat rows than the marker announced read "not measured", with the gap', partial.current === null && partial.reason === 'taste ledger partly received (1 of 3 repeats)')
test('repeat rows recorded before the marker existed still count (week of 2 Nov)', measure([taste('2026-11-02', 'graphics.clarity')], { today }).current === 1)

const rows = [
  taste('2026-11-02', 'production.polished_finish'),
  taste('2026-11-02', 'graphics.clarity'),
  taste('2026-10-26', 'tone.no_hype'),
  taste('2026-11-09', 'editing.pace'),
  correction('2026-11-03', 'stop opening the email with a greeting before the point'),
  correction('2026-11-06', 'stop opening the email with a greeting before the actual point'),
  correction('2026-11-04', 'the chart colours must follow the dataviz palette exactly'),
]
const r = measure(rows, { today })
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
test('the sentence says U5 and the week\'s target', fixed.includes('**North Star number: U5, stalled.**') && fixed.includes('29 in the week of 2026-11-16 against a target of 3 that week'))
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
const mined = (dated) => ({ class: 'correction', source: 'harness-inbox', evidence: `${MINER_PREFIX}e-${dated}`, dated, seen_at: dated, quote: 'mined' })
test('the AI-conversation source is the later of its newest mined row and its newest checkpoint',
  aiHistoryAt([mined('2026-10-23'), correction('2026-12-01', 'not mined')], '2026-10-20T10:00:00Z') === '2026-10-23' && aiHistoryAt([mined('2026-10-23')], '2026-11-04T10:00:00Z') === '2026-11-04' && aiHistoryAt([], null) === null)
const silent = measure([marker('2026-11-02', 0)], { today, aiHistory: '2026-10-23' })
test('a silent AI-conversation source makes a clean 0 "not measured", with the date it went silent',
  silent.current === null && silent.taste === 0 && silent.harness === 0 && silent.reason === 'AI-conversation corrections unread: the session miner last processed 2026-10-23')
test('a source that never delivered says so', measure([marker('2026-11-02', 0)], { today, aiHistory: null }).reason === 'AI-conversation corrections unread: the session miner never delivered')
test('a source that reached the week measured lets the true 0 stand', measure([marker('2026-11-02', 0)], { today, aiHistory: '2026-11-03' }).current === 0)
const currentCloud = localMiner => measure([marker('2026-11-02', 0)], { today, aiHistory: '2026-11-11', localMiner })
const beat = { status: 'ok', last_run: '2026-11-11T00:00:00Z' }
test('a cloud checkpoint cannot hide a failed or missing local source',
  [null, { ...beat, status: 'blocked' }, { ...beat, status: 'degraded' }, { ...beat, last_run: 'unknown' },
    { ...beat, last_run: '2026-10-31T00:00:00Z' }, { ...beat, last_run: '2026-11-15T00:00:00Z' }]
    .every(clock => currentCloud(clock).current === null))
test('a fresh local clock and recent lessons preserve the measured zero', currentCloud(beat).current === 0)
test('both gaps are named together', measure([], { today, aiHistory: '2026-10-23' }).reason === 'taste ledger not yet read for this week; AI-conversation corrections unread: the session miner last processed 2026-10-23')
const gapLine = writeState(out, silent, { asOf: '2026-11-16', number })
const s5 = JSON.parse(/<!-- north-star-state (\{.*?\}) -->/.exec(gapLine)[1])
test('the coverage gap reaches NOW.md as not measured, U4, never 0',
  s5.current === null && s5.urgency === 4 && /session miner last processed 2026-10-23/.test(s5.urgency_reason) && gapLine.includes('**North Star number: not measured, U4.**') && gapLine.includes('0 from the taste ledger, 0 from the harness'))

let threw = false
try { writeState('# no state line', r, { asOf: today }) } catch { threw = true }
test('a NOW.md without the state line is an error, never a silent skip', threw)

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)

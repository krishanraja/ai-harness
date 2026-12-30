#!/usr/bin/env node
/**
 * Every rule names its check: the comparison between the canon's bold clauses
 * and contract/canon-checks.yaml can still fail. The canon text here is
 * invented; the live register is read once at the end, never written.
 */

import { clauseLabels, registerProblems, readRegister, staleReading, unchecked } from './canon-checks.mjs'

let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

const canon = [
  '## Invented canon', '', 'An opening paragraph with no bold heading.', '',
  '**Ferries.** Every ferry leaves on the hour. A late one says why.', '',
  '**Tickets.** A ticket names its day. **Dogs:** a dog travels on deck, and a crate is counted as luggage.', '',
  '{{who_krish}}', '',
].join('\n')
const who = '**The harbour master.** She decides which quay a ferry uses.\n'
const labels = clauseLabels(canon, who)
test('the bold headings are read in order, from both files, and the opening paragraph is not one',
  JSON.stringify(labels) === JSON.stringify(['Ferries', 'Tickets', 'Dogs', 'The harbour master']))

const row = (clause, check = 'none', kind = 'none') => ({ clause, check, kind, covers: 'Nothing checks this invented clause at all.' })
const sound = [row('Ferries', 'scripts/timetable.mjs', 'script'), row('Tickets'), row('Dogs', 'refuse_crate', 'tool refusal'), row('The harbour master')]
const has = (p) => p === 'scripts/timetable.mjs'
const wrong = (rows, pattern) => registerProblems(labels, rows, has).some((p) => pattern.test(p))

test('a row for every clause, each with a sound check or none, has nothing wrong', registerProblems(labels, sound, has).length === 0)
test('a clause with no row fails', wrong(sound.slice(0, 3), /"The harbour master" has no row/))
test('a row for a clause that is gone fails', wrong([...sound, row('Bicycles')], /"Bicycles", which is no longer a clause/))
test('two rows for one clause fail', wrong([...sound, row('Tickets')], /two rows for "Tickets"/))
test('a check file that is not there fails', wrong([row('Ferries', 'scripts/missing.mjs', 'script'), ...sound.slice(1)], /scripts\/missing\.mjs, which is not in this repository/))
test('none cannot hide behind a kind, and a check cannot be called none', wrong([row('Ferries', 'none', 'script'), ...sound.slice(1)], /none goes with none/) &&
  wrong([row('Ferries', 'scripts/timetable.mjs', 'none'), ...sound.slice(1)], /none goes with none/))
test('an empty check or an unknown kind fails', wrong([{ ...row('Ferries'), check: '' }, ...sound.slice(1)], /names no check/) && wrong([row('Ferries', 'x', 'promise'), ...sound.slice(1)], /kind "promise"/))
test('a tool refusal names a tool, not a sentence', wrong([...sound.slice(0, 2), row('Dogs', 'the crate tool refuses', 'tool refusal'), sound[3]], /not a tool's name/))
test('a row that does not say what its check covers fails', wrong([{ ...row('Ferries', 'scripts/timetable.mjs', 'script'), covers: 'Yes.' }, ...sound.slice(1)], /does not say what its check covers/))
test('a register with no list fails, never passes empty', registerProblems(labels, null).length === 1 && registerProblems(labels, [], has).length === labels.length)
test('the clauses with no check are the ones that say none', unchecked(sound).map((r) => r.clause).join() === 'Tickets,The harbour master')
test('a reading inside its limit says nothing, and one past it says how old it is',
  staleReading('2027-03-01', 90, '2027-05-30') === null && /on 2027-03-01, 91 days ago/.test(staleReading('2027-03-01', 90, '2027-05-31')))
test('a register with no reading date, or one that is no date, says so', [undefined, null, '', 'last spring', '2027-13-45'].every((d) => /does not say when/.test(staleReading(d, 90, '2027-05-31'))))

const live = readRegister()
test(`the live register has one sound row for each of the canon's ${live.labels.length} bold clauses, and a reading date`, live.labels.length >= 20 && live.problems.length === 0 && /^\d{4}-\d{2}-\d{2}$/.test(live.read_on))
if (live.problems.length) for (const p of live.problems) console.log(`      ${p}`)

console.log(`\n${passed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)

#!/usr/bin/env node
/**
 * The weekly count of unrecorded corrections keeps its terms: only work
 * sessions, none of his exact words, nothing written inside a repository, and
 * a zero that cannot be mistaken for nothing having been read. No network and
 * no model. Every session and lesson is invented, except in the one test that
 * reads pairs already in the public ledger.
 */

import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { documents, loadDocuments } from './lib/recall.mjs'
import { CLOSE, SAME, closestRecord, count, inputProblems, insideRepository, loadRegistry, plan, registryIndex, renderCount, renderPlan, whyDropped } from './lib/session-sample.mjs'
import { parseArgs } from './session-sample.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}
const refuses = (f) => { try { f(); return false } catch { return true } }

// which sessions may be read
const registry = registryIndex({ owner: 'krishanraja', registry: [
  { name: 'shop', scope: 'in', aliases: ['old-shop'] }, { name: 'diary', scope: 'personal' }, { name: 'attic', scope: 'excluded' },
  { name: 'cellar', scope: 'dormant' }, { name: 'shed', scope: 'unplaced' }, { name: 'music-watcher', scope: 'in' },
] })
const session = (o) => ({ id: 's1', title: 'A title', client: 'web', repositories: ['krishanraja/shop'], ...o })
const why = (...repositories) => whyDropped(session({ repositories }), registry)
test('a session on a work repository is kept, by any name the repository goes by', why('krishanraja/shop') === null && why('krishanraja/Old-Shop') === null && why('https://github.com/krishanraja/shop.git') === null)
test('a session with no repository is dropped', why() === 'none')
test('a personal repository, and the personal project the registry lists as in scope, are dropped', why('krishanraja/diary') === 'personal' && why('krishanraja/music-watcher') === 'personal')
test('an excluded, dormant or unplaced repository is dropped', ['attic', 'cellar', 'shed'].every((r) => why(`krishanraja/${r}`) === 'outside'))
test('an unknown name, another owner and a name with no owner are dropped', why('krishanraja/newthing') === 'unknown' && why('somebody/shop') === 'unknown' && why('shop') === 'unknown')
test('one private repository beside a work one drops the session, in either order', why('krishanraja/shop', 'krishanraja/diary') === 'personal' && why('krishanraja/diary', 'krishanraja/shop') === 'personal' && why('krishanraja/shop', 'krishanraja/newthing') === 'unknown')
test('an empty registry stops the run', refuses(() => registryIndex({ owner: 'krishanraja', registry: [] })))
const real = loadRegistry(HARNESS)
const realWhy = (r) => whyDropped(session({ repositories: [`krishanraja/${r}`] }), real)
test('the real registry keeps this repository and drops the personal and excluded ones', realWhy('ai-harness') === null && realWhy('personal-hunter') === 'personal' && realWhy('music-watcher') === 'personal' && realWhy('conclusiv') === 'outside')

// what the input may hold
const lesson = 'Check the invoice total against the source before calling it right.'
const at = '2026-12-10T09:30:00Z'
const file = (...sessions) => ({ schema_version: 1, sessions })
const read = (...corrections) => session({ corrections })
test('a well-formed file passes, and so does a session that was read and held nothing', inputProblems(file(read({ at, lesson }))).length === 0 && inputProblems(file(read())).length === 0)
const planted = 'PLANTED no that is wrong do it again'
for (const [where, input] of [
  ['a correction', file(read({ at, lesson, exact_words: planted }))], ['a session', file(session({ transcript: planted }))],
  ['the file', { ...file(), notes: planted }], ['a correction, under a name nobody listed', file(read({ at, lesson, zz: planted }))],
]) {
  const p = inputProblems(input)
  test(`a field for his exact words on ${where} is refused, and its content is not repeated`, p.length === 1 && /no place for his exact words/.test(p[0]) && !p[0].includes('PLANTED'))
}
test('a lesson that quotes him is refused', inputProblems(file(read({ at, lesson: 'Krish said "do the whole thing again" about the invoice.' }))).some((p) => /quotes him/.test(p)))
test('a lesson with a name or an address in it is refused', ['The note to Someone Invented was wrong and must be redone.', 'Send the note to a@example.invalid.com and nobody else.'].every((l) => inputProblems(file(read({ at, lesson: l }))).some((p) => /person's name/.test(p))))
test('a bad time, a bad length, a repeated id and a missing list are each refused', [
  file(read({ at: '10 December', lesson })), file(read({ at, lesson: 'Short.' })), file(read({ at, lesson: 'x'.repeat(601) })), file(session(), session()),
  file(session({ repositories: undefined })), file(session({ client: '' })), file(session({ corrections: 'none' })), { sessions: [] }, null, [],
].every((i) => inputProblems(i).length > 0))
test('corrections are refused while the job is still asking what it may read', inputProblems(file(read()), { reading: false }).some((p) => /before reading any/.test(p)) && inputProblems(file(session()), { reading: false }).length === 0)

// the plan
const many = file(...Array.from({ length: 30 }, (_, i) => session({ id: `w${i}` })), session({ id: 'private', repositories: ['krishanraja/diary'], title: 'PRIVATE TITLE' }), session({ id: 'chat', repositories: [] }))
const p = plan(many, registry, 5)
test('the plan names only sessions that may be read, up to the size asked for', p.offered === 32 && p.allowed === 30 && p.read.length === 5 && p.read.every((id) => /^w\d+$/.test(id)))
test('the sample does not depend on the order of the list, and is not its first rows', plan(file(...[...many.sessions].reverse()), registry, 5).read.join() === p.read.join() && p.read.join() !== 'w0,w1,w2,w3,w4')
test('the plan says how many must not be opened and why, and never names them', /1 session must not be opened: a personal project/.test(renderPlan(p)) && /1 session must not be opened: no repository/.test(renderPlan(p)) && !/PRIVATE TITLE|private\b/.test(renderPlan(p)))
test('with nothing allowed the plan says to read nothing', /Read nothing/.test(renderPlan(plan(file(session({ repositories: [] })), registry, 5))))

// the match
const row = (o) => ({ id: 'x', seen_at: '2026-12-10', dated: '2026-12-10', repo: null, author: null, url: null, evidence: 'e', class: 'correction', ...o })
const filler = Array.from({ length: 12 }, (_, i) => row({ id: `f${i}`, quote: `[codex] The page number ${i} needs a wider margin and a calmer colour.` }))
const ledger = (o) => documents([...filler, row({ id: 'inv', quote: '[codex] The invoice total was wrong. Check a total against its source before calling it right.', ...o })])
const matches = (o) => { const c = closestRecord({ at, lesson }, ledger(o)); return c?.id === 'inv' && c.share >= SAME }
test('a record of the same lesson in other words, the same day, is found', matches({}))
test('a day either side still counts, and two days does not', matches({ dated: '2026-12-09' }) && matches({ dated: '2026-12-11' }) && !matches({ dated: '2026-12-08' }) && !matches({ dated: '2026-12-12' }))
test('a record about something else the same day is not a match', !((closestRecord({ at, lesson: 'Never open a new session when one is already doing the job.' }, ledger({}))?.share || 0) >= SAME))
const docs = loadDocuments(HARNESS)
const PAIRS = [['a5f8775aaf899fcd', '2f817b4f244e313f'], ['d3ebb5bcb07422a6', '44302d950a725a6a'], ['e2a8b2ade4347aaf', 'c91918fee32a1efe']]
test('in the real ledger, three lessons that two tools recorded separately each find the other', PAIRS.every(([a, b]) => {
  const q = docs.find((d) => d.id === a)
  const c = closestRecord({ at: `${q.dated}T12:00:00Z`, lesson: q.text }, docs.filter((d) => d.id !== a))
  return c.id === b && c.share >= SAME
}))

// the report
const input = file(
  session({ id: 'a', client: 'android', corrections: [{ at, lesson }, { at, lesson: 'Never open a new session when one is already doing the job.' }] }),
  session({ id: 'b', client: 'web', corrections: [] }), session({ id: 'c', client: 'web' }),
  session({ id: 'd', client: 'web', repositories: ['krishanraja/diary'], title: 'PRIVATE TITLE', corrections: [{ at, lesson: 'A private lesson that must not be shown.' }] }),
  session({ id: 'e', client: 'desktop', repositories: [] }),
)
const r = count(input, registry, ledger({}))
const text = renderCount(r)
test('the report always says how many were offered, examined, dropped and why', /Sessions offered: 5\. Sessions examined: 2\. Sessions dropped: 2\. Sessions allowed and not read: 1\./.test(text) && /1 dropped: a personal project/.test(text) && /1 dropped: no repository/.test(text))
test('each client is told how many corrections were found and how many no record holds', /android: 2 corrections found in 1 session\. No record holds 1 of them\./.test(text) && r.clients.android.unrecorded === 1)
test('a client that was read and held none says so, and one that was not read is absent', /web: 1 session was read and held no correction\./.test(text) && !/desktop/.test(text))
test('a missing lesson is listed with a key the intake accepts, and the recorded one is not', r.unrecorded.length === 1 && /^[A-Za-z0-9][A-Za-z0-9._:-]{15,95}$/.test(r.unrecorded[0].event_id) && text.includes('Never open a new session') && !text.includes(lesson))
test('the key stays the same on a second run', count(input, registry, ledger({})).unrecorded[0].event_id === r.unrecorded[0].event_id)
test('a dropped session that was read is reported as a breach and its content is left out', r.read_but_not_allowed === 1 && /read against the terms/.test(text) && !/private lesson|PRIVATE TITLE|diary/.test(text + JSON.stringify(r)))
const nothingRead = count(file(session(), session({ id: 'z', repositories: [] })), registry, ledger({}))
const nothingFound = count(file(read()), registry, ledger({}))
test('nothing read is told apart from nothing found', nothingRead.measured === false && /not a count of zero/.test(renderCount(nothingRead)) && nothingFound.measured === true && !/not a count of zero/.test(renderCount(nothingFound)))
test('an empty week still gives every number', /Sessions offered: 0\. Sessions examined: 0\. Sessions dropped: 0\./.test(renderCount(count(file(), registry, ledger({})))))
const half = { ...r, unrecorded: [{ ...r.unrecorded[0], closest: { id: 'inv', class: 'correction', dated: '2026-12-10', share: CLOSE } }] }
test('a lesson with a near record names it, so that a reader checks before sending', /closest record within a day is inv \(correction, 2026-12-10\)/.test(renderCount(half)))
test('the report says that it covers cloud sessions only', /cloud sessions only/.test(text) && r.covers === 'cloud sessions only')

// the command, and where it may write
const dir = mkdtempSync(join(tmpdir(), 'session-sample-'))
try {
  const sample = join(dir, 'sample.json')
  const put = (value) => writeFileSync(sample, JSON.stringify(value))
  const run = (...args) => spawnSync(process.execPath, [join(HARNESS, 'scripts/session-sample.mjs'), ...args], { cwd: HARNESS, encoding: 'utf8' })
  const work = session({ repositories: ['krishanraja/ai-harness'] })
  put(file(work, session({ id: 's2', repositories: ['krishanraja/personal-hunter'] })))
  const planned = run('--plan', sample)
  test('the command plans over the real registry', planned.status === 0 && /2 sessions offered\. 1 may be read\./.test(planned.stdout) && /\n {2}s1\n/.test(planned.stdout))
  put(file({ ...work, corrections: [{ at, lesson }] }))
  const out = join(dir, 'report.json')
  const reported = run('--report', sample, '--json', '--out', out)
  test('the command counts over the real ledger and writes outside the repository', reported.status === 0 && JSON.parse(reported.stdout).examined === 1 && readFileSync(out, 'utf8') === reported.stdout)
  const inside = join(HARNESS, 'session-sample-test-output.json')
  const refusedWrite = run('--report', sample, '--out', inside)
  test('it refuses to write inside this repository', refusedWrite.status === 2 && refusedWrite.stdout === '' && !existsSync(inside))
  symlinkSync(join(HARNESS, 'docs'), join(dir, 'link'))
  const throughLink = run('--report', sample, '--out', join(dir, 'link', 'x.json'))
  test('a link that leads into this repository is refused too', throughLink.status === 2 && !existsSync(join(HARNESS, 'docs/x.json')))
  symlinkSync(join(HARNESS, 'session-sample-test-dangling.json'), join(dir, 'dangling.json'))
  test('a link to a file in this repository that does not exist yet is refused', run('--report', sample, '--out', join(dir, 'dangling.json')).status === 2 && !existsSync(join(HARNESS, 'session-sample-test-dangling.json')))
  test('a sample file inside the repository is refused', run('--report', join(HARNESS, 'evals/recall-cases.jsonl')).status === 2)
  mkdirSync(join(dir, 'other/.git'), { recursive: true })
  test('any other checkout counts as a repository, and a plain temporary folder does not', insideRepository(join(dir, 'other/deep/new.json'), HARNESS) && !insideRepository(join(dir, 'new.json'), HARNESS))
  put(file({ ...work, corrections: [{ at, lesson, exact_words: planted }] }))
  const words = run('--report', sample)
  test('the command refuses a planted field of his exact words and repeats none of it', words.status === 2 && words.stdout === '' && !words.stderr.includes('PLANTED'))
  writeFileSync(sample, `{"schema_version":1, ${planted}`)
  const broken = run('--report', sample)
  test('a broken file is refused without quoting it', broken.status === 2 && !broken.stderr.includes('PLANTED'))
} finally { rmSync(dir, { recursive: true, force: true }) }
test('a mistyped or missing option is an error', [[], ['--plan'], ['--plan', 'a', '--report', 'b'], ['--plan', 'a', '--size', '0'], ['--repot', 'a']].every((a) => refuses(() => parseArgs(a))) && parseArgs(['--plan', 'a']).size === 20)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('SESSION SAMPLE OK')

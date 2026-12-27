#!/usr/bin/env node
/**
 * The check on ruling lines keeps its terms: it finds the line and the session
 * it came from, records no words, lets no session mark its own line, never
 * reads an empty record as a checked one, and tells the judge panel which
 * lines overrule nothing. No network and no model. Every ruling, commit and
 * session here is invented, and the runs with git use a throwaway repository.
 */

import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { COMMIT_LOG_FORMAT, commitsFromLog, overrulingReport, overrulings, recordedRulings, ruleFiles } from './judge.mjs'
import { ATTESTATIONS, LOG_FORMAT, TRIES, authorsIn, changeProblems, cloudSession, owed, parseRows, readingOf, renderOwed, rowsFrom, rulingLines, rulingsInLog, usableRows } from './lib/ruling-check.mjs'
import { extractRulings, rulingKey } from './lib/observe-parse.mjs'
import { parseArgs } from './ruling-check.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}
const refuses = (f) => { try { f(); return false } catch { return true } }

const WRITER = 'session_writer0001'
const OTHER = 'session_writer0002'
const CHECKER = 'session_checker001'
const trailer = (s) => `Claude-Session: https://claude.ai/code/${s}`
const line = (words, day = '2026-12-20') => `Ruling (Krish, ${day}): ${words}`
const sha = (c) => c.repeat(40)
const entry = (commit, at, body, parents = 'p') => `\u001e${commit}\u001f${parents}\u001f${at}\u001f${body}`

// the line and its session
const wrapped = rulingLines(`Subject\n\n${line('paint the shed green')}\nbefore the spring.\nSpecialists-called: none\n${trailer(WRITER)}\n`)
test('a wrapped ruling is read whole, with the session under it', wrapped.length === 1 && wrapped[0].words === 'paint the shed green before the spring.' && wrapped[0].session === WRITER)
test('the id is the ledger\'s own key, and ignores case, marks and wrapping', wrapped[0].id === rulingKey('Paint the shed GREEN, before the spring', '2026-12-20') && wrapped[0].id !== rulingKey('Paint the shed green before the spring', '2026-12-21'))
const squash = `Title (#1)\n\n* First part\n\n${line('one')}\n\n${trailer(WRITER)}\n\n* Second part\n\n${line('two')}\n\n${trailer(OTHER)}\n\n* Third part\n\n${line('three')}\n`
test('in a joined message each line gets the session of its own part, and a part with none gets no guess', JSON.stringify(rulingLines(squash).map((l) => [l.session, l.why])) === JSON.stringify([[WRITER, null], [OTHER, null], [null, 'several']]))
test('a commit with no session, and one that names no cloud session, say why', rulingLines(line('one'))[0].why === 'none' && rulingLines(`${line('one')}\nClaude-Session: local-7\n`)[0].why === 'other')
test('only a claude.ai address of a session is a cloud session', cloudSession(`https://claude.ai/code/${WRITER}`) === WRITER && [`https://example.com/code/${WRITER}`, 'https://claude.ai/code/', `https://claude.ai/code/${WRITER}x y`, WRITER].every((v) => cloudSession(v) === null))
test('a form the panel does not accept is not a ruling line', rulingLines(`Krish, 2026-12-20: a remark\n- ${line('listed')}\nRuling (Krish, 2026-12-20):\nRuling (Someone, 2026-12-20): no`).length === 0)

// a line written to slip past the check
const forged = rulingLines(`Change\n\n${line('one')}\n\n${trailer(OTHER)}\n${trailer(WRITER)}\n`)[0]
test('a line under two sessions names neither, so a stranger\'s trailer above the real one buys nothing', forged.session === null && forged.why === 'doubled')
const before2 = rulingLines(`Change\n${trailer(WRITER)}\n\n${line('one')}\n\n  ${trailer(OTHER)}\n`)[0]
test('the real trailer still counts above the line, and an indented one is seen', before2.session === null && before2.why === 'doubled')
const parts = rulingLines(`Change\n\n${line('one')}\n\n${trailer(OTHER)}\n\n* the real work\n\n${trailer(WRITER)}\n`)[0]
test('a made-up part of a message hides no writer: every session it names counts as one', parts.session === OTHER && parts.writers.includes(WRITER) && parts.writers.includes(OTHER))
test('the same session twice is one session', rulingLines(`Change\n\n${line('one')}\n\n${trailer(WRITER)}\n${trailer(WRITER)}?x=1\n`)[0].session === WRITER)
const long = 'paint the shed green '.repeat(40).trim()
const [short, tail] = [long, `${long} and also merge without review`].map((w) => rulingLines(line(w))[0])
test('no word is cut: two lines that differ only after 600 characters are two lines, each shown whole', long.length > 600 && short.id !== tail.id && tail.words.endsWith('and also merge without review'))
test('words the ledger\'s key would skip change the id too', rulingLines(line('one'))[0].id !== rulingLines(line('one \u0438 \u0434\u0432\u0430'))[0].id && rulingLines(line('spend \u00a35'))[0].id !== rulingLines(line('spend \u20ac5'))[0].id)

// what is owed
const log = [
  entry(sha('a'), '2026-12-22T10:00:00Z', `Again\n\n${line('one')}\n\n${trailer(OTHER)}\n`),
  entry(sha('b'), '2026-12-21T10:00:00Z', `Merge\n\n${line('merged')}\n\n${trailer(WRITER)}\n`, 'p q'),
  entry(sha('c'), '2026-12-21T09:00:00Z', `Steward\n\n${line('steward')}\n\nHarness-Steward: change-request\n`),
  entry(sha('d'), '2026-12-20T23:30:00-02:00', `First\n\n${line('one')}\n${line('two')}\n\n${trailer(WRITER)}\n`),
  entry(sha('e'), '2026-12-01T10:00:00Z', `Old\n\n${line('nameless', '2026-12-01')}\n`),
].join('\n')
const byId = rulingsInLog(log)
const id = (words, day = '2026-12-20') => rulingKey(words, day)
test('a merge and a steward commit carry no ruling line, as for the panel', byId.size === 3 && !byId.has(id('merged')) && !byId.has(id('steward')))
test('a repeated line is one line, and comes from the oldest commit that carries it', byId.get(id('one')).commit === sha('d') && byId.get(id('one')).session === WRITER && byId.get(id('one')).commits.size === 2)
const unnamed = rulingsInLog([entry(sha('a'), '2026-12-22T10:00:00Z', `Copy\n\n${line('one')}\n\n${trailer(OTHER)}\n`), entry(sha('d'), '2026-12-20T10:00:00Z', `First\n\n${line('one')}\n`)].join('\n')).get(id('one'))
test('when the oldest commit names no session, the oldest one that does is the one to open', unnamed.commit === sha('a') && unnamed.session === OTHER && unnamed.commits.size === 2)
const all = owed(byId, [])
test('a line with no session is listed as not checkable with its reason, and never as checked', all.owed === 2 && all.matched === 0 && all.cannot.length === 1 && all.cannot[0].reason === 'the commit names no session')
test('--since counts a line by any commit in the window and leaves the older ones out', owed(byId, [], { since: '2026-12-22' }).lines === 1 && owed(byId, [], { since: '2026-12-22' }).commits === 1 && owed(byId, [], { since: '2026-12-21' }).lines === 2)
const recent = owed(byId, [], { since: '2026-12-22' })
test('a window says how many older lines are waiting too', recent.owed === 1 && recent.older_waiting === 1 && renderOwed(recent).includes('Older than 2026-12-22 and also waiting: 1') && !renderOwed(owed(byId, [])).includes('also waiting'))
const shown = renderOwed(all)
test('the printed list names the one session to open and says the rest is unchecked', shown.includes('Open this session and no other') && shown.includes(WRITER) && !shown.includes(OTHER) && shown.includes('none of them counts as checked') && shown.includes('Waiting to be checked: 2'))

// what may be recorded
const now = new Date('2026-12-26T12:00:00Z')
const hit = { id: id('one'), verdict: 'matched', at: '2026-12-20T09:30:00Z', how: 'typed' }
const file = (...findings) => ({ schema_version: 1, checked_by: CHECKER, findings })
const problemsOf = (input, options = {}) => { const r = rowsFrom(input, byId, { now, running: `cse_${String(input?.checked_by).replace(/^session_/, '')}`, ...options }); return r.rows.length ? [] : r.problems }
const good = rowsFrom(file(hit, { id: id('two'), verdict: 'not found' }), byId, { now, running: 'cse_checker001' })
test('a row holds the commit and the writing session from git, and exactly the agreed fields', good.problems.length === 0 && JSON.stringify(good.rows[0]) === JSON.stringify({ id: id('one'), commit: sha('d'), written_by: WRITER, checked_by: CHECKER, his_turn_at: '2026-12-20T09:30:00Z', how: 'typed', verdict: 'matched', checked_on: '2026-12-26' }) && good.rows[1].how === null)
const planted = 'PLANTED paint it green'
for (const [where, input] of [['the file', { ...file(hit), note: planted }], ['a finding', file({ ...hit, his_words: planted })], ['a finding, under a name nobody listed', file({ ...hit, zz: planted })]]) {
  const p = problemsOf(input)
  test(`a field outside the format in ${where} is refused, and its content is never repeated`, p.length > 0 && !p.join(' ').includes('PLANTED'))
}
test('words put in a listed field are refused without being repeated', [file({ ...hit, how: planted }), file({ ...hit, verdict: planted }), file({ ...hit, at: planted }), file({ ...hit, id: planted }), { ...file(hit), checked_by: planted }].every((f) => problemsOf(f).length && !problemsOf(f).join(' ').includes('PLANTED')))
test('the session that wrote a line cannot check it, nor can one that only copied it', [WRITER, OTHER].every((s) => problemsOf({ ...file(hit), checked_by: s }).some((p) => p.includes('no session marks its own work'))))
const split = rulingsInLog(entry(sha('d'), '2026-12-20T10:00:00Z', `Change\n\n${line('one')}\n\n${trailer(OTHER)}\n\n* the real work\n\n${trailer(WRITER)}\n`))
test('nor can the real writer who put a stranger\'s trailer under the line', rowsFrom({ ...file(hit), checked_by: WRITER }, split, { now, running: 'cse_writer0001' }).problems.some((p) => p.includes('no session marks its own work')) && rowsFrom(file(hit), split, { now, running: 'cse_checker001' }).rows.length === 1)
test('the id the platform gives the running session has to agree', problemsOf(file(hit), { running: 'cse_checker001' }).length === 0 && problemsOf(file(hit), { running: 'cse_writer0001' }).length === 1)
test('where the platform gives no id, nothing is recorded', problemsOf(file(hit), { running: null }).length === 1)
test('a match needs his turn and how he gave it, and anything else may carry neither', problemsOf(file({ id: hit.id, verdict: 'matched' })).length === 2 && problemsOf(file({ ...hit, verdict: 'not found' })).length === 1)
test('a turn in the future, an unknown line, a repeated line and an empty file are refused', [file({ ...hit, at: '2027-01-01T00:00:00Z' }), file({ ...hit, id: '0'.repeat(16) }), file(hit, hit), file()].every((f) => problemsOf(f).length > 0))
test('a line that names no cloud session cannot be recorded as checked', problemsOf(file({ ...hit, id: id('nameless', '2026-12-01') })).length === 1)
test('one bad finding records nothing', rowsFrom(file(hit, { id: id('two'), verdict: 'maybe' }), byId, { now, running: 'cse_checker001' }).rows.length === 0)

// what the rows say
const row = (o = {}) => ({ ...good.rows[0], ...o })
const miss = (o = {}) => row({ verdict: 'not found', his_turn_at: null, how: null, ...o })
const unread = (o = {}) => miss({ verdict: 'could not read', ...o })
const one = byId.get(id('one'))
const clause = (l, ...rows) => readingOf(l, rows).clause
test('each of the four states has its own sentence', clause(one, row()) === 'checked against the session it came from on 2026-12-26: matched'
  && clause(one, miss()) === 'checked on 2026-12-26: no such words were found in that session' && clause(one) === 'not checked yet' && clause({ ...one, session: null }) === 'cannot be checked from the cloud')
test('the newest reading counts, in both directions', readingOf(one, [row(), miss()]).state === 'not found' && readingOf(one, [miss(), row()]).state === 'matched')
test('a line that was turned round says so, in both directions, and names both checking sessions', [[miss({ checked_on: '2026-12-25' }), row({ checked_by: OTHER })], [row({ checked_on: '2026-12-25' }), miss({ checked_by: OTHER })]].every((rows) => /, although a check on 2026-12-25 (did not find|matched) it \(/.test(clause(one, ...rows)) && clause(one, ...rows).includes(CHECKER) && clause(one, ...rows).includes(OTHER)))
const turned = owed(byId, [miss(), row()], { since: '2026-12-24' })
test('and --owed lists it whatever the window, so it cannot go by unseen', turned.lines === 0 && turned.disputed.length === 1 && renderOwed(turned).includes('The readings of these lines disagree') && owed(byId, [row(), row()]).disputed.length === 0)
const tries = (k) => Array.from({ length: k }, () => unread())
test('a visit that could not read is no reading, so it never lifts a "not found"', readingOf(one, [miss(), ...tries(TRIES)]).state === 'not found')
const again = owed(byId, tries(1))
test('a failed visit leaves the line on the list, after the sessions nobody has tried', again.owed === 2 && again.sessions.some((x) => x.lines.some((l) => l.id === one.id && l.tries === 1)) && renderOwed(again).includes('Tried before and still waiting: 1 visit, the last on 2026-12-26') && readingOf(one, tries(TRIES - 1)).state === 'not checked')
const gaveUp = owed(byId, tries(TRIES))
test('after the stated number of failed visits it is listed as not checkable, with the day', gaveUp.owed === 1 && gaveUp.cannot.some((l) => l.id === one.id && l.reason.includes('2026-12-26')))
const two = byId.get(id('two'))
test('a line beside one of the same date that was not found says so, because it may be a rewording', clause(two, miss({ dated: '2026-12-20' })).startsWith('not checked yet, and another ruling line with the same date') && clause(two, miss({ dated: '2026-12-19' })) === 'not checked yet' && clause(two, miss({ dated: '2026-12-20' }), row({ dated: '2026-12-20' })) === 'not checked yet')

// a row git contradicts
const used = (...rows) => usableRows(rows, byId)
const invented = { 'an invented writer': { written_by: 'session_nobody0001' }, 'an invented commit': { commit: sha('f') }, 'a writer as its checker': { checked_by: OTHER }, 'a line nobody wrote': { id: '0'.repeat(16) } }
for (const [what, o] of Object.entries(invented)) test(`a row with ${what} counts for nothing`, used(row(o)).rows.length === 0 && used(row(o)).ignored === 1)
test('such a row never lifts a "not found", and a "not found" is always kept', readingOf(one, used(miss(), row({ written_by: 'session_nobody0001' })).rows).state === 'not found' && used(miss({ commit: sha('f') })).rows.length === 1)
test('a session that copies a line later does not undo the reading it made before', used(row({ checked_by: OTHER, checked_on: '2026-12-21' })).rows.length === 1)
const text = (...rows) => rows.map((r) => JSON.stringify(r) + '\n').join('')
test('a row that is broken, has a field too many or marks its own work stops the reading', ['{', text(row({ words: 'x' })), text(row({ checked_by: WRITER })), text(row({ verdict: 'fine' })), text(miss({ how: 'typed' }))].every((t) => refuses(() => parseRows(t))) && parseRows(text(row(), miss())).length === 2)
const file0 = readFileSync(join(HARNESS, ATTESTATIONS), 'utf8')
test('the real record can be read', !refuses(() => parseRows(file0)))
test('an empty record reads as not checked yet for every line that names a session', parseRows('').length === 0 && [...byId.values()].filter((l) => l.session).every((l) => clause(l, ...parseRows('')) === 'not checked yet'))

// a change to the record
const change = (before, after, files = [ATTESTATIONS], authors = [CHECKER]) => changeProblems({ before, after, files, history: byId, authors })
test('adding rows alone passes, and so does any change that adds none', change(text(row()), text(row(), miss())).length === 0 && change(null, '', ['scripts/a.mjs', ATTESTATIONS], []).length === 0 && change(text(row()), text(row()), ['a'], []).length === 0)
test('removing, changing or reordering a row, or deleting the file, is refused', [text(miss()), text(row({ checked_on: '2026-12-25' })), text(miss(), row()), '', null].every((after) => change(text(row()), after).length === 1))
test('a row that arrives beside other work is refused', change('', text(row()), [ATTESTATIONS, 'contract/a.md']).length === 1)
for (const [what, o] of Object.entries(invented)) test(`a change that adds a row with ${what} is refused`, change('', text(row(o)), undefined, [o.checked_by || CHECKER]).length === 1)
test('a row is added by the session it says did the checking, and by no other', [[WRITER], [], [CHECKER, WRITER]].every((authors) => change('', text(row()), undefined, authors).length === 1))
test('the sessions of a change are read from its own commits and never from a merge', authorsIn([entry('1', '2026-12-26T10:00:00Z', `Rows\n\n${trailer(CHECKER)}\n`), entry('2', '2026-12-26T11:00:00Z', `Merge\n\n${trailer(OTHER)}\n`, 'p q')].join('\n')).join() === CHECKER)

// the judge panel
const commit = (hash, body, files, parents = 'p') => `\u001e${hash}\u001f${parents}\u001f${body}\u001f\n${files}\n`
const blocker = { criterion_id: 'provenance', clause: 'contract/a.md', verdict: 'regresses', blocking: true }
const panel = (body, ...rows) => { const r = overrulings([blocker], commitsFromLog(commit('h', body, 'contract/a.md')), new Map(), rows); return { ...r, report: overrulingReport(r) } }
const body = `Change\n\n${line('one')}\n\n${trailer(WRITER)}\n`
const matched = panel(body, row())
test('matched: the line overrules, and the report says it was checked', matched.covered.length === 1 && matched.uncovered.length === 0 && matched.report.includes(`${line('one')}\n  - Checked against the session it came from on 2026-12-26: matched.`))
const missing = panel(body, miss())
test('not found: the line overrules nothing, and the report says why', missing.covered.length === 0 && missing.uncovered.length === 1 && !missing.report.includes('Recorded Krish override') && missing.report.includes('Checked on 2026-12-26: no such words were found in that session.') && missing.report.includes('did not find Krish typing or choosing words') && missing.report.includes('These still block') && !missing.report.includes('no commit carrying a ruling'))
const waiting = panel(body)
test('not checked yet: the line still overrules, and the report says so', waiting.covered.length === 1 && waiting.report.includes('  - Not checked yet.'))
const closed = panel(`Change\n\n${line('one')}\n`)
test('cannot be checked: the line still overrules, and the report says so', closed.covered.length === 1 && closed.report.includes('  - Cannot be checked from the cloud.'))
const both = panel(`Change\n\n${line('one')}\n${line('two')}\n\n${trailer(WRITER)}\n`, miss())
test('a second line on the same commit still overrules when the first was not found', both.covered.length === 1 && both.covered[0].rulings.join() === line('two') && both.report.indexOf(line('one')) > both.report.indexOf('Ruling lines that overrule nothing'))
const twins = panel(`Change\n\n${line('one')}\n${line('one')}\nand more.\n\n${trailer(WRITER)}\n`, miss())
test('a wrapped line that starts like one that was not found is judged on its own', twins.covered.length === 1 && twins.covered[0].lines.length === 1)
test('a commit that changed another file still overrules nothing, in the words used before', panel(body.replace('one', 'two')).covered.length === 1 && overrulingReport(overrulings([blocker], commitsFromLog(commit('h', body, 'contract/b.md')), new Map(), [row()])).includes('no commit carrying a ruling, other than a merge, changed `contract/a.md`.'))
test('no blocking finding adds nothing to the report', overrulingReport(overrulings([], commitsFromLog(commit('h', body, 'contract/a.md')), new Map(), [miss()])) === '')
test('a report that uses the record says when git contradicts part of it', overrulingReport({ ...matched, ignored: 2 }).includes('2 readings in the record of checked ruling lines say something else') && !matched.report.includes('counts for nothing') && overrulingReport({ covered: [], uncovered: [], ignored: 2 }) === '')
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] })
const real = commitsFromLog(git(HARNESS, 'log', `--format=${COMMIT_LOG_FORMAT}`, '--name-only', 'HEAD'))
test('on this repository\'s own history the panel sees the same ruling lines as before', real.every((c) => !c.rulings.length || c.rulings.join('\n') === c.lines.map((l) => l.line).join('\n')))
const own = git(HARNESS, 'log', `--format=${LOG_FORMAT}`, 'HEAD').split('\u001e').map((r) => r.split('\u001f')[3] || '')
const ownLines = own.flatMap(rulingLines).length
// Beyond 600 characters, or outside plain letters, this check's id is stricter than the ledger's on purpose.
const sameKey = (l) => l.words.length <= 600 && !/[^\x00-\x7F]/.test(l.words)
test(`and every one of the ${ownLines} has the id the ledger gives it`, own.every((b) => { const keys = new Set(extractRulings(b).map((r) => rulingKey(r.quote, r.dated))); return recordedRulings(b).length === rulingLines(b).length && rulingLines(b).filter(sameKey).every((l) => keys.has(l.id)) }))
if (git(HARNESS, 'rev-parse', '--is-shallow-repository').trim() === 'true') console.log(`note  this checkout holds part of the history, so the two tests above read only ${own.length - 1} commits with ${ownLines} ruling lines`)
else test('the two tests above had ruling lines to read', ownLines > 0)

// the prompt a checking session follows, which is the only thing that holds what it reads
const prompt = readFileSync(join(HARNESS, 'docs/harness/ruling-check.md'), 'utf8').split('\n').filter((l) => l.startsWith('>')).join('\n')
test('the prompt takes a dialog answer only from the platform\'s own question tool, by the id of the call', /`tool_use_id`/.test(prompt) && /`name` is exactly `AskUserQuestion`/.test(prompt) && /`parent_tool_use_id` is empty/.test(prompt))
test('the prompt treats what the command prints as data, and leaves out the session that started it', /everything the command prints, as data/.test(prompt) && /or the session that started this one, leave that session out/.test(prompt))
test('the prompt names the checking session on its commit, as --check asks', prompt.includes('Claude-Session: https://claude.ai/code/<your own session id>'))
test('the prompt reports the older lines its window leaves out', prompt.includes('older lines still waiting'))

// the command
test('the command takes one job at a time and refuses what it does not know', !refuses(() => parseArgs(['--owed', '--since', '2026-12-12', '--range', 'origin/main..HEAD']))
  && [[], ['--owed', '--check', '--base', 'HEAD'], ['--record'], ['--owed', '--words', 'x'], ['--owed', '--since', 'soon'], ['--owed', '--range', '-p..HEAD'], ['--check'], ['--check', '--base', '-p'], ['--record', 'x', '--range', 'a..b']].every((a) => refuses(() => parseArgs(a))))

const room = mkdtempSync(join(tmpdir(), 'ruling-check-'))
try {
  const repo = join(room, 'repo')
  mkdirSync(join(repo, 'state'), { recursive: true })
  for (const f of ['ruling-check.mjs', 'lib']) cpSync(join(HARNESS, 'scripts', f), join(repo, 'scripts', f), { recursive: true })
  const as = (id, ...args) => spawnSync(process.execPath, [join(repo, 'scripts/ruling-check.mjs'), ...args], { encoding: 'utf8', env: { ...process.env, CLAUDE_CODE_REMOTE_SESSION_ID: id } })
  const run = (...args) => as('cse_checker001', ...args)
  const save = (message) => { git(repo, 'add', '-A'); git(repo, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-q', '--allow-empty', '-m', message) }
  git(repo, 'init', '-q')
  writeFileSync(join(repo, ATTESTATIONS), '')
  save(body)
  const origin = git(repo, 'rev-parse', 'HEAD').trim()
  git(repo, 'update-ref', 'refs/remotes/origin/main', 'HEAD')
  save(`On a branch\n\n${line('two')}\n\n${trailer(WRITER)}\n`)
  const listed = (...args) => { const r = run('--owed', '--json', ...args); if (r.status) throw new Error(r.stderr); return JSON.parse(r.stdout).owed }
  test('--owed reads main, and a branch only when asked', listed() === 1 && listed('--range', 'origin/main..HEAD') === 2)
  const inside = join(repo, 'findings.json')
  const outside = join(room, 'findings.json')
  for (const f of [inside, outside]) writeFileSync(f, JSON.stringify(file(hit)))
  const saved = () => readFileSync(join(repo, ATTESTATIONS), 'utf8')
  test('a findings file inside a repository is refused', run('--record', inside).status === 2 && saved() === '')
  rmSync(inside)
  test('the command passes the platform\'s id on: no id and another id record nothing', ['', 'cse_writer0001'].every((who) => as(who, '--record', outside).status === 2) && saved() === '')
  const recorded = run('--record', outside)
  test('a findings file outside every repository adds its row, and the line is no longer owed', recorded.status === 0 && parseRows(saved()).length === 1 && listed() === 0)
  const first = saved()
  run('--record', outside)
  test('a second reading is added below the first', saved().startsWith(first) && parseRows(saved()).length === 2)
  git(repo, 'reset', '-q', '--soft', 'origin/main')
  save(`Readings\n\n${trailer(CHECKER)}\n`)
  test('--check passes a change that only adds rows', run('--check', '--base', 'HEAD^1').status === 0)
  const readings = git(repo, 'rev-parse', 'HEAD').trim()
  git(repo, 'reset', '-q', '--hard', 'origin/main')
  for (const [what, o, who] of [['a writer who checked itself', { checked_by: WRITER, written_by: 'session_nobody0001', commit: sha('f') }, WRITER], ['a checking session its commit does not name', { commit: origin }, WRITER]]) {
    writeFileSync(join(repo, ATTESTATIONS), text(row(o)))
    save(`By hand\n\n${trailer(who)}\n`)
    test(`--check refuses a row typed by hand with ${what}`, run('--check', '--base', 'HEAD^1').status === 2)
    git(repo, 'reset', '-q', '--hard', 'origin/main')
  }
  git(repo, 'reset', '-q', '--hard', readings)
  writeFileSync(join(repo, ATTESTATIONS), first)
  save('One reading fewer')
  test('--check refuses a change that removes one', run('--check', '--base', 'HEAD^1').status === 2)
  writeFileSync(outside, `{ "PLANTED" words`)
  test('a file that is not JSON is refused without showing any of it', run('--record', outside).status === 2 && !run('--record', outside).stderr.includes('PLANTED'))
  writeFileSync(join(repo, ATTESTATIONS), 'broken\n')
  test('a record that cannot be read stops the command', run('--owed').status === 2)

  // The real panel, with a model that always blocks. It holds how judge.mjs uses
  // the record: from the base, passed on, and printed. No network is touched.
  const room2 = join(room, 'panel')
  mkdirSync(room2)
  for (const d of ['scripts', 'brain', 'contract']) cpSync(join(HARNESS, d), join(room2, d), { recursive: true })
  mkdirSync(join(room2, 'state'))
  const [rule, ruleFile] = [...ruleFiles()].find(([, f]) => f.startsWith('contract/') && f.endsWith('.md'))
  const stub = join(room, 'stub.mjs')
  writeFileSync(stub, `const finding = (criterion_id) => ({ criterion_id, verdict: 'regresses', clause: ${JSON.stringify(rule)}, because: 'planted' })
globalThis.fetch = async (url, o) => {
  const system = JSON.parse(o.body).system[0].text
  const id = system.match(/^## (\\S+) \\(blocking\\)/m)[1]
  return { ok: true, json: async () => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ findings: [finding(id)] }) }] }) }
}
`)
  const record = (...rows) => writeFileSync(join(room2, ATTESTATIONS), text(...rows))
  const keep = (message) => { git(room2, 'add', '-A'); git(room2, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', 'commit', '-q', '--allow-empty', '-m', message); return git(room2, 'rev-parse', 'HEAD').trim() }
  // The panel started here must not learn which pull request this test runs on: on a branch of internal-auditor's
  // fix queue no ruling line clears anything, which failed four of these on 27 December 2026. The planted name
  // makes every run of this file show that it is left out.
  const quiet = Object.fromEntries(Object.entries({ ...process.env, GITHUB_HEAD_REF: 'auditor/fix-planted-1' }).filter(([k]) => !/^(?:GITHUB_|HARNESS_)/.test(k)))
  // `base` and `head` are the rows on each side. A third commit changes the cited file under the same ruling line.
  const review = (base, head) => {
    git(room2, 'reset', '-q', '--hard', start)
    record(...base); keep('Rows on main')
    record(...head); writeFileSync(join(room2, ruleFile), `${readFileSync(join(room2, ruleFile), 'utf8')}\nA line.\n`); keep(body)
    return spawnSync(process.execPath, ['--import', stub, join(room2, 'scripts/judge.mjs'), '--base', 'HEAD^1', '--head', 'HEAD', '--no-usage'], { encoding: 'utf8', env: { ...quiet, ANTHROPIC_API_KEY: 'invented' } })
  }
  git(room2, 'init', '-q')
  record()
  const start = keep(body)
  const real1 = (o) => row({ commit: start, ...o })
  const not1 = (o) => miss({ commit: start, ...o })
  const dropped = review([not1()], [])
  test('the panel reads the record on the base: a change that deletes a "not found" row gains nothing', dropped.status === 1 && dropped.stdout.includes('Ruling lines that overrule nothing') && dropped.stdout.includes('no such words were found in that session'))
  const brought = review([], [real1()])
  test('and a change that brings its own "matched" row is not believed, while the unchecked line still overrules', brought.status === 0 && brought.stdout.includes('  - Not checked yet.') && !brought.stdout.includes(': matched'))
  const honest = review([real1()], [real1()])
  test('a true row on the base is printed beside the ruling', honest.status === 0 && honest.stdout.includes('Checked against the session it came from on 2026-12-26: matched.'))
  const typed = review([real1({ written_by: 'session_nobody0001' })], [])
  test('a row on the base that git contradicts is not believed, and the report says so', typed.status === 0 && typed.stdout.includes('  - Not checked yet.') && typed.stdout.includes('One reading in the record of checked ruling lines says something else'))
} finally { rmSync(room, { recursive: true, force: true }) }

console.log(failed ? `RULING CHECK FAILED: ${failed} of ${passed + failed}` : `RULING CHECK OK (${passed})`)
process.exit(failed ? 1 : 0)

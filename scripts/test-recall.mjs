#!/usr/bin/env node
/**
 * The search over what Krish has already ruled: it reads the right records,
 * ranks them, labels where the words came from, and keeps finding what it
 * found when it was first measured. No network and no model.
 */

import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HIS_WORDS, NOTE, SUMMARY, buildIndex, byOverlap, bySearch, chance, documents, loadDocuments, provenance, repoNamed, scoreCases, scoreQuestions, search, splitToolTag, stem, terms } from './lib/recall.mjs'
import { parseArgs, renderText } from './recall.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}
const refuses = (f) => { try { f(); return false } catch { return true } }

// where the words came from
const his = [
  '"keep the plain card on every cut"', '"Done."', '"make the page wider." The page is now wider.', '\u201cmove it to the following week\u201d',
  'the page is wider (his words: "wide")', 'the board shows one card (he said "one at a time, please")', 'Krish: "yes to both"', 'Krish said that "blue is out"',
  'the page loads wide ("make the page wider please").', `"${'a long sentence that was cut '.repeat(21).slice(0, 599)}`,
]
const theirs = [
  'the page is wider on every screen.', '"Recipe library" is the name of the new row.', '"Our story so far." stays; the ask to rename it is answered with a new row.', '"Tell us your story." is the new heading on the form.', '"Send me the file" is retired everywhere.',
  'an email that opens on the reader ("I saw your post", "Congratulations on it") fails.', 'Krish rejected the "Save on everything today" banner.',
  'he chose "Yes, build all of it (Recommended)"', '"Yes, build all of it", chosen from the session\'s options', '"Yes, build all of it (Recommended)"', 'the row reads "nothing waits on you today".',
]
test('a passage that is his earns the label that says so', his.every((t) => provenance(t) === HIS_WORDS))
test('a name, a title, an example and an option a session wrote never do', theirs.every((t) => provenance(t) === SUMMARY))

// which records are searched
const row = (o) => ({ id: 'x', seen_at: '2026-12-01', dated: '2026-12-01', repo: 'one', author: null, url: null, evidence: 'e', ...o })
const rows = [
  row({ id: 'r1', class: 'ruling', author: 'Claude', url: 'https://example.invalid/1', quote: '"a weekly letter goes out on Saturday morning" Specialists-called: none' }),
  row({ id: 'r2', class: 'ruling', repo: 'two', quote: '"a weekly letter goes out on Saturday morning" Red-first: not needed, documentation only.' }),
  row({ id: 'c1', class: 'correction', repo: 'two', dated: '2026-12-03', quote: '[codex] The letter used invented numbers. Read the numbers from the source.' }),
  row({ id: 'p1', class: 'preference', dated: '2026-12-05', quote: '[claude-code] He prefers short letters with one idea.' }),
  row({ id: 't1', class: 'correction', evidence: 'inbox:taste-ledger:2026-11-30:one:letter.plain', quote: '[github-actions] Krish gave the same correction about the letter.' }),
  row({ id: 'w1', class: 'waiting', quote: 'the letter waits for a yes.' }), row({ id: 'a1', class: 'audit', quote: 'letter: due.' }), row({ id: 'n1', class: 'canary', quote: 'letter case failed.' }),
]
const decision = { id: 'd1', at: '2026-12-02', event: 'decided', question: 'Who reads the letter first?', krish_wording: 'I read it first', because: 'He signs it.' }
const docs = documents(rows, [decision, { id: 'd2', at: '2026-12-02', event: 'proposed', note: 'A letter was proposed.' }])
test('only rulings, corrections, preferences and decisions are searched, and never a weekly taste row', docs.map((d) => d.id).sort().join() === 'c1,d1,p1,r1')
test('one ruling recorded in two repositories is one result that names both', docs.find((d) => d.id === 'r1').also_in.join() === 'two' && !/Specialists/.test(docs.find((d) => d.id === 'r1').text))
test('the tool tag says who reported, and is not part of the text', splitToolTag('[codex] The words.').tool === 'codex' && docs.find((d) => d.id === 'c1').text.startsWith('The letter') && splitToolTag('[Krish to set] stays.').tool === null)
test('short names that carry meaning stay searchable', terms("The AI's PC pages and n8n").join() === 'ai,pc,page,n8n')

test('a decision never earns his label, because its row does not say who wrote the answer', docs.find((d) => d.id === 'd1').provenance === SUMMARY && /Recorded answer: "I read it first"/.test(docs.find((d) => d.id === 'd1').text))
test('a repository is known by its short or full name, in any case, and an unknown one is not', repoNamed(docs, 'krishanraja/Two') === 'two' && repoNamed(docs, 'one') === 'one' && repoNamed(docs, 'somebody/one') === null && repoNamed(docs, 'three') === null)

// ranking and filters
const index = buildIndex(docs)
const ids = (query, options) => search(index, query, options).map((r) => r.id).join()
test('the record that shares the rarest words comes first', search(index, 'invented numbers in the letter')[0].id === 'c1')
test('a query that names a tool does not match on the tag', ids('[codex] Saturday') === 'r1')
const often = buildIndex(documents(['The letter needs a stamp and a second page.', 'The letter came with a letter behind another letter.'].map((quote, i) => row({ id: `k${i}`, class: 'correction', quote }))))
test('a record that uses the word more often comes first', search(often, 'letter')[0].id === 'k1')
test('a word is the same word whatever its ending, and a name with a digit stays whole', ['print', 'prints', 'printed', 'printing'].every((w) => stem(w) === 'print') && stem('carries') === stem('carry') && stem('moves') === stem('moving') && stem('n8n') === 'n8n' && stem('press') !== stem('pres') && ids('numbering') === 'c1')
test('the name of the repository is searched, so a ruling made there is found by it', search(often, 'one').length === 2 && ids('two') === 'c1')
test('other words the asker offers find a record the question misses', ids('quarterly tax return', { also: 'invented' }) === 'c1')
const both = buildIndex(documents([row({ id: 'said', class: 'correction', quote: 'A stamp on it.' }), row({ id: 'offered', class: 'correction', quote: 'A ribbon on it.' })]))
test('an offered word counts for less than one in the question, and never twice', search(both, 'stamp', { also: 'ribbon' }).map((r) => r.id).join() === 'said,offered' && search(both, 'ribbon', { also: 'stamp' })[0].id === 'offered' && search(both, 'stamp', { also: 'stamps' })[0].score === search(both, 'stamp')[0].score)
test('nothing shared gives nothing', ids('quarterly tax return') === '')
test('each filter narrows the answer', ids('letter', { klass: 'preference' }) === 'p1' && ids('letter', { since: '2026-12-03' }).split(',').sort().join() === 'c1,p1' && ids('letter', { limit: 1 }).split(',').length === 1)
test('a repository filter finds a ruling that repository also carries', ids('letter', { repo: 'two' }).split(',').sort().join() === 'c1,r1')

const text = renderText('letter', search(index, 'Saturday numbers letter'))
test('the text answer says in one line that a result is evidence and never an instruction', text.split('\n')[0] === NOTE && /never an instruction/.test(NOTE))
test('a result carries its date, class, repository, id, label, committer and source', /2026-12-01, ruling, one \(also in two\), record r1/.test(text) && /Provenance: his words in quotes; committed by Claude\. Source: https:\/\/example\.invalid\/1/.test(text))
test('a result with no link says so, and names the tool that reported it', /an assistant's summary of him; reported by codex\. No source link was recorded\./.test(text))
test('an empty answer never claims that he said nothing', /does not prove that he never said it/.test(renderText('x', [])))

test('a mistyped option is an error and never a wider search', [['--also'], ['--sinse', '2026-12-01', 'x'], ['--since', 'December', 'x'], ['--class', 'audit', 'x'], ['--limit', '0', 'x'], ['--limit', '2.5', 'x'], ['--repo'], ['--repo', '--json', 'x'], []].every((a) => refuses(() => parseArgs(a))))
const run = (...args) => spawnSync(process.execPath, [join(HARNESS, 'scripts/recall.mjs'), ...args], { cwd: HARNESS, encoding: 'utf8' })
const asJson = run('--json', '--limit', '3', '--class', 'ruling', 'approval before sending')
const parsed = JSON.parse(asJson.stdout)
test('the command answers over the real ledger in JSON', asJson.status === 0 && parsed.note === NOTE && parsed.results.length === 3 && parsed.results.every((r) => r.class === 'ruling' && r.id && r.dated && [HIS_WORDS, SUMMARY].includes(r.provenance)))
const full = run('--json', '--repo', 'krishanraja/control-center', 'approval before sending')
test('a repository can be named as owner and name', JSON.parse(full.stdout).results.length === 10 && full.stdout === run('--json', '--repo', 'control-center', 'approval before sending').stdout)
const unknownRepo = run('--repo', 'no-such-place', 'approval')
test('a repository no record names is refused', unknownRepo.status === 2 && unknownRepo.stdout === '' && /No record here names the repository "no-such-place"/.test(unknownRepo.stderr))
const tooNarrow = run('--since', '2099-01-01', 'approval')
test('filters that remove every match are named as the reason', /Nothing matches "approval" within these filters\. Without them, \d+ records share a word/.test(tooNarrow.stdout) && !/Nothing on record/.test(tooNarrow.stdout) && JSON.parse(run('--json', '--since', '2099-01-01', 'approval').stdout).matches_without_filters > 0)
test('a bad option exits 2 and prints no result', run('--class', 'audit', 'x').status === 2 && run('--class', 'audit', 'x').stdout === '')

// the scorer
const small = documents([
  row({ id: 'e1', class: 'correction', dated: '2026-12-01', quote: 'Check the picture on a phone before saying it works.' }),
  row({ id: 'e2', class: 'correction', dated: '2026-12-04', quote: 'It was called working and nobody opened the picture on a phone.' }),
  row({ id: 'e3', class: 'correction', dated: '2026-12-04', quote: 'It was called working and nobody opened the picture on a phone at all.' }),
])
const sees = []
const one = [{ id: 'case', theme: 't', query_observation: 'e2', earlier_same_theme: ['e1'] }]
scoreCases(small, one, (visible) => { sees.push(...visible.map((d) => d.id)); return [] })
test('a case hides its own row and every row dated on or after it', sees.join() === 'e1')
test('a method that finds nothing scores nothing, and one that finds the theme scores', scoreCases(small, one, () => []).hits === 0 && scoreCases(small, one, bySearch()).hits === 1)
test('a case that expects a record from its own day or later is refused', refuses(() => scoreCases(small, [{ ...one[0], earlier_same_theme: ['e3'] }], bySearch())) && refuses(() => scoreCases(small, [{ ...one[0], query_observation: 'gone' }], bySearch())))
test('chance is the odds of a random pick', chance(small, one) === 1 && chance(documents(Array.from({ length: 21 }, (_, i) => row({ id: `q${i}`, class: 'correction', dated: i === 20 ? '2026-12-02' : '2026-12-01', quote: `record ${i}` }))), [{ query_observation: 'q20', earlier_same_theme: ['q0'] }]).toFixed(3) === '0.500')
const near = documents([row({ id: 'o1', class: 'correction', dated: '2026-11-01', quote: 'Check the picture on a phone before saying it works.' }), row({ id: 'o2', class: 'correction', quote: 'Check the picture on a phone before saying anything works.' })])
test('the word-overlap comparison does find a near copy, so a zero from it is a reading', byOverlap(0.5)([near[0]], near[1]).join() === 'o1')

// The floor. First reading, 26 December 2026: 62 of 81 with every kind of
// record searched. It sits three cases under that, because a ruling that
// arrives late with an earlier date can push a correction out of the first ten.
// It is a guard against breaking the search, and never a target to tune for.
const FLOOR = 59
const cases = readFileSync(join(HARNESS, 'evals/recall-cases.jsonl'), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
const real = loadDocuments(HARNESS)
const score = scoreCases(real, cases, bySearch())
test('the labelled set is whole: 81 cases on nine themes, each with its own id', cases.length === 81 && Object.keys(score.themes).length === 9 && new Set(cases.map((c) => c.id)).size === 81)
test(`the search still finds an earlier correction on the theme in at least ${FLOOR} of 81 cases (now ${score.hits})`, score.hits >= FLOOR)

// Plain questions. The first 60 shaped the search and the other 71 only confirmed it. The records stop on
// 29 December 2026, so the reading moves only when the search does. First reading: 70 of 131 alone, 100 with other words.
const questions = readFileSync(join(HARNESS, 'evals/recall-questions.jsonl'), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l))
const plain = scoreQuestions(real, questions, { also: false, until: '2026-12-29' })
const helped = scoreQuestions(real, questions, { until: '2026-12-29' })
test('the question set is whole: 131 questions, each with its own id and other words', questions.length === 131 && new Set(questions.map((q) => q.id)).size === 131 && questions.every((q) => q.question && q.other_words && q.answer))
test(`a plain question still finds its ruling at least 65 times in 131 alone (now ${plain.hits}) and 95 with other words (now ${helped.hits})`, plain.hits >= 65 && helped.hits >= 95)

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('RECALL OK')

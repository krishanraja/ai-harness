#!/usr/bin/env node
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { evaluate, northStarCheck, hook, ci, isProduct, isAutomation, defaultBase, parseNote, foldNotes, foldRepository, capNow } from './check.mjs'

const TODAY = '2026-10-22'
const now = (asOf, line) => `---\nrepo: krishanraja/x\nas_of: ${asOf}\nhead: abc1234\n---\n# X: where it is right now\n\n## Where it is right now (as of ${asOf})\nLive.\n\n## What is next and what is waiting on Krish\n- Ship the next thing.\n${line ? line + '\n' : ''}\n## Read next\n`
const good = now(TODAY, `- North Star check (${TODAY}): holds.`)
const c = (subject, files, body = '') => ({ subject, body, files })

// The line parser.
assert.deepEqual(northStarCheck(good), { date: TODAY, verdict: 'holds', proposal: null })
assert.deepEqual(northStarCheck(now(TODAY, `- North Star check (${TODAY}): recalibration proposed. Revenue moved to wholesale.`)), { date: TODAY, verdict: 'recalibration_proposed', proposal: 'Revenue moved to wholesale.' })
assert.equal(northStarCheck(now(TODAY, null)), null)
assert.equal(northStarCheck(now(TODAY, `- North Star check (${TODAY}): recalibration proposed.`)), null, 'a proposal must say why')
assert.equal(northStarCheck(now(TODAY, `- North Star check (${TODAY}): holds.\n- North Star check (2026-10-01): holds.`)).verdict, 'duplicate')
assert.equal(isProduct('src/a.ts'), true); assert.equal(isProduct('docs/HANDOFF.md'), true, 'a rewritten plan is work'); assert.equal(isProduct('docs/history/2026-10-22-OLD.md'), false); assert.equal(isProduct('NOW.md'), false)

const base = { nowExists: true, since: '2026-10-20', today: TODAY }
// Product work without NOW.md fails; with a full closeout it passes.
assert.equal(evaluate({ ...base, commits: [c('Add a thing', ['src/a.ts'])], nowText: good }).ok, false)
assert.equal(evaluate({ ...base, commits: [c('Add a thing', ['src/a.ts']), c('Close out', ['NOW.md'])], nowText: good }).ok, true)
// A stale as_of or a stale or missing North Star line fails.
assert.match(evaluate({ ...base, commits: [c('a', ['src/a.ts', 'NOW.md'])], nowText: now('2026-10-01', `- North Star check (${TODAY}): holds.`) }).problems.join(), /as_of is 2026-10-01/)
assert.match(evaluate({ ...base, commits: [c('a', ['src/a.ts', 'NOW.md'])], nowText: now(TODAY, '- North Star check (2026-10-01): holds.') }).problems.join(), /before this work began/)
assert.match(evaluate({ ...base, commits: [c('a', ['src/a.ts', 'NOW.md'])], nowText: now(TODAY, null) }).problems.join(), /no North Star check line/)
// History-only work, automation, dependency bots and a stated reason pass.
assert.equal(evaluate({ ...base, commits: [c('Docs', ['README.md'])], nowText: good }).ok, false, 'a documentation change still closes out')
assert.equal(evaluate({ ...base, commits: [c('Archive', ['docs/history/2026-10-22-OLD.md'])], nowText: good }).ok, true)
assert.equal(evaluate({ ...base, commits: [c('Typo', ['README.md'], 'Closeout: not needed, a typo fix only')], nowText: good }).ok, true)
assert.equal(evaluate({ ...base, commits: [c('docs(harness): maintain repository administration', ['.github/workflows/harness-repository-context.yml', '.claude/hooks/harness-closeout.mjs', 'docs/HARNESS_CONTEXT.md'])], nowText: good }).ok, true)
assert.equal(evaluate({ ...base, commits: [c('docs(canon): sync the canon block', ['AGENTS.md'])], nowText: good }).ok, true)
assert.equal(evaluate({ ...base, commits: [c('docs(steward): quietly ship a feature', ['src/a.ts'])], nowText: good }).ok, false, 'an automation subject outside its scope is a session commit')
assert.match(evaluate({ ...base, commits: [c('Loosen the check', ['.github/workflows/harness-repository-context.yml', 'NOW.md'])], nowText: good }).problems.join(), /belong to the harness/)
assert.match(evaluate({ ...base, commits: [c('Edit the hook', ['.claude/hooks/harness-closeout.mjs'], 'Closeout: not needed, just a tweak here')], nowText: good }).problems.join(), /belong to the harness/, 'a stated reason never excuses it')
const hookEntry = '{"hooks":{"Stop":[{"hooks":[{"type":"command","command":"node .claude/hooks/harness-closeout.mjs"}]}]},"permissions":{"allow":["Bash(npm test)"]}}'
assert.equal(evaluate({ ...base, settingsText: hookEntry, commits: [c('Allow tests', ['.claude/settings.json'], 'Closeout: not needed, a local permission only')], nowText: good }).ok, true, 'the repository owns its other settings')
assert.match(evaluate({ ...base, settingsText: '{"permissions":{}}', commits: [c('Drop hooks', ['.claude/settings.json'], 'Closeout: not needed, settings tidy up')], nowText: good }).problems.join(), /no longer registers the harness closeout hook/)
assert.equal(evaluate({ ...base, author: 'dependabot[bot]', commits: [c('Bump', ['package.json'])], nowText: good }).ok, true)
assert.equal(evaluate({ ...base, author: 'some-app[bot]', commits: [c('Write a store', ['src/a.ts'])], nowText: good }).ok, false, 'any other bot is held to the rule')
assert.equal(evaluate({ ...base, commits: [c('Bump', ['package.json'], 'Closeout: not needed, lockfile refresh only')], nowText: good }).ok, true)
assert.equal(evaluate({ ...base, commits: [c('Bump', ['package.json'], 'Closeout: not needed, x')], nowText: good }).ok, false, 'a reason has to say something')
assert.equal(evaluate({ ...base, commits: [c('a', ['src/a.ts'], 'Closeout: not needed, a refactor only'), c('Close out', ['NOW.md'])], nowText: now(TODAY, null) }).ok, false, 'a stated reason never excuses a malformed NOW.md')
// The North Star changes only with Krish's ruling, even with a skip line.
assert.match(evaluate({ ...base, commits: [c('Retarget', ['docs/NORTH_STAR.md'], 'Closeout: not needed, wording only change')], nowText: good }).problems.join(), /Only Krish changes a North Star/)
assert.equal(evaluate({ ...base, commits: [c('Retarget', ['docs/NORTH_STAR.md', 'NOW.md'], 'Ruling (Krish, 2026-10-22): the new ambition.')], nowText: good }).ok, true, 'his ruling changes it, and NOW.md says so')
// A repository without NOW.md is told to create one.
assert.match(evaluate({ ...base, nowExists: false, commits: [c('a', ['src/a.ts'])] }).problems.join(), /does not exist/)

// Closeout notes (Ruling, Krish, 2026-10-28): the note is the closeout, and the
// fold writes it into NOW.md on main, so two pull requests never edit NOW.md.
const NOTE_PATH = `now-notes/${TODAY}-ship-it.md`
const noteText = (check = `North Star check (${TODAY}): holds.`) => `Status: The thing ships to every repository now.\nNext: Read back the first run on main.\n${check}\n`
const withNote = (text) => evaluate({ ...base, commits: [c('Ship it', ['src/a.ts', NOTE_PATH])], nowText: good, notes: { [NOTE_PATH]: text } })
assert.equal(withNote(noteText()).ok, true, 'a well-formed note closes out without touching NOW.md')
assert.match(withNote('Status: short\n').problems.join(), /needs "Next:/)
assert.match(withNote(noteText('North Star check (2026-10-01): holds.')).problems.join(), /before this work began/)
assert.match(withNote(noteText() + 'A stray line\n').problems.join(), /cannot place/)
assert.match(withNote(noteText().replace('ships', 'ships — everywhere')).problems.join(), /em dash/)
assert.equal(evaluate({ ...base, commits: [c('Ship it', ['src/a.ts', NOTE_PATH])], nowText: good, notes: { [NOTE_PATH]: null } }).ok, false, 'a note the range deleted is no closeout')
assert.match(evaluate({ ...base, commits: [c('Ship it', ['src/a.ts', 'now-notes/Bad Name.md'])], nowText: good, notes: {} }).problems.join(), /neither NOW.md nor a closeout note/)
// A reason after "holds", or a title on top, says nothing the fold cannot place. Notes the fold refused turned main red nine
// times, in seven projects, from 25 November to 23 December 2026. The first here is ai-harness's own of 25 November, shortened.
const recorded = parseNote('now-notes/2026-11-25-apple-design-heldout.md', '# Apple design candidate: held-out run\n\nStatus: the blind trigger suite failed the gate and the candidate stays inactive.\nNext: Krish decides whether the false positives count.\nNorth Star check (2026-11-25): holds; nothing was admitted.\n')
assert.deepEqual([recorded.problems, recorded.check.text, recorded.status], [[], 'North Star check (2026-11-25): holds.', 'the blind trigger suite failed the gate and the candidate stays inactive. On the North Star: nothing was admitted.'])
for (const [line, reason] of [['holds. This work does not move the number.', 'This work does not move the number.'], ['holds, no movement.', 'no movement.'], ['holds: an engine fix now arrives the same day.', 'an engine fix now arrives the same day.'], ['holds. It was set today\nand is not measured yet.', 'It was set today and is not measured yet.'], ['holds.', ''], ['holds', '']]) {
  const note = parseNote(NOTE_PATH, noteText(`North Star check (${TODAY}): ${line}`))
  assert.deepEqual([note.problems, note.check, note.status], [[], { date: TODAY, text: `North Star check (${TODAY}): holds.` }, `The thing ships to every repository now.${reason && ` On the North Star: ${reason}`}`], line)
  assert.equal(withNote(noteText(`North Star check (${TODAY}): ${line}`)).ok, true, line)
}
for (const line of ['recalibration proposed. The date has passed\nand the number was never read.', 'recalibration proposed: The date has passed and the number was never read.', 'recalibration proposed, The date has passed and the number was never read.', 'recalibration proposed; The date has passed and the number was never read.']) assert.deepEqual([parseNote(NOTE_PATH, noteText(`North Star check (${TODAY}): ${line}`)).check.text, parseNote(NOTE_PATH, noteText(`North Star check (${TODAY}): ${line}`)).status], [`North Star check (${TODAY}): recalibration proposed. The date has passed and the number was never read.`, 'The thing ships to every repository now.'])
// Still refused: a verdict that is neither, one with no reason where a reason is owed, a second title, and loose lines.
for (const line of ['fine.', 'holds up badly.', 'holdsworth.', 'holds.because', 'holds?', 'does not hold.', 'recalibration proposed.', 'recalibration proposed']) assert.match(parseNote(NOTE_PATH, noteText(`North Star check (${TODAY}): ${line}`)).problems.join(), /needs one line "North Star check/, line)
for (const text of [`# One title\n# Another\n${noteText()}`, `${noteText()}\n# A title at the end\n`, `A loose line\n${noteText()}`, `#hashtag\n${noteText()}`, `## A title\n${noteText()}`, `#\n${noteText()}`, `# Changed: a line worth keeping\n${noteText()}`, `# Status: a line worth keeping\n${noteText()}`, `# Next: a line worth keeping\n${noteText()}`, `# status: a line worth keeping\n${noteText()}`, `# NEXT : a line worth keeping\n${noteText()}`, `# North star check (${TODAY}): recalibration proposed. The date passed.\n${noteText()}`, `# North Star check (${TODAY}): recalibration proposed. The date passed.\n${noteText()}`, `# A title\n\n## A heading\n${noteText()}`, noteText(`North Star check (${TODAY}): holds. One reason.\n\nA second paragraph.`)]) assert.match(parseNote(NOTE_PATH, text).problems.join(), /cannot place/, text)
// "holds" beside any mention of a recalibration could file a request for Krish as nothing to decide. No wording is let through.
const ASKS = ['Recalibration proposed: the date has passed.', 'I propose a recalibration\nto 40.', 'A recalibration may be needed.', 'It needs recalibrating.', 'Krish should recalibrate it.', 'Someone recalibrates it in June.', 'It needs recalibrated.', 'Krish should have it recalibrated.', 'A re-calibration is needed.', 'Time to re calibrate.', 'Krish should order a re-\ncalibration of it.', '**re**calibrate it.', 're_calibrate it.', "It should 'recalibrate'.", '_Recalibration_ needed.', 'RECALIBRATION: now.', 'No recalibration since June, and one is overdue.', 'No recalibration is needed.', 'Krish recalibrated it on 1 December.']
for (const why of ASKS) assert.match(parseNote(NOTE_PATH, noteText(`North Star check (${TODAY}): holds. ${why}`)).problems.join(), /says "holds" and also mentions a recalibration/, why)
for (const check of ['holds.', 'holds. Nothing moved.']) assert.match(parseNote(NOTE_PATH, `# Recalibrate the North Star\n${noteText(`North Star check (${TODAY}): ${check}`)}`).problems.join(), /also mentions a recalibration/, 'a title that asks is not dropped in silence')
// The same words are welcome where they are kept and seen: under Status:, in a proposal, and under a title of one.
for (const text of [noteText().replace('ships', 'was recalibrated by Krish and ships'), `# Recalibrate the North Star\n${noteText(`North Star check (${TODAY}): recalibration proposed. The date has passed: it holds.`)}`, noteText(`North Star check (${TODAY}): holds. The numbers were calibrated again.`), noteText(`North Star check (${TODAY}): holds. We're calibrating the scorer.`), noteText(`North Star check (${TODAY}): holds. They\u2019re calibrated, after\n#1309 merged.`)]) assert.deepEqual(parseNote(NOTE_PATH, text).problems, [], text)
// A reason takes in the lines that follow it, never one that starts like a label, a heading or another North Star line.
for (const line of [`North Star check (${TODAY}): does not hold for the other one.`, 'north star check: it holds', 'next: rotate the key.', 'STATUS: half done.', 'changed : the plan.', '## Files']) for (const verdict of ['holds. A reason.', 'recalibration proposed. The date has passed.']) assert.match(parseNote(NOTE_PATH, noteText(`North Star check (${TODAY}): ${verdict}\n${line}`)).problems.join(), /cannot place/, line)
for (const line of [`North Star check (${TODAY}): recalibration proposed - the date passed.`, `North Star check (${TODAY}): does not hold.`, 'North Star check: recalibration proposed. The date passed.', `North star check (${TODAY}): holds.`, `**North Star check (${TODAY}):** holds.`]) assert.match(parseNote(NOTE_PATH, noteText(`${line}\nNorth Star check (${TODAY}): holds.`)).problems.join(), /cannot place/, `after Next: ${line}`)
assert.deepEqual(parseNote(NOTE_PATH, noteText(`North Star check said nothing new.\nNorth Star check (${TODAY}): holds.`)).problems, [], 'a wrapped sentence may start with those words')
// A label used twice keeps both texts. The fold used to keep the last and drop the first, which cost internal-auditor a line on 26 December 2026.
const twice = parseNote(NOTE_PATH, `Changed: The first reason\n\nChanged: The second reason.\n${noteText()}\nNext: And one more thing.\n`)
assert.deepEqual([twice.problems, twice.changed, twice.next.endsWith(' And one more thing.')], [[], 'The first reason. The second reason.', true])
assert.match(parseNote(NOTE_PATH, `# Recalibrate the target\n${noteText()}`).problems.join(), /mentions a recalibration \("Recalibrate"\)/, 'the refusal quotes the word it found')
// The reason starts a sentence of its own, whether or not the status ended one.
for (const [end, want] of [['', '. On'], ...['.', ':', '?', '!', ';', ',', '."', '.)', '.\u201d'].map((x) => [x, `${x} On`]), [' (two)', ' (two). On']]) assert.ok(parseNote(NOTE_PATH, `Status: The importer now reads both price files${end}\nNext: Ship the next thing.\nNorth Star check (${TODAY}): holds, no movement.\n`).status.endsWith(`files${want} the North Star: no movement.`), end)
for (const [one, two] of [['recalibration proposed: the date has passed.', 'holds, for this repository.'], ['holds. A reason to keep.', 'holds.']]) assert.match(parseNote(NOTE_PATH, noteText(`North Star check (${TODAY}): ${one}\n\nNorth Star check (${TODAY}): ${two}`)).problems.join(), /two North Star check lines/, one)
// A reason never makes up for a status too short to say anything, and never stands in for a missing one.
for (const text of ['Status: Short.\n', '']) assert.match(parseNote(NOTE_PATH, `${text}Next: Ship the next thing.\nNorth Star check (${TODAY}): holds. This is a long reason that says a good deal.\n`).problems.join(), /needs "Status:/, text)
// The work began with its first own commit: merging main moves the base, never the floor.
assert.equal(evaluate({ ...base, since: '2026-10-23', commits: [{ ...c('Ship it', ['src/a.ts', NOTE_PATH]), date: TODAY }], nowText: good, notes: { [NOTE_PATH]: noteText() } }).ok, true)
assert.equal(evaluate({ ...base, since: '2026-10-23', commits: [{ ...c('Close out', ['src/a.ts', 'NOW.md']), date: TODAY }], nowText: good }).ok, true, 'a NOW.md dated the day the work began still passes after main moves on')
assert.equal(evaluate({ ...base, since: '2026-10-23', commits: [{ ...c('Close out', ['src/a.ts', 'NOW.md']), date: '2026-10-25' }], nowText: good }).ok, false, 'work that began later needs a later check')
// The fold's own commit is automation, inside its scope only.
assert.equal(evaluate({ ...base, commits: [c('docs(closeout): fold closeout notes into NOW.md', ['NOW.md', NOTE_PATH])], nowText: good, notes: { [NOTE_PATH]: null } }).ok, true)
assert.equal(evaluate({ ...base, commits: [c('docs(closeout): sneak a feature in', ['src/a.ts'])], nowText: good }).ok, false)
assert.equal(isAutomation(c('docs(closeout): fold closeout notes into NOW.md', ['NOW.md', 'docs/history/NOW-changes.md'])), true, 'a capped fold may file status lines in the history archive')
assert.equal(isAutomation(c('docs(closeout): fold closeout notes into NOW.md', ['NOW.md', 'docs/notes.md'])), false, 'and nowhere else')

// The harness's own proposal pull requests (change requests, learning reviews)
// say they need no closeout; before 2026-10-28 they failed this check by
// construction, were never marked ready, and expired unseen.
for (const script of ['scripts/open-changes.mjs', 'scripts/repository-reviews.mjs']) {
  const line = readFileSync(new URL(`../../${script}`, import.meta.url), 'utf8').match(/Closeout: not needed, [^`\\]+/)?.[0]
  assert.ok(line, `${script} writes a closeout line`)
  assert.equal(evaluate({ ...base, commits: [c('Keep the one-queue rule in the contract', ['skills/krish-principles/SKILL.md', 'brain/rules.yaml'], line)], nowText: good }).ok, true, `${script}'s commit passes closeout`)
}

// The fold.
const full = (asOf) => `---\nrepo: krishanraja/x\nas_of: ${asOf}\nhead: abc1234\n---\n# X: where it is right now\n\n## What it is\nA thing.\n\n## Where it is right now (as of ${asOf})\n<!-- north-star-state {} --> **North Star number: U4.**\n\n- **Old status** (2026-10-01).\n\n## What changed recently\n\n- 2026-10-01 Old change.\n\n## What is next and what is waiting on Krish\n- Next (2026-10-01): an older folded next step.\n- Ship the next thing.\n- Next: a hand-written older step.\n  - with a detail under it.\n- North Star check (2026-10-01): holds.\n\n## Read next\n`
const n1 = parseNote('now-notes/2026-10-21-first.md', 'Status: First status line here, long enough.\nNext: First next step.\nNorth Star check (2026-10-21): holds.\n')
const n2 = parseNote('now-notes/2026-10-22-second.md', 'Status: Second status line here,\nlong enough.\nChanged: **Second change** because the first was wrong.\nNext: Second next step.\n\nNorth Star check (2026-10-22): recalibration proposed. The number moved.\n')
assert.equal(n2.status, 'Second status line here, long enough.', 'a label runs on to the next line')
const folded = foldNotes(full('2026-10-01'), [n2, n1])
assert.deepEqual(folded.folded, [n1.path, n2.path], 'oldest first, so the newest lands on top')
assert.deepEqual(folded.problems, [])
const out = folded.text
assert.match(out, /^as_of: 2026-10-22$/m); assert.match(out, /## Where it is right now \(as of 2026-10-22\)/)
assert.ok(out.indexOf('- Second status') < out.indexOf('- First status') && out.indexOf('- First status') < out.indexOf('- **Old status**'), 'statuses newest first, above the old bullets')
assert.ok(out.indexOf('- 2026-10-22 **Second change**') < out.indexOf('- 2026-10-01 Old change.'))
assert.equal((out.match(/North Star check/g) || []).length, 1, 'exactly one North Star check line')
assert.match(out, /^- North Star check \(2026-10-22\): recalibration proposed\. The number moved\.$/m)
assert.equal((out.match(/^- Next\b/gm) || []).length, 1, 'one next step: the note\'s replaces every older one, folded or hand-written')
assert.doesNotMatch(out, /with a detail under it/, 'a replaced next step takes its indented lines with it')
assert.match(out, /^- Next \(2026-10-22\): Second next step\.$/m)
assert.match(out, /- Ship the next thing\./, 'hand-written lines stay for the steward')
assert.equal(northStarCheck(out).date, '2026-10-22')
assert.equal(foldNotes(full('2026-10-30'), [n1]).text.match(/^as_of: (.*)$/m)[1], '2026-10-30', 'as_of never moves back')
assert.equal(foldNotes(full('2026-10-01'), [parseNote('now-notes/2026-10-22-bad.md', 'Status: x\n')]).folded.length, 0, 'a malformed note is left for a person')
assert.ok(foldNotes('# no sections\n', [n1]).problems.length, 'a NOW.md without the sections is reported, not guessed at')
assert.match(foldNotes(full('2026-10-01').replace(/\n/g, '\r\n'), [n1]).text, /\r\n- Next \(2026-10-21\)/, 'line endings are kept')

// The cap (Ruling, Krish, 2026-11-15): a repository that caps NOW.md has the
// fold move its oldest dated status lines to the history file until it fits.
const st = (text, date) => `- ${text} (${date})`
const capText = `# X\n\n## Where it is right now (as of 2026-11-15)\nProse stays.\n\n${[st('Newest status', '2026-11-15'), st('Middle status', '2026-11-03'), '- **Built and on main** (2026-10-01, by hand).', st('Upper of the oldest', '2026-10-29'), st('Lowest of the oldest', '2026-10-29'), '  - a detail under it.', '- **Undated** fact.'].join('\n')}\n\n## What is next and what is waiting on Krish\n- North Star check (2026-11-15): holds.\n`
const capSize = Buffer.byteLength(capText)
const hist = '# History\n\nNewest first.\n\n- 2026-11-01 Kept entry.\n- 2026-10-20 Older entry.\n'
assert.deepEqual(capNow(capText, hist, capSize), { text: capText, history: hist, moved: [], problems: [] }, 'within the cap nothing moves')
const one = capNow(capText, hist, capSize - 1)
assert.deepEqual(one.moved.map((m) => m.lines), [['- 2026-10-29 Lowest of the oldest', '  - a detail under it.']], 'the oldest moves first, the lowest of equal dates, with its indented lines')
assert.ok(Buffer.byteLength(one.text) <= capSize - 1); assert.deepEqual(one.problems, [])
assert.match(one.history, /^- 2026-11-01 Kept entry\.\n- 2026-10-29 Lowest of the oldest\n {2}- a detail under it\.\n- 2026-10-20 Older entry\.$/m, 'filed in date order, newest first')
const every = capNow(capText, hist, 10)
assert.deepEqual(every.moved.map((m) => m.date), ['2026-10-29', '2026-10-29', '2026-11-03', '2026-11-15'])
for (const kept of ['Prose stays.', '**Built and on main** (2026-10-01, by hand).', '**Undated** fact.']) assert.ok(every.text.includes(kept), `a line with no date at its end stays: ${kept}`)
assert.match(every.problems.join(), /over its cap of 10/, 'a NOW.md that cannot fit is reported, not cut')
assert.match(every.history, /^- 2026-11-15 Newest status\n- 2026-11-03 Middle status\n- 2026-11-01 Kept entry\.\n- 2026-10-29 Upper of the oldest\n- 2026-10-29 Lowest of the oldest\n {2}- a detail under it\.\n- 2026-10-20 Older entry\.$/m, 'equal dates keep their NOW.md order')
assert.match(capNow(capText, null, capSize - 1).history, /^# NOW\.md history\n\nNewest first\..*\n\n- 2026-10-29 Lowest of the oldest\n {2}- a detail under it\.\n$/, 'a missing history file is created')
const crlf = capText.replace(/\n/g, '\r\n')
assert.ok(!/[^\r]\n/.test(capNow(crlf, hist.replace(/\n/g, '\r\n'), Buffer.byteLength(crlf) - 1).text), 'line endings are kept')

// Against real git: the hook blocks once, then always lets the stop through.
const dir = mkdtempSync(join(tmpdir(), 'closeout-'))
const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_DATE: '2026-10-20T10:00:00Z', GIT_COMMITTER_DATE: '2026-10-20T10:00:00Z' } }).trim()
const put = (p, t) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), t) }
try {
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T')
  put('NOW.md', now('2026-10-20', '- North Star check (2026-10-20): holds.')); put('src/a.ts', '1\n'); g('add', '-A'); g('commit', '-qm', 'Start')
  g('update-ref', 'refs/remotes/origin/main', 'HEAD')
  assert.equal(hook({ cwd: dir }, TODAY), null, 'nothing committed since main: nothing to close out')
  put('src/a.ts', '2\n'); g('commit', '-qam', 'Change the product')
  const blocked = hook({ cwd: dir }, TODAY)
  assert.equal(blocked.decision, 'block'); assert.match(blocked.reason, /neither NOW.md nor a closeout note/)
  assert.equal(hook({ cwd: dir, stop_hook_active: true }, TODAY), null, 'never traps a session')
  put('NOW.md', good); g('commit', '-qam', 'Close out the session')
  assert.equal(hook({ cwd: dir }, TODAY), null)
  const head = g('rev-parse', 'HEAD'), root = g('rev-list', '--max-parents=0', 'HEAD')
  assert.equal(ci({ cwd: dir, base: root, head, today: TODAY }).ok, true)
  assert.equal(ci({ cwd: dir, base: root, head: 'HEAD~1', today: TODAY }).ok, false)
  assert.equal(ci({ cwd: dir, base: 'nope', head, today: TODAY }).ok, false, 'an unreadable range is a failure, never a pass')
  assert.equal(hook({ cwd: join(tmpdir()) }, TODAY), null, 'outside a repository the hook stays out of the way')

  // A stale origin/main (a container cloned days ago, then checked out the
  // latest main) must not pull published NOW.md updates into the session.
  g('update-ref', 'refs/remotes/origin/main', root)
  g('checkout', '-q', '-b', 'session/work')
  assert.equal(defaultBase(dir, { fetch: false }), head, 'local main beats a stale origin/main once HEAD has left it')
  put('src/a.ts', '3\n'); g('commit', '-qam', 'Session change')
  const stale = hook({ cwd: dir }, TODAY)
  assert.equal(stale?.decision, 'block', 'published closeouts never excuse this session')
  put('NOW.md', good.replace('Live.', 'Live, and changed.')); g('commit', '-qam', 'Close out')
  assert.equal(hook({ cwd: dir }, TODAY), null)

  // A session that closes out with a note passes the hook, and the fold on main
  // writes NOW.md and removes the note.
  put('src/a.ts', '4\n'); put(`now-notes/${TODAY}-ship.md`, `Status: The fourth change is live on the branch.\nNext: Merge it.\nNorth Star check (${TODAY}): holds.\n`)
  g('add', '-A'); g('commit', '-qm', 'Fourth change')
  assert.equal(hook({ cwd: dir }, TODAY), null, 'a note is a closeout')
  const onDisk = foldRepository(dir)
  assert.deepEqual(onDisk.folded, [`now-notes/${TODAY}-ship.md`])
  assert.equal(existsSync(join(dir, `now-notes/${TODAY}-ship.md`)), false, 'the folded note is removed')
  assert.match(readFileSync(join(dir, 'NOW.md'), 'utf8'), /^- Next \(2026-10-22\): Merge it\.$/m)
  assert.deepEqual(foldRepository(dir), { folded: [], problems: [], moved: [] }, 'a second fold has nothing to do')
  // A capped fold trims even with no note waiting, and files what it moved.
  const capped = { cap: capSize - 1, history: 'docs/history/NOW-changes.md' }
  put('NOW.md', capText)
  assert.deepEqual(foldRepository(dir, capped).moved.map((m) => m.date), ['2026-10-29'], 'a cap trims with no note waiting')
  assert.ok(Buffer.byteLength(readFileSync(join(dir, 'NOW.md'), 'utf8')) <= capSize - 1)
  assert.match(readFileSync(join(dir, 'docs/history/NOW-changes.md'), 'utf8'), /^- 2026-10-29 Lowest of the oldest$/m, 'the history file is created where the repository keeps it')
  assert.deepEqual(foldRepository(dir, capped), { folded: [], problems: [], moved: [] }, 'a second capped fold has nothing to do')
  const before = readFileSync(join(dir, 'NOW.md'), 'utf8')
  assert.match(foldRepository(dir, { cap: 1, history: '../outside.md' }).problems.join(), /under docs\/history/, 'the history file stays under docs/history/')
  assert.equal(readFileSync(join(dir, 'NOW.md'), 'utf8'), before, 'a refused history path writes nothing')
  g('checkout', '-q', '--', '.'); g('clean', '-qfd')

  // With a reachable remote, the hook refreshes the stale tracking ref first.
  const remote = join(dir, '.remote.git')
  g('clone', '-q', '--bare', dir, remote); g('remote', 'add', 'origin', remote)
  g('push', '-q', remote, `${head}:refs/heads/main`); g('update-ref', 'refs/remotes/origin/main', root)
  g('checkout', '-q', 'main')
  assert.equal(defaultBase(dir), head, 'a fetch moves a stale origin/main before the range is read')
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log('CLOSEOUT OK: parser, rule, exemptions, North Star guard, closeout notes and their fold, the NOW.md cap, hook loop guard and CI range')

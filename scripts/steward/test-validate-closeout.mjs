#!/usr/bin/env node
// Session closeout in the steward's validator: a session's own NOW.md update
// keeps the file current, automation never makes it stale, the North Star
// check line has one form, and the steward never edits the North Star.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const VALIDATE = resolve(dirname(fileURLToPath(import.meta.url)), 'validate.mjs')
const DIGEST = resolve(dirname(fileURLToPath(import.meta.url)), 'digest.mjs')
const dir = mkdtempSync(join(tmpdir(), 'steward-closeout-'))
// Commit dates are pinned so the fixed as_of below never goes stale with the calendar.
const g = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_DATE: '2026-10-22T10:00:00Z', GIT_COMMITTER_DATE: '2026-10-22T10:00:00Z' } }).trim()
const put = (p, t) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), t) }
const run = (...a) => spawnSync(process.execPath, [VALIDATE, dir, ...a], { encoding: 'utf8' })
const now = (head, asOf, line = '- North Star check (2026-10-22): holds.') => `---
repo: krishanraja/x
product: X
as_of: ${asOf}
head: ${head}
lifecycle: building
production_url: none
state_doc: docs/STATE.md
history_log: docs/history/LOG.md
truth_files: []
authority_order: [docs/STATE.md]
steward: https://github.com/krishanraja/ai-harness/blob/main/docs/steward/RUNBOOK.md
---
# X: where it is right now

## What it is
X sells a thing.

## Who it is for and why it matters for Mindmake
A buyer.

## Where it is right now (as of ${asOf})
Building.

## What changed recently
- ${asOf}: started.

## What is next and what is waiting on Krish
- Ship it.
${line}

## Read next
- docs/STATE.md settles the state.

## Do not trust
Nothing at the moment.
`
try {
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T')
  put('docs/STATE.md', 'State.\n'); put('docs/history/LOG.md', '# History log\n\n## 2026-10-20\n\n- reconciled at start.\n'); put('src/a.ts', '1\n')
  g('add', '-A'); g('commit', '-qm', 'Start')
  const head = g('rev-parse', '--short', 'HEAD')
  put('NOW.md', now(head, '2026-10-22')); g('add', '-A'); g('commit', '-qm', 'docs(steward): reconcile')
  assert.equal(run('--strict').status, 0, run('--strict').stderr)

  g('commit', '-q', '--allow-empty', '-m', 'chore(heartbeat): record a machine')
  assert.equal(run('--strict').status, 0, 'automation never makes NOW.md stale')

  put('src/a.ts', '2\n'); g('commit', '-qam', 'Change the product')
  assert.match(run('--strict').stderr, /NOW.md is stale: [0-9a-f]+ Change the product/)

  put('NOW.md', now(head, '2026-10-22', '- North Star check (2026-10-22): recalibration proposed. Wholesale now leads revenue.')); g('commit', '-qam', 'Close out the session')
  assert.equal(run('--strict').status, 0, 'a session that updated NOW.md with its work leaves it current')

  // The steward measures with wc -l, so the validator reports that count, and 199 is the most that passes.
  const sized = (n) => { const page = now(head, '2026-10-22'); return page.replace('Building.\n', 'Building.\n'.repeat(1 + n - (page.split('\n').length - 1))) }
  for (const [n, passes] of [[199, true], [200, false]]) {
    put('NOW.md', sized(n)); assert.equal(Number(execFileSync('wc', ['-l'], { input: sized(n), encoding: 'utf8' })), n)
    const got = run().stderr
    if (passes) assert.equal(got, ''); else assert.match(got, new RegExp(`NOW\\.md: ${n} lines by wc -l, and it must be under 200 \\(199 at most\\)`))
  }

  put('NOW.md', now(head, '2026-10-22', '- North Star check (2026-10-22): fine')); g('commit', '-qam', 'Bad line')
  assert.match(run().stderr, /is not "- North Star check/)
  put('NOW.md', now(head, '2026-10-22', '- North Star check (2026-10-22): holds.\n- North Star check (2026-10-21): holds.')); g('commit', '-qam', 'Two lines')
  assert.match(run().stderr, /more than one "North Star check" line/)
  put('NOW.md', now(head, '2026-10-22')); g('commit', '-qam', 'Fix')

  // The level names retired on 2026-12-25 are a warning, never a failure, and only where the state line names a level.
  const stated = (words) => now(head, '2026-10-22').replace('Building.\n', `<!-- north-star-state {"urgency":5,"urgency_reason":"U5, stalled"} --> **North Star number: ${words}.** Sales: 0.\n\n- the draft queue stalled for a day.\n`)
  const passing = ['U5, needs a new route', 'U4, a long way to go', 'U4, not measured yet', 'U3, part way', 'U2, nearly there', 'U1, on pace', 'U2, behind by 3']
  for (const words of passing) {
    put('NOW.md', stated(words)); const got = run()
    assert.equal(got.status, 0, got.stderr); assert.equal(got.stderr, '', words)
  }
  for (const [words, old] of [['U5, stalled', 'stalled'], ['U4, far behind', 'far behind'], ['U3, well behind', 'well behind'], ['U2, behind', 'behind']]) {
    put('NOW.md', stated(words)); const got = run()
    assert.equal(got.status, 0, `"${words}" is a warning, never a failure: ${got.stderr}`)
    assert.match(got.stderr, new RegExp(`^warning: NOW\\.md: the state line at line \\d+ uses the retired name "${old}" for ${words.slice(0, 2)}\\.`))
    assert.doesNotMatch(got.stderr, /^- /m, 'the workflow reads "- " lines as failures')
  }
  put('NOW.md', now(head, '2026-10-22'))

  // A run that moves as_of and leaves the heading's date fails, so the digest it reads names both
  // (internal-auditor's nightly run went to the fallback on this, 2026-12-22).
  put('NOW.md', now(head, '2026-10-22').replace('as_of: 2026-10-22', 'as_of: 2026-10-23'))
  assert.match(run().stderr, /heading must carry as_of 2026-10-23/)
  assert.match(execFileSync(process.execPath, [DIGEST, dir], { encoding: 'utf8' }), /as_of: 2026-10-23\n- "Where it is right now" heading date: 2026-10-22\. .*change both together/)
  put('NOW.md', now(head, '2026-10-22'))

  // The fold: a closeout note folded into NOW.md is the one file the steward may delete (2026-11-12: every run that
  // folded notes was reported failed after its commit landed). A note deleted with NOW.md untouched, or any other
  // file, is still a deletion.
  put('now-notes/2026-10-22-a.md', 'Status: A.\nNext: B.\nNorth Star check (2026-10-22): holds.\n'); put('docs/OLD.md', 'Old.\n'); g('add', '-A'); g('commit', '-qm', 'Add a note')
  const unfolded = g('rev-parse', 'HEAD')
  g('rm', '-q', 'now-notes/2026-10-22-a.md'); put('NOW.md', now(head, '2026-10-22').replace('- 2026-10-22: started.', '- 2026-10-22: started.\n- 2026-10-22: A.')); g('add', '-A'); g('commit', '-qm', 'docs(closeout): fold closeout notes into NOW.md')
  assert.doesNotMatch(run('--since', unfolded).stderr, /was deleted/, 'a note folded into NOW.md may go')
  g('rm', '-q', 'docs/OLD.md'); g('commit', '-qm', 'docs(steward): drop a file')
  assert.match(run('--since', unfolded).stderr, /docs\/OLD.md was deleted/)
  g('reset', '-q', '--hard', unfolded)
  g('rm', '-q', 'now-notes/2026-10-22-a.md'); g('commit', '-qm', 'docs(steward): drop a note')
  assert.match(run('--since', unfolded).stderr, /now-notes\/2026-10-22-a.md was deleted/, 'a note deleted without being folded is a deletion')
  g('reset', '-q', '--hard', unfolded)

  // A repository with no fold script gets no fold, so the digest names the notes and what the validator needs of a
  // fold by hand (mindmake moved seven notes to its history without the banner and lost the night's work, 2026-12-23).
  const digest = () => execFileSync(process.execPath, [DIGEST, dir], { encoding: 'utf8' })
  assert.match(digest(), /## Closeout notes waiting\n\n- now-notes\/2026-10-22-a\.md\n\nThis repository has no fold script.*\nThen delete each note/)
  const banner = '> **Historical.** Archived 2026-10-22 by the docs steward. Not current guidance.\n> Replaced by: `NOW.md`\n> Reason: closeout note, folded into `NOW.md`.\n\n'
  put('docs/history/now-notes/2026-10-21-b.md', `${banner}Status: B.\n`); g('add', '-A'); g('commit', '-qm', 'Keep a folded note')
  const kept = g('rev-parse', 'HEAD'), moved = 'docs/history/now-notes/2026-10-22-a.md'
  assert.match(digest(), /Then move each note to `docs\/history\/now-notes\/`.* three-line Historical banner/)
  g('mv', 'now-notes/2026-10-22-a.md', moved); put('NOW.md', now(head, '2026-10-22').replace('- 2026-10-22: started.', '- 2026-10-22: started.\n- 2026-10-22: A.')); g('add', '-A'); g('commit', '-qm', 'docs(steward): fold by hand')
  assert.match(run('--since', kept).stderr, /now-notes\/2026-10-22-a\.md: no Historical banner/)
  put(moved, `${banner}Status: A.\nNext: B.\nNorth Star check (2026-10-22): holds.\n`); g('commit', '-qam', 'docs(steward): label it')
  assert.equal(run('--since', kept).status, 0, run('--since', kept).stderr)
  assert.doesNotMatch(digest(), /Closeout notes waiting/, 'nothing waits once the notes are folded')
  g('reset', '-q', '--hard', unfolded); put('.claude/hooks/harness-closeout.mjs', '')
  assert.match(digest(), /The workflow folds these before you start/); rmSync(join(dir, '.claude'), { recursive: true })

  g('rm', '-q', 'now-notes/2026-10-22-a.md', 'docs/OLD.md'); g('commit', '-qm', 'Tidy')

  const before = g('rev-parse', 'HEAD')
  put('docs/NORTH_STAR.md', 'A new ambition.\n'); g('add', '-A'); g('commit', '-qm', 'docs(steward): retarget')
  assert.match(run('--since', before).stderr, /docs\/NORTH_STAR.md is Krish's alone/)

  // A repository renamed on GitHub keeps its fleet name: the workflow passes the
  // GitHub name, and the entry answers to its aliases, ignoring case. mm-ctrl's
  // steward failed every night on "no entry named mindmake-ctrl" until 2026-10-29.
  const fleetPath = join(dir, 'fleet.json')
  writeFileSync(fleetPath, JSON.stringify({ schema_version: 1, defaults: { history_log: 'docs/history/LOG.md', write_allowlist: ['**/*.md'] }, repos: [{ name: 'x-old', aliases: ['X-Renamed'], state_doc: 'docs/STATE.md', truth_files: [] }] }))
  assert.equal(run('--fleet', fleetPath, '--repo', 'x-renamed').status, 0, 'an alias finds the entry')
  assert.equal(run('--fleet', fleetPath, '--repo', 'X-OLD').status, 0, 'the name finds it, ignoring case')
  assert.match(run('--fleet', fleetPath, '--repo', 'someone-else').stderr, /no entry named "someone-else"/)
} finally { rmSync(dir, { recursive: true, force: true }) }
console.log('STEWARD CLOSEOUT OK: session freshness, automation ignored, one North Star check line, retired level names warned and never failed, folded closeout notes the only deletion, notes no script folds named with their rule, North Star never steward-written, renamed repositories found by alias')

#!/usr/bin/env node
/**
 * Invariants of .github/workflows/harness-steward.yml that a YAML edit could
 * silently undo. Each one is a guarantee that failed once in production:
 *
 *   - the observer appended brain/proposals.jsonl on the runner and never
 *     committed it, so proposal outcomes stopped being recorded;
 *   - the judge treated an unmeasured run (a rejected key) as a pass, so canon
 *     changes merged green and unreviewed;
 *   - a code fix by internal-auditor that touched no canon folder showed a
 *     green judge check with nothing read.
 *
 * Text checks on purpose: no YAML dependency, and the assertion names the line
 * a reader would look for.
 */

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { unlisted } from './run-unlisted-tests.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const yml = readFileSync(join(HARNESS, '.github/workflows/harness-steward.yml'), 'utf8')

let passed = 0
let failed = 0
const test = (name, condition) => {
  if (condition) passed += 1
  else failed += 1
  console.log(`${condition ? 'ok  ' : 'FAIL'}  ${name}`)
}

/** The text of one job, from its key to the next top-level job key. */
function job(text, name) {
  const start = text.search(new RegExp(`^  ${name}:\\s*$`, 'm'))
  if (start === -1) return ''
  const rest = text.slice(start + 1)
  const next = rest.search(/^  [a-z][a-z0-9-]*:\s*$/m)
  return next === -1 ? text.slice(start) : text.slice(start, start + 1 + next)
}

const observe = job(yml, 'observe')
const judge = job(yml, 'judge')
const surfaces = job(yml, 'surfaces')

test('the observer commits brain/proposals.jsonl', /git add [^\n]*brain\/proposals\.jsonl/.test(observe))
test('the observer detects untracked files before deciding there is nothing to commit', /git status --porcelain -- [^\n]*brain\/proposals\.jsonl/.test(observe))
test('a repository the observer could not read turns the run red, after the ledger is committed', /unread: \$\{\{ steps\.observe\.outputs\.unread \}\}/.test(observe) && /id: observe/.test(observe) && /needs\.observe\.outputs\.unread != ''/.test(job(yml, 'observed')) && /exit 1/.test(job(yml, 'observed')))
// The two gate steps, read as the conditions GitHub evaluates. Exactly one fails for anything that is not a pass.
const gate = (name) => {
  const at = judge.indexOf(`- name: ${name}\n`)
  // The condition ends where the step's next key begins.
  const text = at === -1 ? '' : judge.slice(at, judge.indexOf('\n        run:', at)).split('\n        env:')[0]
  const condition = text.slice(text.indexOf('if:') + 3).replace('>-', '').replace(/\s+/g, ' ').trim()
  return { body: at === -1 ? '' : judge.slice(at).split('\n\n')[0], fires: (verdict, measured) => Boolean(condition) && Function('steps', `return (${condition})`)({ scope: { outputs: { touched: 'true' } }, run: { outputs: { verdict, measured } } }) }
}
const verdictStep = JSON.parse(readFileSync(join(HARNESS, 'config/harness-jobs.json'), 'utf8')).jobs.find((row) => row.id === 'central-judge').verdict_step_name
const blocked = gate(verdictStep), unread = gate('Fail on an unmeasured verdict')
test('a measured block fails the step the watchdog reads by name, and only that one', blocked.fires('1', 'true') && !unread.fires('1', 'true') && /\n          exit 1$/.test(blocked.body.trimEnd()))
test('the judge fails on every run it could not measure, on the other step', [['2', ''], ['1', ''], ['1', 'false'], ['137', ''], ['137', 'true']].every(([v, m]) => unread.fires(v, m) && !blocked.fires(v, m)) && /\n          exit 1$/.test(unread.body.trimEnd()))
test('a pass and an unarmed panel fail neither step', [['0', 'true'], ['unarmed', '']].every(([v, m]) => !unread.fires(v, m) && !blocked.fires(v, m)))
test('a block with an unread bench is never recorded as measured', /"\$MEASURED" != "true" \]; then VERDICT=unread/.test(judge) && /unread\) state=error; desc="unmeasured/.test(judge))
// The scope step, run as the runner runs it: its own shell lines, in a small repository whose last commit changes one file.
const scope = judge.slice(judge.indexOf('- name: Does this change touch the canon\n')).split('\n\n')[0]
const scopeScript = scope.slice(scope.indexOf('        run: |\n') + 15).split('\n').map((l) => l.slice(10)).join('\n').replace(/\$\{\{ github\.event\.pull_request\.base\.sha[^}]*\}\}/, 'HEAD~1')
const touched = (file, ref) => {
  const dir = mkdtempSync(join(tmpdir(), 'scope-step-'))
  try {
    const git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a])
    git('init', '-q'); git('commit', '-q', '--allow-empty', '-m', 'base')
    mkdirSync(join(dir, dirname(file)), { recursive: true }); writeFileSync(join(dir, file), 'x\n'); git('add', '-A'); git('commit', '-qm', 'change')
    execFileSync('bash', ['-e', '-c', scopeScript], { cwd: dir, env: { PATH: process.env.PATH, HEAD_REF: ref, GITHUB_OUTPUT: join(dir, 'out'), GITHUB_STEP_SUMMARY: join(dir, 'summary') } })
    return /^touched=true$/m.test(readFileSync(join(dir, 'out'), 'utf8'))
  } finally { rmSync(dir, { recursive: true, force: true }) }
}
test('a canon change is judged on any branch, and a change to scripts alone is not', touched('contract/x.md', 'claude/work') && touched('contract/x.md', '') && !touched('scripts/x.mjs', 'claude/work') && !touched('scripts/x.mjs', 'claude/auditor/fix-1'))
test('a code fix by internal-auditor is judged whatever it changes', touched('scripts/x.mjs', 'auditor/fix-internal-auditor-1'))
test('the branch name reaches the scope step as an environment value', /\n        env:\n          HEAD_REF: \$\{\{ github\.head_ref \}\}\n        run:/.test(scope))
// The last step's advice, run as the runner runs it. A fix's commits are all written by the fixer, so no ruling line counts there.
const advice = (ref) => {
  const step = judge.slice(judge.indexOf('- name: Fail on a measured blocking regression\n'))
  const script = step.slice(step.indexOf('        run: |\n') + 15).split('\n').map((l) => l.slice(10)).join('\n')
  try { execFileSync('bash', ['-e', '-c', script], { env: { PATH: process.env.PATH, HEAD_REF: ref } }); return '' } catch (e) { return String(e.stdout) }
}
test('a blocked change is told how a ruling clears it, and a blocked code fix that none can', /Overrule it with/.test(advice('claude/work')) && /No ruling line clears/.test(advice('auditor/fix-internal-auditor-1')) && !/Overrule it with/.test(advice('auditor/fix-internal-auditor-1')))
const named = yml.split('\n').filter((l) => /\$\{\{[^}]*(?:head_ref|head\.ref|ref_name)/.test(l))
test('no script holds a branch name as an expression, only an environment line does', named.length > 0 && named.every((l) => /^ {10}[A-Z_]+: \$\{\{ [a-z_.]+ \}\}$/.test(l)))
test('the judge records a harness/judge status', /context="harness\/judge"/.test(judge) && /statuses: write/.test(judge))
test('a judge status reads measured only on exit 0', /0\) state=success; desc="measured/.test(judge) && !/\*\) state=success/.test(judge))
test('the observer suite runs on every push', /node scripts\/test-observe\.mjs/.test(surfaces))
test('every test file no workflow names is run on every push', /\n        run: node scripts\/run-unlisted-tests\.mjs\n/.test(surfaces))
{
  const files = ['scripts/test-new.mjs', 'scripts/deep/test-new.mjs', 'scripts/test-named.mjs', 'scripts/test-looped.mjs', 'scripts/new.mjs']
  const flow = "      # node scripts/test-new.mjs is only mentioned\n        run: node scripts/test-named.mjs\n          foreach ($suite in 'looped') {\n"
  test('a new test is found, one a step names is not, and a comment runs nothing', unlisted(files, [flow]).join() === 'scripts/deep/test-new.mjs,scripts/test-new.mjs')
  test('a test whose name only starts like a named one is found', unlisted(['scripts/test-name.mjs', 'scripts/test-named.mjs'], [flow]).join() === 'scripts/test-name.mjs')
}
test('this suite runs on every push', /node scripts\/test-steward-workflow\.mjs/.test(surfaces))
test('every pull request reports its always-on context change', /node scripts\/context-budget\.mjs --base/.test(surfaces))

const propose = job(yml, 'propose')
const housekeeping = job(yml, 'housekeeping')
const draftStep = propose.slice(propose.indexOf('- name: Draft change packages'), propose.indexOf('- name: Guard and open change requests'))
test('the propose job token is read-only', /permissions:\n      contents: read\n      pull-requests: read\n/.test(propose) && !/contents: write/.test(propose))
test('the propose checkout keeps no credentials', /persist-credentials: false/.test(propose))
test('the model may only read and write under changes/', /--allowedTools "Read,Glob,Grep,Write\(changes\/\*\*\),Edit\(changes\/\*\*\)"/.test(draftStep) && /--disallowedTools "Bash/.test(draftStep))
test('the model step never sees the fleet token', draftStep.length > 0 && !/FLEET_TOKEN/.test(draftStep))
test('only the guarded opening step holds the fleet token', propose.split('\n').filter((l) => /FLEET_TOKEN/.test(l)).length === 1 && /open-changes\.mjs/.test(propose))
test('housekeeping runs nightly and decides the digest', /node scripts\/steward-housekeeping\.mjs/.test(housekeeping) && /state\/digest/.test(housekeeping))
for (const t of ['test-change-guard', 'test-digest', 'test-kept-branches', 'test-codex-thread-copies', 'test-process-review', 'test-redact', 'test-session-miner', 'test-intake-observations', 'test-register-release', 'test-machine-heartbeat', 'test-recall', 'test-session-sample', 'test-ruling-check', 'test-loops-state', 'test-merge-text', 'test-workflow-pushes']) test(`${t} runs on every push`, new RegExp(`node scripts/${t}\\.mjs`).test(surfaces))
test('every pull request is held to adding rows that git agrees with, against the whole history', /if: github\.event_name == 'pull_request'\n        run: node scripts\/ruling-check\.mjs --check --base HEAD\^1 --head HEAD\n/.test(surfaces) && /fetch-depth: 0/.test(surfaces.slice(0, surfaces.indexOf('setup-node'))))
test('the observer counts the overdue skill reviews', /node scripts\/skill-reviews\.mjs --bump --write/.test(observe))
test('the observer commits the skill review dates it moved', /git add [^\n]*state\/skill-registry\.yaml/.test(observe) && /git status --porcelain -- [^\n]*state\/skill-registry\.yaml/.test(observe))
test('the observer reads full history for the review rulings', /fetch-depth: 0/.test(observe))
test('the observer retries its push instead of failing on a concurrent ledger write', /git pull --rebase --quiet origin main && git push origin HEAD:main/.test(observe))

console.log(`\n${passed} passed, ${failed} failed`)
if (failed) process.exit(1)
console.log('STEWARD WORKFLOW OK')

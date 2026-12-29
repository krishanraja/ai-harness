#!/usr/bin/env node
/**
 * The bot pull request merger merges only what its guards allow
 * (Ruling, Krish, 2026-10-28), against a fake GitHub that records every call.
 *
 * Dependency-free, no credential, no network.
 */

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { blockFor, splice } from './render.mjs'
import { Gh } from './lib/github.mjs'
import { BotPrs, failures, sweep, kindOf, checksGreen, heldBy, canonPlan, canonGate, CONTEXT_WORKFLOW, SETTLE_MS, machinePlan, sessionPlan, SESSION_CHECKS, HOLD_LABELS, stewardPlan, orphanPlan, waitingBlocker, waitingSection, waitingOnKrish, SELF_CHECK, targets, FIX_MARK, PANEL_STATUS } from './merge-bot-prs.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const fleet = parseYaml(readFileSync(join(HARNESS, 'state/fleet.yaml'), 'utf8'))
const OWNER = fleet.owner
const NOW = Date.parse('2026-10-28T12:00:00Z')

// pure rules
const pr = (ref, extra = {}) => ({ number: 1, head: { ref, sha: 'h1', repo: { full_name: `${OWNER}/x` } }, base: { repo: { full_name: `${OWNER}/x` } }, user: { login: OWNER }, created_at: '2026-10-27T00:00:00Z', ...extra })
assert.equal(kindOf(pr('harness/canon-sync'), 'x', OWNER), 'canon-sync')
assert.equal(kindOf(pr('machine-sync/lorimer/v2026.10.27.2-20261028T010000Z'), 'ai-harness', OWNER), 'machine-evidence')
assert.equal(kindOf(pr('machine-sync/lorimer/v1-2'), 'heartside', OWNER), 'person', 'machine evidence belongs to ai-harness only')
assert.equal(kindOf(pr('steward/2026-10-23'), 'x', OWNER), 'steward-fallback')
assert.equal(kindOf(pr('harness/change-2026-10-18-x'), 'x', OWNER), 'harness', 'change requests keep their own lifecycle')
assert.equal(kindOf(pr('claude/some-session'), 'x', OWNER), 'person')
assert.equal(kindOf(pr('claude/some-session'), 'ai-harness', OWNER), 'session', 'every ai-harness pull request merges itself (Ruling, Krish, 2026-11-18)')
assert.equal(kindOf({ ...pr('claude/x'), user: { login: 'someone-else' } }, 'ai-harness', OWNER), 'person', 'only the fleet owner\'s own pull requests')
assert.equal(kindOf({ ...pr('claude/x'), head: { ref: 'claude/x', repo: { full_name: 'fork/ai-harness' } } }, 'ai-harness', OWNER), 'person', 'never a fork')
assert.equal(kindOf(pr('harness/change-2026-10-18-x'), 'ai-harness', OWNER), 'session', 'change requests in ai-harness merge themselves too (Ruling, Krish, 2026-11-18)')
assert.equal(kindOf(pr('harness/canon-sync'), 'ai-harness', OWNER), 'canon-sync', 'the canon sync keeps its own guards')

assert.equal(sessionPlan({ mergeable: 'clean', head: 'h' }).action, 'merge')
assert.deepEqual(sessionPlan({ draft: true, mergeable: 'clean', head: 'h' }), { action: 'hold', reason: 'draft' })
assert.deepEqual(sessionPlan({ mergeable: 'dirty', head: 'h' }), { action: 'hold', reason: 'conflict' })
assert.equal(sessionPlan({ mergeable: 'behind', head: 'h' }).action, 'update-branch')
assert.equal(sessionPlan({ mergeable: 'clean', head: 'h2', reviews: [{ user: 'github-actions[bot]', state: 'CHANGES_REQUESTED', commit_id: 'h1' }] }).action, 'merge', 'a judge review on an earlier head was answered by the push after it')
assert.match(sessionPlan({ mergeable: 'clean', head: 'h2', reviews: [{ user: 'github-actions[bot]', state: 'CHANGES_REQUESTED', commit_id: 'h2' }] }).reason, /changes requested: github-actions\[bot\]/)
assert.equal(sessionPlan({ mergeable: 'clean', head: 'h2', reviews: [{ user: 'a', state: 'CHANGES_REQUESTED', commit_id: 'h2' }, { user: 'a', state: 'APPROVED', commit_id: 'h2' }] }).action, 'merge', 'a later approval by the same reviewer answers the ask')
assert.equal(sessionPlan({ mergeable: 'clean', head: 'h2', reviews: [{ user: 'a', state: 'CHANGES_REQUESTED', commit_id: 'h2' }, { user: 'a', state: 'COMMENTED', commit_id: 'h2' }] }).action, 'hold', 'a comment does not withdraw an ask')
assert.equal(kindOf({ ...pr('harness/canon-sync'), user: { login: 'someone-else' } }, 'x', OWNER), 'person', 'only the fleet owner opens bot pull requests')
assert.equal(kindOf({ ...pr('harness/canon-sync'), head: { ref: 'harness/canon-sync', repo: { full_name: 'fork/x' } } }, 'x', OWNER), 'person', 'a fork is never a bot pull request')

// A code fix by internal-auditor merges only when the panel reads such fixes and the files GitHub lists pass the wall.
const SOUND_FIX = [
  { filename: 'scripts/observe.mjs', status: 'modified', additions: 1, changes: 2, patch: '@@ -1 +1 @@\n-old\n+new' },
  { filename: 'scripts/test-observe.mjs', status: 'modified', additions: 1, changes: 1, patch: '@@ -1 +1,2 @@\n old\n+a case that failed before' },
]
const FIX = 'auditor/fix-internal-auditor-7'
const TO_MAIN = { base: 'main', main: 'main' }
const plain = (listed = []) => new Map(listed.map((f) => [f.filename, '100644']))
const planFix = (fix, extra = {}) => sessionPlan({ mergeable: 'clean', head: 'h', ref: FIX, fix: { count: fix.listed?.length, modes: plain(fix.listed), target: TO_MAIN, ...fix }, ...extra })
assert.equal(planFix({ listed: SOUND_FIX, count: 2 }).action, 'merge')
assert.equal(planFix({ listed: SOUND_FIX }, { mergeable: 'behind' }).action, 'update-branch')
assert.equal(planFix({ listed: SOUND_FIX }, { draft: true }).reason, 'draft', 'every older condition still holds it')
assert.match(planFix({ listed: SOUND_FIX, judge: '// a panel without the text' }).reason, /judge panel does not read it yet/, 'the hold is back the moment the text is gone')
assert.ok(readFileSync(join(HARNESS, 'scripts/judge.mjs'), 'utf8').includes(FIX_MARK))
const holdsFor = (listed, reason, why) => { const p = planFix({ listed }); assert.equal(p.action, 'hold', why); assert.match(p.reason, reason, why) }
for (const [why, [reason, listed]] of Object.entries({
  'no list was given': [/did not list/, undefined], 'the list is empty': [/did not list/, []],
  'it changes the contract': [/contract\/x\.md/, [...SOUND_FIX, { filename: 'contract/x.md', status: 'modified', additions: 1, changes: 1, patch: '@@ -1 +1 @@\n+x' }]],
  'it moves a file out of the canon': [/skills\/x\/SKILL\.md/, [...SOUND_FIX, { filename: 'docs/x.md', previous_filename: 'skills/x/SKILL.md', status: 'renamed', additions: 0, changes: 0 }]],
  'it changes the panel': [/helps to judge/, [...SOUND_FIX, { filename: 'scripts/judge.mjs', status: 'modified', additions: 1, changes: 1, patch: '@@ -1 +1 @@\n+x' }]],
  'it changes what this program loads': [/helps to judge/, [...SOUND_FIX, { filename: 'scripts/render.mjs', status: 'modified', additions: 1, changes: 1, patch: '@@ -1 +1 @@\n+x' }]],
  'it changes no test': [/no test file/, SOUND_FIX.slice(0, 1)],
  'its test only lost lines': [/no test file/, [SOUND_FIX[0], { ...SOUND_FIX[1], additions: 0, changes: 3, patch: '@@ -1,3 +1 @@\n-a\n-b\n-c' }]],
  'its test was only renamed': [/removes, renames or moves a file/, [SOUND_FIX[0], { filename: 'scripts/test-new.mjs', previous_filename: 'scripts/test-observe.mjs', status: 'renamed', additions: 0, changes: 0 }]],
  'its only test is removed': [/no test file/, [SOUND_FIX[0], { filename: 'scripts/test-observe.mjs', status: 'removed', additions: 0, changes: 9 }]],
  'GitHub shows no text for a file': [/could not be read/, [...SOUND_FIX, { filename: 'docs/big.md', status: 'added', additions: 90000, changes: 90000 }]],
  'it adds a secret': [/shaped like a secret/, [...SOUND_FIX, { filename: 'docs/x.md', status: 'added', additions: 1, changes: 1, patch: `@@ -0,0 +1 @@\n+${'ghp_' + 'a'.repeat(36)}` }]],
})) holdsFor(listed, reason, why)
assert.match(planFix({ listed: SOUND_FIX, modes: plain(SOUND_FIX).set('scripts/observe.mjs', '120000') }).reason, /a link/, 'a link in place of a file')
assert.match(planFix({ listed: SOUND_FIX, modes: null }).reason, /could not be read/, 'GitHub cut the list of file kinds short')
assert.match(planFix({ listed: SOUND_FIX, target: { base: 'claude/x', main: 'main' } }).reason, /main branch/, 'aimed at another branch')
assert.match(planFix({ listed: SOUND_FIX, target: undefined }).reason, /main branch/, 'nobody said where it is aimed')
assert.match(planFix({ listed: SOUND_FIX, count: undefined }).reason, /did not list every file/, 'GitHub gave no count')
assert.match(planFix({ listed: SOUND_FIX, count: 3 }).reason, /did not list every file/)
assert.equal(sessionPlan({ mergeable: 'clean', head: 'h', ref: FIX }).action, 'hold', 'a caller that forgets the files holds the fix')
for (const ref of ['auditor/2026-12-20-blind-spot', 'claude/auditor/fix-7', undefined]) assert.equal(sessionPlan({ mergeable: 'clean', head: 'h', ref }).action, 'merge', `${ref} is no code fix by internal-auditor`)

// The kinds of files come from GitHub's own tree. A tree it cut short says nothing.
{
  const gh = new Gh('invented', { owner: OWNER })
  const answer = (truncated) => { gh.req = async (method, path) => { assert.equal(`${method} ${path}`, `GET /repos/${OWNER}/ai-harness/git/trees/h1?recursive=1`); return { truncated, tree: [{ path: 'scripts/x', mode: '120000' }] } } }
  answer(false); assert.equal((await gh.fileModes('ai-harness', 'h1')).get('scripts/x'), '120000')
  answer(true); assert.equal(await gh.fileModes('ai-harness', 'h1'), null)
}

const run = (name, conclusion, status = 'completed') => ({ name, status, conclusion })
assert.equal(checksGreen({ runs: [run('closeout', 'success'), run('typecheck', 'skipped')], statuses: { vercel: 'success' } }, ['closeout']).green, true)
assert.deepEqual(checksGreen({ runs: [run('typecheck', 'failure')] }).failing, ['typecheck'])
assert.equal(checksGreen({ runs: [run('closeout', null, 'in_progress')] }).green, false)
assert.equal(checksGreen({ runs: [run('closeout', 'success')] }, ['operating-context']).green, false, 'a required check that never ran is not green')
assert.equal(checksGreen({ runs: [run('closeout', 'success'), run(SELF_CHECK, null, 'in_progress')] }, ['closeout']).green, true, 'the merger never waits for its own job')
assert.deepEqual(checksGreen({ runs: [], statuses: { 'harness/judge': 'error' } }).failing, ['harness/judge'])

const T = 'AGENTS.md'
assert.equal(canonPlan({ baseText: 'w', headText: 'w', files: [T], target: T, wanted: 'w' }).action, 'close', 'base already current: replaced')
assert.equal(canonPlan({ baseText: 'a', headText: 'w', files: [T, 'src/x.ts'], target: T, wanted: 'w' }).action, 'hold', 'another file on the branch is never merged or rebuilt')
assert.equal(canonPlan({ baseText: 'a', headText: 'old', files: [T], target: T, wanted: 'w' }).action, 'rebuild')
assert.equal(canonPlan({ baseText: 'a', headText: 'w', files: [T], target: T, wanted: 'w', mergeable: 'dirty' }).action, 'rebuild')
assert.equal(canonPlan({ baseText: 'a', headText: 'w', files: [T], target: T, wanted: 'w', mergeable: 'behind' }).action, 'rebuild')
assert.equal(canonPlan({ baseText: 'a', headText: 'w', files: [T], target: T, wanted: 'w', mergeable: 'clean' }).action, 'merge')

const M = ['state/deployments/lorimer.json', 'state/canaries/x.json', 'state/machine-runs/r.json', 'brain/usage.jsonl']
// A canon sync requires operating-context only where the base runs it; elsewhere it waits ten minutes for its own checks.
assert.deepEqual(canonGate({ runsContext: true, openedAt: '2026-11-14T22:19:00Z', now: Date.parse('2026-11-14T22:19:30Z') }), { required: ['operating-context'], settled: true })
assert.deepEqual(canonGate({ runsContext: false, openedAt: '2026-11-14T22:19:00Z', now: Date.parse('2026-11-14T22:19:30Z') }), { required: [], settled: false }, 'too new to trust an empty check list')
assert.deepEqual(canonGate({ runsContext: false, openedAt: '2026-11-14T22:19:00Z', now: Date.parse('2026-11-14T22:19:00Z') + SETTLE_MS }), { required: [], settled: true })
assert.equal(machinePlan({ files: M, mergeable: 'clean' }).action, 'merge')
assert.equal(machinePlan({ files: [...M, 'scripts/x.mjs'], mergeable: 'clean' }).action, 'hold', 'evidence that touches code is a person\'s to merge')
assert.equal(machinePlan({ files: ['state/skill-registry.yaml'], mergeable: 'clean' }).action, 'hold')
assert.equal(machinePlan({ files: M, mergeable: 'dirty', newer: true }).action, 'close')
assert.equal(machinePlan({ files: M, mergeable: 'dirty', newer: false }).action, 'hold')
assert.equal(machinePlan({ files: M, mergeable: 'behind' }).action, 'update-branch')

assert.equal(stewardPlan({ ref: 'steward/2026-10-23', commits: [{ sha: 'abcdef12', subject: 'docs(steward): 2026-10-24 re-stamp', date: '2026-10-24' }] }).action, 'close')
assert.equal(stewardPlan({ ref: 'steward/2026-10-23', commits: [{ sha: 'abcdef12', subject: 'docs(steward): 2026-10-23 same day', date: '2026-10-23' }] }).action, 'none')
assert.equal(stewardPlan({ ref: 'steward/2026-10-23', commits: [{ sha: 'abcdef12', subject: 'feat: product', date: '2026-10-25' }] }).action, 'none')

assert.equal(waitingBlocker([]), null); assert.deepEqual(waitingSection([]), [])
const row65 = { repo: 'heartside', number: 65, title: 'Fix things', url: 'https://example.com/65', age_days: 3, mergeable: 'dirty', failing: [], label: null }
assert.equal(waitingBlocker([row65]), null, 'one that conflicts is repaired without Krish')
assert.match(waitingSection([row65]).join('\n'), /heartside#65\]\(https:\/\/example\.com\/65\) Fix things, open for 3 days: it conflicts with the main branch\./)
const blocker = waitingBlocker([row65, { ...row65, number: 66, mergeable: 'clean', label: 'keep' }])
assert.equal(blocker.title, '1 pull request is held by the label keep'); assert.match(blocker.detail, /heartside#66/); assert.doesNotMatch(blocker.detail, /#65/)
// The label is read from the pull request, and `keep` counts even beside another one.
assert.equal(heldBy({ labels: [{ name: 'wip' }, { name: 'Keep' }] }), 'keep'); assert.equal(heldBy({ labels: [{ name: 'wip' }] }), 'wip'); assert.equal(heldBy({ labels: [{ name: 'auditor' }] }), null)

// against a fake
const heartside = fleet.repos.find((r) => r.name === 'heartside')
const harness = fleet.repos.find((r) => r.name === 'ai-harness')
assert.ok(heartside && harness)
assert.ok(targets(fleet).some((r) => r.name === 'ai-harness') && !targets(fleet).some((r) => r.name === 'mindmake'), 'the merger covers what the sync covers, and never mindmake')
const BASE_TEXT = '# AGENTS.md\n\nThe repository\'s own words.\n'
const WANTED = splice(BASE_TEXT, blockFor(BASE_TEXT, heartside))

function fakeGh({ pulls = {}, files = {}, checks = {}, prFiles = {}, commits = {}, branches = {}, allPulls = {}, reviews = {}, changes = {} }) {
  const calls = []
  const key = (repo, n) => `${repo}#${n}`
  return {
    owner: OWNER, calls,
    async openPulls(repo) { return (pulls[repo] || []).filter((p) => p.state !== 'closed') },
    async defaultBranch() { return { branch: 'main' } },
    async headSha() { return 'base1' },
    async getPull(repo, n) { return (pulls[repo] || []).find((p) => p.number === n) },
    async getFile(repo, path, ref) { const t = files[`${repo}:${ref}:${path}`]; return t == null ? null : { text: t, sha: 'blob' } },
    async pullFiles(repo, n) { return prFiles[key(repo, n)] || [] },
    async pullChanges(repo, n) { return changes[key(repo, n)] || [] },
    async fileModes() { return plain(Object.values(changes).flat()) },
    async checksFor(repo, sha) { return checks[`${repo}:${sha}`] || { runs: [], statuses: {} } },
    async recentCommits(repo) { return commits[repo] || [] },
    async headMessage(repo, branch) { return `docs(steward): fallback for ${branch}\n\nGuard 1 failed: validator said X.` },
    async branchesWithPrefix(repo, prefix) { return (branches[repo] || []).filter((b) => b.startsWith(prefix)) },
    async listPulls(repo, { head }) { return (allPulls[repo] || []).filter((p) => p.head?.ref === head) },
    async openPull(repo, opts) { calls.push(['open', repo, opts]); return { number: 999, html_url: `https://github.com/${OWNER}/${repo}/pull/999` } },
    async rebuildBranch(...a) { calls.push(['rebuild', ...a]); return { sha: 'rebuilt' } },
    async updateBranch(...a) { calls.push(['update-branch', ...a]) },
    async mergePull(repo, n, opts) { calls.push(['merge', repo, n, opts]); files[`${repo}:merged-${n}:${Object.keys(files).find((k) => k.startsWith(`${repo}:${opts.sha}:`))?.split(':')[2]}`] = undefined; return { merged: true, sha: `merged-${n}` } },
    async comment(...a) { calls.push(['comment', ...a]) },
    async pullReviews(repo, n) { return reviews[key(repo, n)] || [] },
    async closePull(repo, n) { calls.push(['close', repo, n]); const p = pulls[repo].find((x) => x.number === n); p.state = 'closed' },
  }
}
const open = (repo, number, ref, extra = {}) => ({ number, title: `t${number}`, html_url: `https://github.com/${OWNER}/${repo}/pull/${number}`, state: 'open', mergeable_state: 'clean', head: { ref, sha: `head${number}`, repo: { full_name: `${OWNER}/${repo}` } }, base: { ref: 'main', repo: { full_name: `${OWNER}/${repo}`, default_branch: 'main' } }, user: { login: OWNER }, created_at: '2026-10-26T00:00:00Z', ...extra })
const GREEN_CANON = { runs: [run('operating-context', 'success'), run('closeout', 'success')] }

// A green canon sync merges at the head it checked, and is read back from main.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:base1:${CONTEXT_WORKFLOW}`]: 'on: pull_request', [`heartside:head58:${T}`]: WANTED, [`heartside:merged-58:${T}`]: WANTED }
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync'), open('heartside', 65, 'claude/acceptance-fixes')] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': GREEN_CANON, 'heartside:head65': { runs: [run('closeout', 'failure')] } } })
  gh.mergePull = async (repo, n, opts) => { gh.calls.push(['merge', repo, n, opts]); return { merged: true, sha: `merged-${n}` } }
  const r = new BotPrs(gh, { fleet, now: NOW })
  await r.repo(heartside)
  const merges = gh.calls.filter((c) => c[0] === 'merge')
  assert.equal(merges.length, 1, 'only the bot pull request merges'); assert.equal(merges[0][2], 58); assert.equal(merges[0][3].sha, 'head58', 'the merge names the head that was checked')
  assert.match(merges[0][3].title, /^docs\(canon\): sync the canon block to \S+ \(#58\)$/)
  assert.equal(r.results.find((x) => x.number === 58).action, 'merged')
  assert.deepEqual(r.waiting.map((w) => [w.number, w.failing]), [[65, ['closeout']]], 'the person\'s pull request is listed, never merged')
}

// Where the base runs the context workflow, a canon sync with no operating-context run waits for it.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:base1:${CONTEXT_WORKFLOW}`]: 'on: pull_request', [`heartside:head58:${T}`]: WANTED }
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': { runs: [run('closeout', 'success')] } } })
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(heartside)
  assert.equal(gh.calls.filter((c) => c[0] === 'merge').length, 0); assert.equal(r.results[0].action, 'await-checks'); assert.match(r.results[0].reason, /operating-context/)
}

// Where the base runs no context workflow (a repository the publisher does not administer), its own green checks are enough once it has settled,
// and a pull request opened a moment ago never merges on an empty check list.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:head58:${T}`]: WANTED, [`heartside:merged-58:${T}`]: WANTED }
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': { runs: [run('guard', 'success')] } } })
  gh.mergePull = async (repo, n, opts) => { gh.calls.push(['merge', repo, n, opts]); return { merged: true, sha: `merged-${n}` } }
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(heartside)
  assert.equal(r.results[0].action, 'merged', 'no operating-context is required where the repository runs none')
  const fresh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync', { created_at: new Date(NOW - 60000).toISOString() })] }, files, prFiles: { 'heartside#58': [T] } })
  const r2 = new BotPrs(fresh, { fleet, now: NOW }); await r2.repo(heartside)
  assert.equal(fresh.calls.filter((c) => c[0] === 'merge').length, 0, 'an empty check list a minute after opening is not green')
  assert.equal(r2.results[0].action, 'await-checks'); assert.match(r2.results[0].reason, /^settling/); assert.equal(r2.awaiting.length, 1)
}

// A read-back that disagrees with what was checked is an error, not a success.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:head58:${T}`]: WANTED, [`heartside:merged-58:${T}`]: BASE_TEXT }
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': GREEN_CANON } })
  gh.mergePull = async () => ({ merged: true, sha: 'merged-58' })
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(heartside)
  assert.equal(r.results[0].action, 'error'); assert.equal(r.results[0].reason, 'readback-mismatch')
}

// Red checks hold it and list it; pending checks wait; a stale head is rebuilt on base.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:head58:${T}`]: WANTED }
  const red = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': { runs: [run('operating-context', 'success'), run('typecheck', 'failure')] } } })
  const r1 = new BotPrs(red, { fleet, now: NOW }); await r1.repo(heartside)
  assert.equal(red.calls.filter((c) => c[0] === 'merge').length, 0); assert.match(r1.results[0].reason, /typecheck/); assert.equal(r1.waiting[0].held, 'checks-failing')
  const pending = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': { runs: [run('operating-context', null, 'queued')] } } })
  const r2 = new BotPrs(pending, { fleet, now: NOW }); await r2.repo(heartside)
  assert.equal(r2.results[0].action, 'await-checks'); assert.equal(r2.awaiting.length, 1)
  const stale = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files: { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:head58:${T}`]: 'an older render' }, prFiles: { 'heartside#58': [T] } })
  const r3 = new BotPrs(stale, { fleet, now: NOW }); await r3.repo(heartside)
  const rebuild = stale.calls.find((c) => c[0] === 'rebuild')
  assert.deepEqual(rebuild.slice(1, 5), ['heartside', 'harness/canon-sync', 'base1', { [T]: WANTED }], 'one commit on the current base carrying exactly the wanted file')
  assert.equal(stale.calls.filter((c) => c[0] === 'merge').length, 0, 'a rebuilt head waits for its own checks')
}

// The hold label covers the harness's own pull requests in other repositories too.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:head58:${T}`]: WANTED }
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync', { labels: [{ name: 'keep' }] })] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': GREEN_CANON } })
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(heartside)
  assert.equal(gh.calls.filter((c) => c[0] === 'merge').length, 0); assert.equal(r.results[0].reason, 'labelled keep')
}

// A branch someone added files to is held, never merged or rebuilt; a base that is already current closes it.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:head58:${T}`]: WANTED }
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T, 'src/app.ts'] }, checks: { 'heartside:head58': GREEN_CANON } })
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(heartside)
  assert.equal(gh.calls.length, 0); assert.equal(r.waiting[0].held, 'branch-has-other-files')
  const done = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files: { [`heartside:base1:${T}`]: WANTED, [`heartside:head58:${T}`]: WANTED }, prFiles: { 'heartside#58': [T] } })
  await new BotPrs(done, { fleet, now: NOW }).repo(heartside)
  assert.deepEqual(done.calls.map((c) => c[0]), ['comment', 'close'], 'a replaced sync says why, then closes')
  assert.match(done.calls[0][3], /Ruling, Krish, 2026-10-28/)
}

// Machine evidence: green and records-only merges; anything else is held; a conflicting older one closes when a newer one is open.
{
  const MR = 'machine-sync/lorimer/v2026.10.27.2-1'
  const files = { 'ai-harness:head7:state/deployments/lorimer.json': '{"ok":true}\n', 'ai-harness:merged-7:state/deployments/lorimer.json': '{"ok":true}\n' }
  const gh = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 7, MR)] }, files, prFiles: { 'ai-harness#7': ['state/deployments/lorimer.json'] }, checks: { 'ai-harness:head7': { runs: [run('closeout', 'success'), run('surfaces', 'success'), run(SELF_CHECK, null, 'in_progress')] } } })
  gh.mergePull = async (repo, n, opts) => { gh.calls.push(['merge', repo, n, opts]); return { merged: true, sha: `merged-${n}` } }
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(harness)
  assert.equal(r.results[0].action, 'merged'); assert.equal(gh.calls.find((c) => c[0] === 'merge')[3].sha, 'head7')
  const code = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 8, MR)] }, prFiles: { 'ai-harness#8': ['state/deployments/lorimer.json', 'scripts/sync.mjs'] } })
  const r2 = new BotPrs(code, { fleet, now: NOW }); await r2.repo(harness)
  assert.equal(code.calls.length, 0); assert.equal(r2.results[0].reason, 'not-only-machine-records')
  const older = open('ai-harness', 9, 'machine-sync/lorimer/v1-1', { mergeable_state: 'dirty', created_at: '2026-10-20T00:00:00Z' })
  const newer = open('ai-harness', 10, 'machine-sync/lorimer/v1-2', { mergeable_state: 'dirty', created_at: '2026-10-21T00:00:00Z' })
  const both = fakeGh({ pulls: { 'ai-harness': [older, newer] }, prFiles: { 'ai-harness#9': ['state/deployments/lorimer.json'], 'ai-harness#10': ['state/deployments/lorimer.json'] } })
  const r3 = new BotPrs(both, { fleet, now: NOW }); await r3.repo(harness)
  assert.deepEqual(both.calls.filter((c) => c[0] === 'close').map((c) => c[2]), [9], 'the older conflicting evidence closes; the newer one waits for a person')
  assert.equal(r3.results.find((x) => x.number === 10).reason, 'conflict')
}

// A session pull request in ai-harness merges at the checked head once closeout, the build and the judge panel are green,
// with GitHub writing the squash body so its Ruling lines survive; red, unjudged or asked-to-change ones wait.
{
  const S = 'claude/skill-curator-batch-3', F = 'skills/krish-voice/references/humour.md'
  const GREEN_SESSION = { runs: [...SESSION_CHECKS.map((n) => run(n, 'success')), run('surfaces', 'success'), run(SELF_CHECK, null, 'in_progress')] }
  const files = { [`ai-harness:head20:${F}`]: 'new\n', [`ai-harness:merged-20:${F}`]: 'new\n' }
  const gh = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 20, S)] }, files, prFiles: { 'ai-harness#20': [F] }, checks: { 'ai-harness:head20': GREEN_SESSION }, reviews: { 'ai-harness#20': [{ user: 'github-actions[bot]', state: 'CHANGES_REQUESTED', commit_id: 'older' }] } })
  gh.mergePull = async (repo, n, opts) => { gh.calls.push(['merge', repo, n, opts]); return { merged: true, sha: `merged-${n}` } }
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(harness)
  const m = gh.calls.find((c) => c[0] === 'merge')
  assert.equal(r.results[0].action, 'merged'); assert.equal(m[3].sha, 'head20'); assert.equal(m[3].message, null, 'GitHub writes the body from the commits'); assert.equal(m[3].title, 't20 (#20)')
  const red = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 21, S)] }, prFiles: { 'ai-harness#21': [F] }, checks: { 'ai-harness:head21': { runs: [...SESSION_CHECKS.filter((n) => n !== 'judge').map((n) => run(n, 'success')), run('judge', 'failure')] } } })
  const r2 = new BotPrs(red, { fleet, now: NOW }); await r2.repo(harness)
  assert.equal(red.calls.filter((c) => c[0] === 'merge').length, 0); assert.match(r2.results[0].reason, /judge/, 'a blocking judge panel holds it')
  const unjudged = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 22, S)] }, prFiles: { 'ai-harness#22': [F] }, checks: { 'ai-harness:head22': { runs: [run('closeout', 'success'), run('validate-and-repeat-build', 'success')] } } })
  const r3 = new BotPrs(unjudged, { fleet, now: NOW }); await r3.repo(harness)
  assert.equal(r3.results[0].action, 'await-checks'); assert.match(r3.results[0].reason, /judge/, 'never merged before the judge panel has run')
  const asked = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 23, S)] }, prFiles: { 'ai-harness#23': [F] }, checks: { 'ai-harness:head23': GREEN_SESSION }, reviews: { 'ai-harness#23': [{ user: 'krishanraja', state: 'CHANGES_REQUESTED', commit_id: 'head23' }] } })
  const r4 = new BotPrs(asked, { fleet, now: NOW }); await r4.repo(harness)
  assert.equal(asked.calls.length, 0); assert.match(r4.waiting[0].held, /changes requested/)
  // A hold label stops a green, judged pull request, whatever its case; any other label does not (2026-12-22).
  for (const label of [...HOLD_LABELS, 'Keep']) {
    const kept = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 25, S, { labels: [{ name: 'docs' }, { name: label }] })] }, prFiles: { 'ai-harness#25': [F] }, checks: { 'ai-harness:head25': GREEN_SESSION } })
    const r6 = new BotPrs(kept, { fleet, now: NOW }); await r6.repo(harness)
    assert.equal(kept.calls.length, 0, `${label} holds it`); assert.equal(r6.waiting[0].held, `label ${label.toLowerCase()}`); assert.equal(r6.awaiting.length, 0, 'and the wait loop does not come back for it')
  }
  const plain = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 26, S, { labels: [{ name: 'needs-krish' }] })] }, prFiles: { 'ai-harness#26': [F] }, checks: { 'ai-harness:head26': GREEN_SESSION } })
  await new BotPrs(plain, { fleet, now: NOW }).repo(harness)
  assert.equal(plain.calls.filter((c) => c[0] === 'merge').length, 1, 'a label that is not a hold merges as before')
  const someone = fakeGh({ pulls: { 'ai-harness': [open('ai-harness', 24, S, { user: { login: 'someone-else' } })] }, checks: { 'ai-harness:head24': GREEN_SESSION } })
  const r5 = new BotPrs(someone, { fleet, now: NOW }); await r5.repo(harness)
  assert.equal(someone.calls.filter((c) => c[0] === 'merge').length, 0, 'another person\'s pull request is never merged'); assert.equal(r5.waiting[0].number, 24)
}

// A docs steward fallback closes once a later steward run landed; a person's pull request never does.
{
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 3, 'steward/2026-10-23'), open('heartside', 4, 'steward/2026-10-28')] }, commits: { heartside: [{ sha: 'abc1234def', subject: 'docs(steward): 2026-10-27 re-stamp head', date: '2026-10-27' }] } })
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(heartside)
  assert.deepEqual(gh.calls.filter((c) => c[0] === 'close').map((c) => c[2]), [3])
  assert.equal(r.waiting.map((w) => w.number).includes(4), true, 'a fallback with no later run waits on Krish')
}

// Orphan steward fallback branches: the newest gets a pull request, older ones are only reported.
assert.deepEqual(orphanPlan({ orphans: ['steward/2026-10-19', 'steward/2026-10-29', 'steward/2026-10-27-b'], commits: [] }), { open: 'steward/2026-10-29', superseded: ['steward/2026-10-19', 'steward/2026-10-27-b'] })
assert.deepEqual(orphanPlan({ orphans: ['steward/2026-10-27'], commits: [{ sha: 'abcdef12', subject: 'docs(steward): 2026-10-28 re-stamp', date: '2026-10-28' }] }), { open: null, superseded: ['steward/2026-10-27'] }, 'a later steward commit replaces even the newest')
assert.deepEqual(orphanPlan({ orphans: [], commits: [] }), { open: null, superseded: [] })
// The 2026-10-29 regression: an older orphan is never opened while a newer fallback branch, with a pull request, exists.
assert.deepEqual(orphanPlan({ orphans: ['steward/2026-10-25', 'steward/2026-10-27'], branches: ['steward/2026-10-25', 'steward/2026-10-27', 'steward/2026-10-29', 'steward/2026-10-30'], commits: [] }), { open: null, superseded: ['steward/2026-10-25', 'steward/2026-10-27'] })
{
  const gh = fakeGh({ pulls: { 'content-engine': [] }, branches: { 'content-engine': ['steward/2026-10-19', 'steward/2026-10-29', 'steward/2026-10-27-b', 'claude/x'] }, allPulls: { 'content-engine': [{ number: 5, head: { ref: 'steward/2026-10-19' } }] } })
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(fleet.repos.find((x) => x.name === 'content-engine'))
  const opened = gh.calls.filter((c) => c[0] === 'open')
  assert.equal(opened.length, 1, 'one pull request, for the newest orphan only')
  assert.equal(opened[0][2].head, 'steward/2026-10-29'); assert.match(opened[0][2].title, /^docs\(steward\): 2026-10-29 needs review$/)
  assert.match(opened[0][2].body, /> Guard 1 failed: validator said X\./, 'the steward\'s own reason travels into the pull request')
  assert.deepEqual(r.results.filter((x) => x.action === 'orphan-superseded').map((x) => x.reason), ['steward/2026-10-27-b'], 'a branch that already had a pull request is not an orphan')
  assert.equal(gh.calls.filter((c) => c[0] !== 'open').length, 0, 'nothing is deleted or closed')
}

// The wait loop merges what turns green, and stops at its deadline.
{
  const files = { [`heartside:base1:${T}`]: BASE_TEXT, [`heartside:head58:${T}`]: WANTED, [`heartside:merged-58:${T}`]: WANTED }
  const checks = { 'heartside:head58': { runs: [run('operating-context', null, 'in_progress')] } }
  const gh = fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T] }, checks })
  gh.mergePull = async (repo, n, opts) => { gh.calls.push(['merge', repo, n, opts]); return { merged: true, sha: `merged-${n}` } }
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(heartside)
  assert.equal(r.awaiting.length, 1)
  await r.drain(60, { every: 0, sleep: async () => { checks['heartside:head58'] = GREEN_CANON } })
  assert.equal(r.results.filter((x) => x.number === 58).map((x) => x.action).join(), 'merged', 'one row per pull request, the latest outcome')
  const stuck = new BotPrs(fakeGh({ pulls: { heartside: [open('heartside', 58, 'harness/canon-sync')] }, files, prFiles: { 'heartside#58': [T] }, checks: { 'heartside:head58': { runs: [run('operating-context', null, 'queued')] } } }), { fleet, now: NOW })
  await stuck.repo(heartside)
  await stuck.drain(0)
  assert.equal(stuck.awaiting.length, 1, 'no time, no waiting')
}

// A code fix by internal-auditor merges beside a session's own pull request once the panel measured it, and is held in every other case.
{
  const green = { runs: SESSION_CHECKS.map((n) => run(n, 'success')) }, measured = { ...green, statuses: { [PANEL_STATUS]: 'success' } }
  const crossing = [...SOUND_FIX, { filename: 'brain/rules.yaml', status: 'modified', changes: 1, patch: '@@ -1 +1 @@\n+x', additions: 1 }]
  const pulls = { 'ai-harness': [
    open('ai-harness', 70, FIX, { changed_files: 2 }), open('ai-harness', 71, 'claude/work'), open('ai-harness', 72, 'auditor/fix-8', { changed_files: 2 }), open('ai-harness', 73, 'auditor/fix-9', { changed_files: 3 }),
    open('ai-harness', 74, 'auditor/fix-10', { changed_files: 2, user: { login: 'someone-else' } }), open('ai-harness', 75, 'auditor/fix-11', { changed_files: 2, labels: [{ name: 'keep' }] }), open('ai-harness', 76, 'auditor/fix-12', { changed_files: 2 }),
    open('ai-harness', 77, 'auditor/fix-13', { changed_files: 2, base: { ref: 'claude/x', repo: { full_name: `${OWNER}/ai-harness`, default_branch: 'main' } } }),
  ] }
  const checks = { 'ai-harness:head70': measured, 'ai-harness:head71': green, 'ai-harness:head72': green, 'ai-harness:head73': measured, 'ai-harness:head74': measured, 'ai-harness:head75': measured, 'ai-harness:head77': measured,
    'ai-harness:head76': { runs: SESSION_CHECKS.map((n) => run(n, n === 'judge' ? 'failure' : 'success')), statuses: { [PANEL_STATUS]: 'failure' } } }
  const changes = Object.fromEntries([70, 72, 74, 75, 76, 77].map((n) => [`ai-harness#${n}`, SOUND_FIX]).concat([['ai-harness#73', crossing]]))
  const gh = fakeGh({ pulls, checks, changes })
  const r = new BotPrs(gh, { fleet, now: NOW }); await r.repo(harness)
  assert.deepEqual(gh.calls.filter((c) => c[0] === 'merge').map((c) => [c[2], c[3].sha]), [[70, 'head70'], [71, 'head71']])
  const row = (n) => r.results.find((x) => x.number === n)
  assert.equal(row(72).action, 'await-checks'); assert.match(row(72).reason, /harness\/judge/, 'a green judge check that read nothing is not enough')
  assert.match(row(73).reason, /brain\/rules\.yaml/, 'every check passed and the merge program still refuses it')
  assert.equal(row(74), undefined, 'only the fleet owner\'s own pull request'); assert.equal(row(75).reason, 'labelled keep'); assert.match(row(76).reason, /checks failing: judge/); assert.match(row(77).reason, /main branch/)
  const waiting = await waitingOnKrish(gh, { ...fleet, repos: [harness] }, { now: NOW })
  const digest = waitingSection(waiting.filter((w) => [72, 73].includes(w.number))).join('\n')
  assert.match(digest, /#72[^\n]*held: [^\n]*has not passed/); assert.match(digest, /#73[^\n]*held: .*fixed check refuses/, 'the digest never calls either ready')
  const asked = waitingBlocker(waiting)
  assert.match(asked.detail, /#75\]/, 'the one the label keep holds is asked about'); assert.doesNotMatch(asked.detail, /#7[0-4]\]|#7[67]\]/, 'and no other')
}

{
  // A dead credential: every repository is named, none reads as quiet, and one bad repository never stops the rest.
  const refused = fakeGh({})
  refused.openPulls = async () => { throw Object.assign(new Error('Bad credentials'), { status: 401 }) }
  const r = new BotPrs(refused, { fleet, now: NOW })
  const unread = await sweep(r, [{ name: 'heartside' }, { name: 'legibility' }])
  assert.deepEqual(unread, [{ repo: 'heartside', reason: 'github-401' }, { repo: 'legibility', reason: 'github-401' }])
  assert.match(failures(r.report(), unread)[0], /^heartside could not be read \(github-401\)/)
  assert.equal(failures(r.report(), unread).length, 2)
  const one = fakeGh({})
  const real = one.openPulls.bind(one)
  one.openPulls = async (n) => { if (n === 'heartside') throw Object.assign(new Error('gone'), { status: 404 }); return real(n) }
  const partial = new BotPrs(one, { fleet, now: NOW })
  assert.deepEqual((await sweep(partial, [{ name: 'heartside' }, { name: 'legibility' }])).map((u) => u.repo), ['heartside'])
  // A merge GitHub did not confirm fails the run too; a clean run has nothing to say.
  assert.deepEqual(failures({ results: [{ repo: 'x', number: 4, kind: 'session', action: 'error', reason: 'merge-not-confirmed' }, { repo: 'x', number: 5, kind: 'session', action: 'merged' }] }, []), ['x#4 session: merge-not-confirmed'])
  assert.deepEqual(failures({ results: [{ repo: 'x', number: 5, kind: 'session', action: 'hold', reason: 'draft' }] }, []), [])
}

console.log('BOT PR MERGER OK: kinds, checks, canon, machine evidence and steward plans, orphan fallbacks, merge at the checked head with read-back, holds, closes and the wait loop')

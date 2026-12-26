#!/usr/bin/env node
/**
 * Proves the canon sync skips a repository marked `canon_sync: false`.
 *
 * Krish closed the canon pull request on the mindmake repository and ruled on
 * 2026-10-06 that it stays out of the rollout. Before this flag existed the
 * reconciler would still classify mindmake as `canon-moved` whenever a release
 * moved the stamp, and reopen a stamp-only pull request there every night.
 *
 * The proof runs the real reconciler, not a copy of its logic, with fetch
 * replaced by a function that throws. Any request at all becomes an error row
 * and a non-zero exit. A positive control runs the same stub against a synced
 * repository and must hit the network, so the stub cannot pass by accident.
 *
 * Dependency-free, no credential, no network.
 */

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseYaml } from './lib/yaml.mjs'
import { isCanonSynced, canonSyncRepos, canonExcludedRepos, canonSyncProblems } from './lib/fleet.mjs'
import { blockFor, renderBlock, inspect, splice } from './render.mjs'

const HARNESS = resolve(fileURLToPath(import.meta.url), '../..')
const fleet = parseYaml(readFileSync(join(HARNESS, 'state/fleet.yaml'), 'utf8'))
const names = (rows) => rows.map((r) => r.name)

// the live fleet configuration
const mindmake = fleet.repos.find((r) => r.name === 'mindmake')
assert(mindmake, 'mindmake must stay in state/fleet.yaml for parity with the docs steward fleet')
assert.equal(mindmake.canon_sync, false, 'mindmake must carry canon_sync: false')
assert(String(mindmake.canon_sync_reason || '').includes('Ruling (Krish, 2026-10-06)'), 'the exclusion must cite the ruling')
assert(!names(canonSyncRepos(fleet)).includes('mindmake'), 'mindmake must not be a sync target')
// Krish's exclusions, each by his ruling: mindmake (2026-10-06); OLD-ctrl-mindmake (the mm-ctrl entry), contentarchives
// and the dormant fractionl-circle (2026-11-24). No other repository is out of the rollout.
assert.deepEqual(names(canonExcludedRepos(fleet)).sort(), ['contentarchives', 'fractionl-circle', 'mindmake', 'mm-ctrl'], 'only the repositories Krish ruled out are excluded')
for (const r of canonExcludedRepos(fleet)) assert.match(String(r.canon_sync_reason || ''), /Ruling \(Krish, \d{4}-\d{2}-\d{2}\)/, `${r.name}'s exclusion must cite his ruling`)
assert(names(canonSyncRepos(fleet)).includes('ai-harness'), 'the canon repository is never exempt from its own treatment')
assert.deepEqual(canonSyncProblems(fleet), [], 'the live flags are well formed')

// the flag fails closed
assert.equal(isCanonSynced({ name: 'a' }), true, 'no flag means synced')
assert.equal(isCanonSynced({ name: 'a', canon_sync: true }), true)
assert.equal(isCanonSynced({ name: 'a', canon_sync: 'no' }), true, 'only the boolean false excludes')
assert.equal(isCanonSynced({ name: 'a', canon_sync: false }), false)
assert.equal(canonSyncProblems({ repos: [{ name: 'a', canon_sync: 'no' }] }).length, 1, 'a non-boolean flag is a validator failure')
assert.equal(canonSyncProblems({ repos: [{ name: 'a', canon_sync: false }] }).length, 1, 'an exclusion with no reason is a validator failure')
assert.deepEqual(canonSyncProblems({ repos: [{ name: 'a', canon_sync: false, canon_sync_reason: 'Ruling' }] }), [])

// the real reconciler, no network
const NO_NETWORK = 'data:text/javascript,globalThis.fetch=async()=>{throw new Error("network blocked by test-canon-sync")}'
const run = (...args) => spawnSync(process.execPath, ['--import', NO_NETWORK, join(HARNESS, 'scripts/reconcile.mjs'), ...args], {
  cwd: HARNESS,
  encoding: 'utf8',
  env: { ...process.env, FLEET_TOKEN: 'test-placeholder-not-a-credential', GITHUB_TOKEN: '' },
})

const plan = run('--list-targets')
assert.equal(plan.status, 0, plan.stderr)
assert.match(plan.stdout, /^excluded mindmake$/m, 'the plan lists mindmake as excluded')
assert.doesNotMatch(plan.stdout, /^sync +mindmake$/m, 'the plan never lists mindmake as a sync target')

// A full (non dry) run scoped to mindmake: the path that opens pull requests.
const skipped = run('--repo', 'mindmake')
assert.equal(skipped.status, 0, `reconciling mindmake must make no request at all:\n${skipped.stdout}\n${skipped.stderr}`)
assert.match(skipped.stdout, /\| mindmake \| `excluded` \|/, 'the report names mindmake as excluded')
assert.doesNotMatch(skipped.stdout, /network blocked/, 'no request was attempted for mindmake')
assert.match(skipped.stdout, /Summary: excluded=1\b/, 'exactly one row, and it is the exclusion')

// Positive control: a synced repository does reach for the network, so the
// stub above is live and the skip is real rather than a quiet no-op.
const control = run('--repo', 'control-center', '--dry-run')
assert.notEqual(control.status, 0, 'a synced repository must attempt a request under the stub')
assert.match(control.stdout, /network blocked by test-canon-sync/, 'the stub intercepted the synced repository')

// Every repository learns the two-way taste procedure from one canon line (krishanraja/inspirationhouse
// docs/TWO_WAY.md): read his approved taste, report his exact typed words, never act for him.
const canon = readFileSync(join(HARNESS, 'contract/templates/canon-block.md'), 'utf8')
assert.match(canon, /`get_approved_taste`/, 'the canon tells sessions to read his approved taste')
assert.match(canon, /exempt from the approval wall above \(Ruling, Krish, 2026-10-26: "reports to my taste ledger are exempt from the approval wall"\)/, 'the canon names the report as the approval wall\'s exemption, in his words')
assert.match(canon, /where the Control Center connector offers them/, 'the canon asks for the tools only where the connector offers them, with the skills\' copies otherwise')
assert.match(canon, /`report_to_taste_engine` with where and when he typed them/, 'the canon tells sessions to report his exact typed words with where and when')
assert.match(canon, /only as an observation\..*Never answer a card or approve a rule for him\./, 'the canon keeps everything else an observation and never acts for him')

// A settled proposal closes itself. The real reconciler against a small fake
// GitHub: `block` is what the repository holds, `issues` what is open.
const settle = (block, { broken = false } = {}) => {
  const fake = `
    const b64 = (s) => Buffer.from(s, 'utf8').toString('base64')
    const issues = [{ number: 6, title: 'Canon proposal: heartside-worker (both-moved)', html_url: 'u6' }, { number: 7, title: 'Canon proposal: heartside (both-moved)', html_url: 'u7' }]
    globalThis.fetch = async (url, init = {}) => {
      const path = String(url).replace('https://api.github.com', ''), method = init.method || 'GET'
      if (method !== 'GET') { console.log('WRITE ' + method + ' ' + path + ' ' + (init.body || '')); return new Response('{}', { status: 200 }) }
      if (path.includes('/contents/')) return ${broken} ? new Response('{"message":"bad gateway"}', { status: 502 }) : new Response(JSON.stringify({ type: 'file', sha: 's', content: b64(${JSON.stringify(block)}) }))
      if (path.includes('/ai-harness/issues')) return new Response(JSON.stringify(issues))
      return new Response(JSON.stringify({ default_branch: 'main', full_name: 'krishanraja/heartside' }))
    }`
  return spawnSync(process.execPath, ['--import', `data:text/javascript,${encodeURIComponent(fake)}`, join(HARNESS, 'scripts/reconcile.mjs'), '--repo', 'heartside'], {
    cwd: HARNESS, encoding: 'utf8', env: { ...process.env, FLEET_TOKEN: 'test-placeholder-not-a-credential', GITHUB_TOKEN: '', GITHUB_RUN_ID: '42' },
  })
}
const exactBlock = `# AGENTS.md\n\n${renderBlock(fleet.repos.find((r) => r.name === 'heartside'))}\n`
const settled = settle(exactBlock)
assert.equal(settled.status, 0, settled.stderr)
assert.match(settled.stdout, /WRITE PATCH \/repos\/krishanraja\/ai-harness\/issues\/7 .*"state":"closed"/, 'an exact block closes its own proposal')
assert.match(settled.stdout, /WRITE POST \/repos\/krishanraja\/ai-harness\/issues\/7\/comments .*run 42/, 'the closing line names the run')
assert.doesNotMatch(settled.stdout, /issues\/6/, 'another repository whose name starts the same keeps its own')
const edited = settle(exactBlock.replace('Nothing inside these', 'Nothing in these'))
assert.doesNotMatch(edited.stdout, /WRITE PATCH/, 'a block still edited in place keeps its proposal open')
const unread = settle(exactBlock, { broken: true })
assert.doesNotMatch(unread.stdout, /WRITE/, 'a repository that could not be read closes nothing')
assert.equal(unread.status, 1)

// A release that leaves the canon's wording alone opens no pull request anywhere.
// The body never names the release, and an unchanged body keeps its whole stamp:
// on 2026-10-28 every release had been rewriting the block in a dozen
// repositories for pull requests that only moved the release number.
assert.doesNotMatch(canon, /\{\{release\}\}/, 'the canon body never names the release')
const heartside = fleet.repos.find((r) => r.name === 'heartside')
const current = renderBlock(heartside, '2026-10-01')
const olderStamp = current.replace(/release=\S+/, 'release=v2026.01.01.1')
assert.equal(inspect(olderStamp).intact, true, 'the older stamp still verifies, because the body is the same')
const file = `# AGENTS.md\n\n${olderStamp}\n`
assert.equal(splice(file, blockFor(file, heartside, '2026-10-28')), file, 'a new release with the same wording changes not one byte')
const reworded = olderStamp.replace('Nothing inside these', 'Nothing in these')
const moved = splice(`# AGENTS.md\n\n${reworded}\n`, blockFor(`# AGENTS.md\n\n${reworded}\n`, heartside, '2026-10-28'))
assert.notEqual(moved, `# AGENTS.md\n\n${reworded}\n`, 'a block whose body no longer matches its stamp is still re-rendered')
// Sessions close out with a note folded into NOW.md, so pull requests never conflict over it.
assert.match(canon, /`now-notes\/YYYY-MM-DD-<slug>\.md`/, 'the canon tells sessions to close out with a note')

console.log('CANON SYNC TESTS PASSED: mindmake stays in the fleet, is excluded from the rollout, and the real reconciler makes no request for it; a synced repository still does')

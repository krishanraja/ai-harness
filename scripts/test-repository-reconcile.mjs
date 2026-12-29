#!/usr/bin/env node
import assert from 'node:assert/strict'
import { reconcileFleet, reconcileRepository, checksPassed, checksWaiting } from './reconcile-repository-admin.mjs'
import { rollbackFile, region } from './repository-admin.mjs'
import { Gh } from './lib/github.mjs'
const profile = { schema_version: 1, repository: 'content-engine', enabled: true, families: ['repository-administration'], source_revision: 'a'.repeat(40), context_path: 'docs/HARNESS_CONTEXT.md', entrypoints: { agents: 'AGENTS.md', claude: 'CLAUDE.md' }, bootstrap_limit_chars: 10000, sources: [{ path: 'README.md', role: 'orientation', label: 'Purpose' }], workflows: [] }
const source = { 'AGENTS.md': '# Human guidance\n', 'CLAUDE.md': null, 'README.md': 'System purpose.\n', 'docs/HARNESS_CONTEXT.md': null }
let calls = 0, mutations = 0, written = {}
const gh = {
  owner: 'krishanraja',
  defaultBranch: async () => { calls++; return { branch: 'main' } },
  headSha: async () => 'a'.repeat(40),
  getFile: async (repo, path, ref) => ({ text: ref === 'c'.repeat(40) ? written[path] ?? source[path] : source[path] }),
  findPull: async () => null,
  branchExists: async () => false,
  createBranch: async () => { mutations++ },
  commitFiles: async (repo, branch, base, files) => { mutations++; written = files; return { sha: 'c'.repeat(40) } },
  openPull: async () => { mutations++; return { number: 12 } },
}
assert.equal((await reconcileRepository({ profile: { ...profile, repository: 'mindmake' }, gh, history: [] })).status, 'excluded')
assert.equal(calls, 0)
assert.equal((await reconcileRepository({ profile, gh, history: [] })).status, 'planned')
assert.equal(mutations, 0)
const writtenResult = await reconcileRepository({ profile, gh, history: [], write: true })
assert.equal(writtenResult.status, 'pull-request')
assert.deepEqual(Object.keys(written).sort(), [".claude/hooks/harness-closeout.mjs", ".claude/settings.json", ".github/workflows/harness-repository-context.yml", "AGENTS.md", "CLAUDE.md", "docs/HARNESS_CONTEXT.md"])
assert.equal(mutations, 3)
const candidate=structuredClone(written)
const merging={...gh,
 findPull:async()=>({number:12,head:{sha:'c'.repeat(40)}}),
 checksFor:async()=>({runs:[{name:'operating-context',status:'completed',conclusion:'success'}],statuses:{}}),
 getFile:async(repo,path,ref)=>({text:['c'.repeat(40),'merged'].includes(ref)?candidate[path]??source[path]:source[path]}),
 req:async(method,path)=>path.endsWith('/files?per_page=100')?Object.keys(candidate).map(filename=>({filename})):method==='PUT'?{merged:true,sha:'merged'}:{head:{sha:'c'.repeat(40)},base:{ref:'main',sha:'older-main-before-unrelated-report'}}
}
const merged=await reconcileRepository({profile,gh:merging,history:[],write:true,merge:true})
assert.equal(merged.status,'verified','A stale PR base label must not block a freshly regenerated, unchanged view against current main')
assert.equal(merged.rollback.base,'a'.repeat(40))
// A label that holds a pull request everywhere holds the publisher's own too.
for (const [name, held] of [['keep', true], ['Keep', true], ['do-not-merge', true], ['wip', true], ['auditor', false]]) {
  let merges = 0
  const labelled = await reconcileRepository({ profile, gh: { ...merging, req: async (method, path, ...args) => { if (method === 'PUT') merges++; const answer = await merging.req(method, path, ...args); return /\/pulls\/\d+$/.test(path) ? { ...answer, labels: [{ name }] } : answer } }, history: [], write: true, merge: true })
  assert.deepEqual([labelled.status, merges], held ? ['held', 0] : ['verified', 1], name)
}
let uncheckedMerges = 0
const unrelatedOnly = await reconcileRepository({profile,gh:{...merging,checksFor:async()=>({runs:[{name:'lint',status:'completed',conclusion:'success'}],statuses:{}}),req:async(method,path,...args)=>{if(method==='PUT')uncheckedMerges++;return merging.req(method,path,...args)}},history:[],write:true,merge:true})
assert.equal(unrelatedOnly.status,'awaiting-checks','Unrelated successful CI cannot replace the managed integrity check')
assert.deepEqual(unrelatedOnly.checks,{missing:['operating-context'],pending:[],failed:[],statuses:[]},'A held pull request says what it waits on')
assert.equal(uncheckedMerges,0,'Missing integrity proof must stop before the merge API')
await assert.rejects(()=>reconcileRepository({profile,gh:{...merging,getFile:async(repo,path,ref)=>({text:ref==='c'.repeat(40)&&path==='AGENTS.md'?'A human changed this branch.':(['c'.repeat(40),'merged'].includes(ref)?candidate[path]??source[path]:source[path])})},history:[],write:true,merge:true}),/source_moved/)
assert.equal(checksPassed({ runs: [], statuses: {} }), false)
const integrityCheck = { name: 'operating-context', status: 'completed', conclusion: 'success' }
assert.equal(checksPassed({ runs: [integrityCheck], statuses: {} }), true)
assert.equal(checksPassed({ runs: [{ name: 'lint', status: 'completed', conclusion: 'success' }], statuses: {} }), false)
assert.equal(checksPassed({ runs: [{...integrityCheck,status:'in_progress',conclusion:null}], statuses: {} }), false)
assert.equal(checksPassed({ runs: [{...integrityCheck,conclusion:'skipped'}], statuses: {} }), false)
assert.equal(checksPassed({ runs: [integrityCheck,{name:'other',status:'completed',conclusion:'failure'}], statuses: {} }), false)
assert.equal(checksPassed({ runs: [integrityCheck], statuses: { 'harness/judge': 'failure' } }), false)
// A product check that failed against an older main is re-run against today's main, once per main revision.
const refreshed = []
const stale = (aheadBy, failure = { name: 'typecheck', status: 'completed', conclusion: 'failure' }) => ({ ...merging,
  checksFor: async () => ({ runs: [integrityCheck, failure], statuses: {} }),
  req: async (method, path, body) => {
    if (path.includes('/compare/')) return { ahead_by: aheadBy }
    if (path.endsWith('/update-branch')) { refreshed.push({ method, body }); return { message: 'Updating pull request branch.' } }
    if (method === 'PUT') throw new Error('must not merge a held pull request')
    return merging.req(method, path, body)
  } })
const behindMain = await reconcileRepository({ profile, gh: stale(3), history: [], write: true, merge: true })
assert.equal(behindMain.status, 'awaiting-checks')
assert.equal(behindMain.refreshed, true)
assert.deepEqual(refreshed, [{ method: 'PUT', body: { expected_head_sha: 'c'.repeat(40) } }], 'Only its own branch is updated, at the head it read')
const upToDate = await reconcileRepository({ profile, gh: stale(0), history: [], write: true, merge: true })
assert.equal(upToDate.refreshed, undefined, 'A pull request already on today\'s main is not touched again')
await reconcileRepository({ profile, gh: stale(3, { name: 'typecheck', status: 'in_progress', conclusion: null }), history: [], write: true, merge: true })
assert.equal(refreshed.length, 1, 'Running checks are waited for, never restarted')
assert.deepEqual(checksWaiting({ runs: [integrityCheck, { name: 'typecheck', status: 'completed', conclusion: 'failure' }, { name: 'closeout', status: 'queued', conclusion: null }], statuses: { 'Vercel': 'pending', ok: 'success' } }), { missing: [], pending: ['closeout'], failed: ['typecheck:failure'], statuses: ['Vercel:pending'] })
const original = 'Human text\n' + region('Old instructions', '0'.repeat(12)) + '\n'
const delivered = 'Human text\n' + region('New instructions', '1'.repeat(12)) + '\n'
const current = delivered.replace('Human text', 'New human text')
assert.equal(rollbackFile(original, delivered, current), original.replace('Human text', 'New human text'))
assert.throws(() => rollbackFile(null, delivered, current), /human_changes/)
assert.throws(() => rollbackFile(original, delivered, current.replace('New instructions', 'A human correction')), /drift/)
const requests = []
const atomic = new Gh('fixture-token')
atomic.headSha = async () => 'parent'
atomic.req = async (method, path, body) => {
  requests.push({ method, path, body })
  if (path.endsWith('/commits/parent')) return { tree: { sha: 'base-tree' } }
  return { sha: 'next' }
}
await atomic.commitFiles('repo', 'branch', 'parent', { 'AGENTS.md': 'one', 'CLAUDE.md': 'two' }, 'change')
assert.equal(requests.filter((r) => r.path.endsWith('/git/commits')).length, 1)
assert.equal(requests.find((r) => r.path.endsWith('/git/trees')).body.tree.length, 2)
assert.equal(requests.at(-1).body.force, false)

// A squash merge leaves the publication branch diverged from main. When that
// exact head was merged, the publisher opens a fresh branch beside it; it
// never resets or deletes the old one, and any other divergence still blocks.
const leftover = (mergedHead) => {
  const created = []
  return { created, gh: { ...gh,
    branchExists: async (repo, b) => !created.includes(b) && /^harness\/repository-administration-[0-9a-f]{12}$/.test(b),
    headSha: async (repo, b) => b === 'main' ? 'a'.repeat(40) : 'd'.repeat(40),
    createBranch: async (repo, b) => { created.push(b) },
    req: async (method, path) => path.includes('/compare/') ? { status: 'diverged' } : path.includes('/pulls?state=closed') ? [{ merged_at: '2026-10-22T22:53:12Z', head: { sha: mergedHead } }] : (() => { throw new Error(`unexpected ${method} ${path}`) })(),
  } }
}
const spent = leftover('d'.repeat(40))
assert.equal((await reconcileRepository({ profile, gh: spent.gh, history: [], write: true })).status, 'pull-request')
assert.match(spent.created[0], /^harness\/repository-administration-[0-9a-f]{12}-[0-9a-f]{7}$/, 'a spent squash-merged branch gets a fresh, content-named branch')
await assert.rejects(() => reconcileRepository({ profile, gh: leftover('e'.repeat(40)).gh, history: [], write: true }), /unknown_drift/, 'a divergence no merged pull request explains still blocks')
console.log('REPOSITORY RECONCILE OK: exclusion before reads, planning, atomic writes, measured checks, safe rollback and spent squash branches')

// No GitHub access, even if both write and merge were requested.
const deliveryPolicy = (await import('./repository-brain.mjs')).policyAt()
assert.deepEqual(deliveryPolicy.target_hold_refs, Object.fromEntries(
  deliveryPolicy.delivery_holds.flatMap(h => h.repositories.map(r => [r, h.id]))
))
for (const hold of deliveryPolicy.delivery_holds ?? []) {
  assert.ok(hold.source.ref && hold.owner && hold.supersedes && hold.resume)
  assert.ok(hold.first_seen <= hold.as_of && hold.as_of < hold.review_on)
  assert.ok(hold.repositories.every(r => deliveryPolicy.targets.includes(r)))
}
for (const repository of (deliveryPolicy.delivery_holds ?? []).flatMap(h => h.repositories)) {
  const noAccess = new Proxy({}, { get() { assert.fail('paused repository accessed') } })
  const expected = { repository, status: 'excluded', reason: 'owner-paused' }
  const options = { gh: noAccess, write: true, merge: true }
  assert.deepEqual((await reconcileFleet({ ...options, only: repository })).results, [expected])
  assert.deepEqual(await reconcileRepository({ ...options, profile: { ...profile, repository } }), expected)
}

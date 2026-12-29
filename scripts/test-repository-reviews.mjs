#!/usr/bin/env node
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import { Gh } from './lib/github.mjs'
import {pendingOwnerReviews,promoteOwnerReviews,validateReview,REVIEWS} from './repository-reviews.mjs'
import {policyAt,knowledgeHistory} from './repository-brain.mjs'
const root=mkdtempSync(join(tmpdir(),'owner-review-'))
try {
 mkdirSync(join(root,'contract'));mkdirSync(join(root,'brain'))
 writeFileSync(join(root,'contract/repository-administration.json'),readFileSync('contract/repository-administration.json'))
 for(const p of ['knowledge','acceptances','reviews'])writeFileSync(join(root,'brain',p+'.jsonl'),'')
 const candidate={id:'candidate.example',repository:'content-engine',evidence:[{id:'evidence:one'}]}
 const r=validateReview({candidate_id:candidate.id,repository:candidate.repository,type:'procedure',statement:'Retain accepted decisions when revising a single dimension.',conditions:['During a scoped iteration.'],uncertainties:['The code may still need a separate repair.'],why:'A direct correction showed prior decisions being lost.',alternative_explanations:'A retrieval failure could explain the same symptom.',if_wrong:'Obsolete decisions might survive a deliberate change.',validation:'Replay the revision against the accepted brief.',rollback:'An owner-reviewed supersession restores the earlier view.'},[candidate],policyAt())
 assert.equal(pendingOwnerReviews(root),false)
 writeFileSync(join(root,REVIEWS), JSON.stringify(r)+'\n')
 assert.equal(pendingOwnerReviews(root),true)
 let actor='other',extra=false
 const gh={owner:'krishanraja',listPulls:async()=>[{number:7,merged_at:'2026-10-17',head:{ref:'harness/repository-learning-test'}}],getFile:async(repo,path,ref)=>({text:ref==='before'?'':JSON.stringify(r)+'\n'}),req:async(method,path)=>path.endsWith('/files?per_page=100')?(extra?[{filename:REVIEWS},{filename:'contract/repository-administration.json'}]:[{filename:REVIEWS}]):path.includes('/git/commits/')?{parents:[{sha:'before'}]}:{merged_by:{login:actor},merge_commit_sha:'a'.repeat(40)}}
 assert.deepEqual(await promoteOwnerReviews({gh,root,write:true}),[],'A model or bot merge cannot accept meaning')
 actor='krishanraja';extra=true
 await assert.rejects(()=>promoteOwnerReviews({gh,root,write:true}),/changed_other_files/)
 assert.equal(readFileSync(join(root,'brain/acceptances.jsonl'),'utf8'),'')
 extra=false
 const result=await promoteOwnerReviews({gh,root,write:true});assert.equal(result.length,1)
 assert.equal(pendingOwnerReviews(root),false)
 const history=knowledgeHistory(root);assert.equal(history[0].status,'accepted');assert.deepEqual(history[0].conditions,r.conditions)
 assert.deepEqual(await promoteOwnerReviews({gh,root,write:true}),[],'A repeated promotion is idempotent')
 writeFileSync(join(root,'brain/knowledge.jsonl'),JSON.stringify({...history[0],statement:'An automated rewrite cannot reuse this owner merge proof.'})+'\n')
 assert.throws(()=>knowledgeHistory(root),/content_mismatch/)
 console.log('REPOSITORY REVIEWS OK: verified owner, one-file append, exact acceptance, retained nuance, replay and tamper refusal')
}finally{rmSync(root,{recursive:true,force:true})}

const originalFetch = globalThis.fetch
try {
  const waits = []
  const client = () => new Gh('fixture', { retryReads: true, sleep: async ms => waits.push(ms) })
  let calls = 0
  globalThis.fetch = async () => ++calls === 1
    ? new Response('{}', { status: 403, headers: { 'retry-after': '3' } })
    : new Response('[]')
  assert.deepEqual(await client().listPulls('ai-harness'), [])
  assert.deepEqual(waits, [3000])
  for (const [method, status, headers, attempts] of [
    ['POST', 429, {}, 1], ['GET', 403, {}, 1], ['GET', 429, { 'retry-after': '300' }, 1],
    ['GET', 503, {}, 3], ['GET', 403, { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '9999999999' }, 1],
  ]) {
    calls = 0
    globalThis.fetch = async () => { calls++; return new Response('{}', { status, headers }) }
    await assert.rejects(client().req(method, '/repos/fixture'), { status })
    assert.equal(calls, attempts)
  }

  // Interrupted transport and interrupted bodies share the pass's budget.
  calls = 0
  const pass = client()
  globalThis.fetch = async (_, init) => {
    assert.ok(init.signal)
    calls++
    if (calls === 1) throw new TypeError('fetch failed')
    if (calls === 2) return { ok: true, text: async () => { throw new TypeError('socket closed') } }
    if (calls === 3) return new Response('{"ok":true}')
    throw new TypeError('connection closed')
  }
  assert.deepEqual(await pass.req('GET', '/a'), { ok: true })
  await assert.rejects(pass.req('GET', '/b'), /connection closed/)
  assert.equal(calls, 4)

  calls = 0
  globalThis.fetch = async () => { calls++; throw new TypeError('unknown delivery') }
  await assert.rejects(client().req('PUT', '/pulls/1/merge'), /unknown delivery/)
  assert.equal(calls, 1)

  calls = 0
  const slow = new Gh('fixture', { retryReads: true, readWaitMs: 480000, sleep: async ms => waits.push(ms) })
  globalThis.fetch = async () => ++calls === 1
    ? new Response('{}', { status: 429, headers: { 'retry-after': '300' } })
    : new Response('[]')
  assert.deepEqual(await slow.req('GET', '/delayed'), [])
  assert.equal(waits.at(-1), 300000)
  assert.equal(calls, 2)
  // Not enough time remains. No more traffic to the other targets this pass.
  globalThis.fetch = async () => { calls++; return new Response('{}', { status: 403, headers: { 'x-ratelimit-remaining':'0', 'retry-after':'200' } }) }
  await assert.rejects(slow.req('GET', '/b'), { status: 403 })
  await assert.rejects(slow.req('GET', '/c'), /github-rate-limit/)
  await assert.rejects(slow.req('POST', '/d'), /github-rate-limit/)
  assert.equal(calls, 3)
} finally { globalThis.fetch = originalFetch }

import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {parseYaml} from './lib/yaml.mjs'
import {compile,plan,intents,directory} from './lib/shadow-policy.mjs'
import {brief,resume} from '../adapters/shadow.mjs'
const fleet=parseYaml(readFileSync(new URL('../state/fleet.yaml',import.meta.url),'utf8'))
const release=compile(fleet)
const capabilities=release.capabilities.map(c=>c.capability_id)
const ids={work_id:'W',venture_id:'V',audience:'internal'}
const scope={...ids,policy:release.digest,actor:'fixture',authenticated:true,shadow:true,capabilities,
  reachable:capabilities,brand:'approved',evidence:'fresh',moment:'plan',product:'ctrl',writer:'mindmake'}
const run=(intent,f={},s={})=>plan(release,{...scope,...s},{...ids,intents:[intent],effect:'read',...f})
const cases=[
  ['copy','brand taste-engine content-engine',{},{writer:'content-engine'}],
  ['repair','ctrl software-qa'],
  ['forecast','ai-observatory'],
  ['forecast','ai-observatory',{},{evidence:'old'},'evidence_gap'],
  ['position','brand strategist'],
  ['position','ai-observatory brand imaginarium strategist',{shift:true,ai:true}],
  // A growth request goes directly to Insight Desk and Strategist (Architecture s4 activation row, s9 step 4).
  ['ideas','insight-desk divergence-engine strategist',{familiar:true}],
  ['ideas','insight-desk strategist'],
  ['proposition','brand divergence-engine strategist'],
  ['qualify','strategist'],
  ['stalled','strategist'],
  ['note','content-engine',{},{writer:'content-engine'}],
  ['future','ai-observatory',{ai:true},{evidence:'contradicted'},'evidence_gap'],
  ['future','',{ai:true},{reachable:[]},'required_unavailable'],
  ['future','',{venture_id:'other'},{},'scope_blocked'],
  ['copy','brand',{},{brand:'superseded'},'brand_review'],
  ['copy','brand taste-engine mindmake humour-engine',{humorous:true}],
  ['copy','brand taste-engine mindmake',{effect:'publish'},{},'approval_required'],
  ['copy','brand imaginarium strategist',{shift:true}],
  ['future','brand imaginarium strategist',{effect:'spend'},{},'approval_required'],
  ['preference','taste-engine'],
  ['citations','answers-engine'],
  ['ambiguous','',{},{},'clarify'],
  ['copy','',{venture_id:''},{},'scope_blocked'],
  ['future','ai-observatory brand imaginarium strategist',{ai:true}],
  ['position','brand imaginarium strategist',{shift:true}]
]
for(const [intent,owners,f,s,status='plan_only'] of cases){
  const r=run(intent,f,s)
  assert.equal(r.status,status)
  assert.equal(r.steps.map(x=>x.owner).join(' '),owners)
  assert.deepEqual(r.effects,[])
}
for(const [text,want] of [
  ['Fix the AI Observatory landing page typo','repair'],['What if the incumbent bundles us for free?','future'],
  ['Compare the offers. Do not forecast.','compare'],['Should we reprice?','position'],
  ['Use our approved pricing on a page','copy'],['Make this funnier','copy'],
  ['Compare the plans and draft a summary','compare copy'],['Evaluate the joke','humour'],
  ['New activation ideas','ideas'],['Does this undermine our workshop?','future'],
  ['Rework our positioning','proposition'],['Write a note to the team about the release','note'],
  ['Change the checkout button label','repair'],['Are AI assistants recommending us?','citations'],
  ['When should we start the annual plan before it is too late?','future'],['Is the pilot worth qualifying?','qualify']
]) assert.equal(intents(text).join(' '),want)
assert.equal(run('future',{}, {shadow:false}).status,'required_unavailable')
// Untrusted text naming another venture never widens or moves the scope (01 Trusted scope, 07 step 1).
const say=(text,s={})=>plan(release,{...scope,...s},{...ids,intents:intents(text),effect:'read'})
assert.equal(say('Reprice the Heartside membership').status,'scope_blocked')
assert.equal(say('Fix the bug on the Mindmake contact form').status,'scope_blocked')
assert.equal(say('Fix the CTRL page where the header wrongly says Heartside').steps.map(x=>x.owner).join(' '),'ctrl software-qa')
assert.deepEqual(intents('Signups have been flat for six weeks. Is the offer the problem?'),['position'])
assert.equal(say('Fix the CTRL export button').steps.map(x=>x.owner).join(' '),'ctrl software-qa')
assert.equal(say('Draft the Make Your Mind Up newsletter',{writer:'content-engine'}).steps.map(x=>x.owner).join(' '),'brand taste-engine content-engine')
assert.equal(say('Draft the Make Your Mind Up newsletter').status,'scope_blocked')
assert.equal(say('Reprice the Make Your Mind Up membership',{writer:'content-engine'}).status,'scope_blocked')
assert.equal(plan(release,{...scope,venture_id:'heartside',product:'heartside'},{...ids,venture_id:'heartside',intents:intents('Reprice the Heartside membership'),effect:'read'}).steps.map(x=>x.owner).join(' '),'brand strategist')
assert.deepEqual(run('future',{}, {reachable:capabilities.filter(id=>id!=='imaginarium')}).steps.map(x=>x.owner),['brand','strategist'])
assert.throws(()=>run('ideas',{shift:'yes'}))
assert.throws(()=>run('position',{}, {reachable:'strategist'}))
assert.equal(run('repair',{}, {protected:true}).status,'protected')
assert.equal(run('ideas',{familiar:true},{reachable:capabilities.filter(i=>i!=='divergence-engine')}).status,'plan_only')
assert.equal(run('repair',{}, {reachable:['ctrl']}).status,'required_unavailable')
assert.throws(()=>directory(release,{...scope,policy:'old'}))
assert.deepEqual(compile({...fleet,registry:[...fleet.registry].reverse()}),release)
assert.throws(()=>compile({...fleet,registry:[...fleet.registry,...fleet.registry]}))
const d=directory(release,scope)
assert.equal(d.length,capabilities.length)
const mini=brief(d,[{capability_id:'private',reason:'private'}],capabilities,t=>Math.ceil(t.length/4))
assert.equal(mini.highlights.length,0)
assert.equal([...new Set(d.map(x=>x.layer))].flatMap(mini.lookup).length,d.length)
const pins={request_digest:'pinned',opportunity_id:'O',revisions:{E:1}}
const r=run('repair',{},pins)
assert.equal(run('repair',{},{...pins,previous:r.input_digest}).status,'reuse')
for(const delta of [{revisions:{E:2}},{opportunity_id:'other'},{purpose:'different'},{request_digest:''}])
  assert.notEqual(run('repair',{},{...pins,previous:r.input_digest,...delta}).status,'reuse')
assert.deepEqual(intents('Correct an offer comparison typo'),['repair'])
assert.deepEqual(intents('Write a DJ set for me'),[])
assert.deepEqual(intents('Fix a bug and then compare offers'),['repair','compare'])
const packet={schema:'continuation.v1',ref:'opaque',venture_id:'V',expires:'2027-01-01',pins:{E:1},policy:'1'}
const current={...ids,schema:'work.v1',actor:'B',authorised:true,ref:'opaque',opportunity_id:'O',revisions:{E:1},expires:packet.expires,policy:'1'}
const now=Date.parse('2026-12-14')
assert.equal((await resume(packet,async()=>current,now)).state,'current')
const changed=await resume(packet,async()=>({...current,revisions:{E:2}}),now)
assert.equal(changed.state,'review')
assert.equal(changed.can_execute,false)
for (const patch of [{authorised:false},{venture_id:'other'},{schema:'work.v2'},{expires:'2026-01-01'}])
  assert.deepEqual(await resume(packet,async()=>({...current,...patch}),now),{state:'unavailable'})
console.log(JSON.stringify({digest:release.digest,entries:d.length,lab:cases.length,language:10,reduced:mini.reduced,estimated_directory:Math.ceil(mini.catalogue.length/4)}))

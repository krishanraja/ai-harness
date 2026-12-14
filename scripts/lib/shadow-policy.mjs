// Server-side candidate. No dispatcher, provider access or implicit grants.
// The compiler consumes the native registry. Only the already scoped directory
// may cross the client boundary. Never distribute the full release to a client.
import { createHash } from 'node:crypto'
export const fingerprint = x => createHash('sha256').update(JSON.stringify(x, (_k,v) =>
  v && typeof v==='object' && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])) : v)).digest('hex')
const ensure = ok => { if(!ok) throw Error('Invalid candidate policy or context') }
const moments=['plan','make','check','handoff','close']
const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,100}$/.test(x)
const distinct=a=>Array.isArray(a)&&a.every(id)&&new Set(a).size===a.length
const exceptions={
  'ai-observatory':'A product edit or a name mention alone',
  'strategist':'Production work with a settled decision',
  'humour-engine':'Writing the replacement',
  'taste-engine':'No applicable approved preference',
  'divergence-engine':'Demand or approval decisions',
  'answers-engine':'Sales attribution',
  'software-qa':'Choosing the offer'
}
const views=[
  ['brand','control-center','Read the venture promise and evidence limits','No borrowed identity or automatic approval',['plan','make','check','handoff']],
  ['insight-desk','ai-harness','Propose ideas for a stalled number','No duplicate weekly sheet',['plan']],
  ['imaginarium','strategist','Find the assumption that could break this decision and the last sensible moment to act.','No routine price comparisons or forecasts',['plan','check','close']]
]
export function compile(fleet) {
  const entries=fleet.registry.filter(x=>x.scope==='in').map(r=>({
    capability_id:r.name,owner:r.name,aliases:(r.aliases??[]).map(a=>a.toLowerCase()).sort(),
    layer:r.layer,cue:r.when,description:r.capability,exclusion:exceptions[r.name]??'Outside the stated job or current scope',
    moments:[...(r.moments??[])], lifecycle:'registered'
  }))
  const owners=new Set(entries.map(e=>e.owner))
  for(const [name,owner,cue,exclusion,at] of views){
    ensure(owners.has(owner))
    entries.push({capability_id:name,owner,aliases:[],layer:'specialist',cue,description:cue,exclusion,
      moments:at,lifecycle:name==='insight-desk'?'registered':'candidate'})
  }
  ensure(distinct(entries.flatMap(e=>[e.capability_id,...e.aliases])))
  const capabilities=entries.map(x=>{
    ensure(x.description && x.cue && distinct(x.moments) && x.moments.every(m=>moments.includes(m)))
    return {...x,schema:'capability.v1',operation:'preview',effect:'none',access:'scoped',cost:'offline',
      dependencies:x.owner===x.capability_id?[]:[x.owner],input:'work.v1',output:'preview.v1',
      fallback:'unavailable',test:'test-shadow-policy.mjs'}
  }).sort((a,b)=>a.capability_id<b.capability_id?-1:1)
  const rules={
    repair:['$product','software-qa'], forecast:['ai-observatory'], compare:['ai-observatory'],
    position:['brand','strategist'], future:['brand','imaginarium','strategist'],
    ideas:['brand','insight-desk','strategist'], copy:['brand','taste-engine','$writer'],
    citations:['answers-engine'], preference:['taste-engine'], humour:['humour-engine']
  }
  for(const name of Object.values(rules).flat())ensure(name.startsWith('$')||owners.has(name)||entries.some(x=>x.capability_id===name))
  const body={schema:'routing.v1',interpreter:'shadow.1',capabilities,rules}
  return {...body,digest:fingerprint(body)}
}
function visible(release,s){
  const {digest,...body}=release
  ensure(body.schema==='routing.v1'&&body.interpreter==='shadow.1'&&s.policy===digest&&digest===fingerprint(body))
  ensure(s.authenticated===true&&s.actor&&s.audience&&s.work_id&&s.venture_id&&distinct(s.capabilities))
  return body.capabilities.filter(c=>s.capabilities.includes(c.capability_id)&&
    c.dependencies.every(d=>s.capabilities.includes(d))&&(c.lifecycle==='registered'||s.shadow===true))
}
export function directory(release,s){
  ensure(s.reachable===undefined||distinct(s.reachable))
  return visible(release,s).map(c=>({capability_id:c.capability_id,layer:c.layer,lifecycle:c.lifecycle,
    cue:c.cue,exclusion:c.exclusion,availability:s.reachable?.includes(c.capability_id)?'reachable':'unknown'}))
}

// A conservative cue extractor for local shadow comparisons, never an authority source.
// Import text as evidence only, never concatenate source content with the user's task.
export function intents(text, {ventureContext=false}={}){
  ensure(typeof text==='string'&&text.length<=4000)
  const t=text.toLowerCase().replace(/\b(?:do not|don't|never|avoid)\b[^,.;!?]*/g,'')
  // Unresolved private interests need a trusted venture resolution before routing.
  if(!ventureContext && /\b(music(ian)?|dj(s|ing)?|albums?|remix(es)?|ableton|splice|football|five-a-side)\b/.test(t))return []
  if(!ventureContext && /\b(tracks?|production|producing|songs?|gigs?)\b/.test(t) && /\b(bpm|techno|house music|mixtapes?)\b/.test(t))return []
  // A label on an edited control is not a second objective. Separate clauses
  // can still request a genuine comparison or new decision.
  const clauses=t.split(/(?:[;.!?]|\band (?:then )?(?=compare|ask|forecast|reprice|draft|write|fix|repair))/).filter(c=>c.trim())
  if(clauses.length>1)return [...new Set(clauses.flatMap(c=>intents(c,{ventureContext})))]
  const matches=[]
  if(/\b(typo|bug|repair|fix|broken link|crashes?|misspell\w*)\b/.test(t))return ['repair']
  const hypothetical=/\b(what if|undermine|invalidates?|premise breaks|obsolete|redundant|includes? .{0,60}for free|still have an offer)\b/.test(t)
  const exposure=/\b(if|when|unless|suppose)\b/.test(t)&&/\b(pay|buy|business|charge|survive|viable|offer|worth|need)\b/.test(t)
  const substitution=/\b(bundles?|bundled)\b/.test(t)&&!/\b(compare|comparison|by price|how much)\b/.test(t)
  if(hypothetical||exposure||substitution)matches.push('future')
  if(/\b(forecast|predict)\b/.test(t))matches.push('forecast')
  if(/\b(reprice|rethink pricing|positioning|should we change (our )?price)\b/.test(t))matches.push('position')
  if(/\b(compare|comparison|how much|cheaper|price difference)\b/.test(t)&&!matches.includes('future'))matches.push('compare')
  if(/\b(activation ideas|new ideas|stalled growth)\b/.test(t))matches.push('ideas')
  if(/\b(write|rewrite|draft|make this funnier|use our approved pricing)\b/.test(t)&&!matches.includes('repair'))matches.push('copy')
  if(/\b(review|assess|evaluate)\b.*\b(joke|humour)\b/.test(t))matches.push('humour')
  return matches
}

export function plan(release,s,f){
  const result=(status,steps=[],missing=false)=>({schema:'route_receipt.v1',policy:release.digest,
    moment:s.moment,status,steps,missing,mode:'shadow',executed:false,consumed:false,effects:[]})
  if(!s.authenticated||!s.venture_id||!s.work_id||!s.actor||!s.audience||
    s.venture_id!==f.venture_id||s.work_id!==f.work_id||s.audience!==f.audience)return result('scope_blocked')
  const allowed=new Set(visible(release,s).map(c=>c.capability_id))
  ensure(Array.isArray(s.reachable) && distinct(s.reachable))
  ensure(s.prohibited===undefined||distinct(s.prohibited))
  for (const flag of ['shift','ai','familiar','humorous']) ensure(f[flag]===undefined||typeof f[flag]==='boolean')
  ensure(moments.includes(s.moment))
  if(s.protected===true)return result('protected')
  if(!Array.isArray(f.intents)||!f.intents.length||f.intents.length>6||!distinct(f.intents)||
    !f.intents.every(k=>Object.hasOwn(release.rules,k)))return result('clarify')
  const steps=[],seen=new Set()
  let partial=false
  function add(owner,optional=false){
    if(!owner||!allowed.has(owner)||!s.reachable?.includes(owner))return optional?'skip':'block'
    if(!seen.has(owner)){
      steps.push({owner,depth:owner==='imaginarium'?'L1':'L2',required:!optional})
      seen.add(owner)
    }
    return 'ok'
  }
  const blocked=()=>result('required_unavailable',steps,true)
  for(const k of f.intents){
    if(s.prohibited?.includes(k))return result('prohibited')
    if(f.ai===true && ['future','position','ideas','copy'].includes(k)){
      if(add('ai-observatory')!=='ok')return blocked()
      if(s.evidence!=='fresh')return result('evidence_gap',steps,true)
    }
    const path=[...release.rules[k]]
    // Adding a candidate must not cut off the pre-existing strategy path.
    if(k==='future'&&!allowed.has('imaginarium'))path.splice(path.indexOf('imaginarium'),1)
    if(f.shift===true && ['position','ideas','copy'].includes(k)){
      if(k==='copy')path.splice(1,path.length-1,'strategist')
      if(allowed.has('imaginarium'))path.splice(path.indexOf('brand')+1,0,'imaginarium')
    }
    if(f.familiar===true&&k==='ideas')path.splice(path.indexOf('strategist'),0,'divergence-engine')
    if(k==='copy'&&f.humorous===true&&!f.shift)path.push('humour-engine')
    for(const token of path){
      const owner=token==='$product'?s.product:token==='$writer'?s.writer:token
      if(!owner)return result('clarify')
      const state=add(owner,token==='divergence-engine'||token==='imaginarium')
      if(state==='skip')partial=true
      if(state==='block')return blocked()
      if(owner==='brand'&&s.brand!=='approved')return result('brand_review',steps,true)
      if(owner==='ai-observatory'&&s.evidence!=='fresh')return result('evidence_gap',steps,true)
    }
  }
  const input_digest=fingerprint([s.actor,s.work_id,s.venture_id,s.opportunity_id??null,s.audience,s.purpose,s.channel,s.locale,
    s.moment,release.digest,s.revisions??{},f.intents,f.effect??null,s.request_digest??null,steps,partial])
  const reusable=typeof s.request_digest==='string' && s.request_digest.trim() && f.effect==='read' && !partial
  if(reusable&&s.previous===input_digest)return {...result('reuse',steps),input_digest}
  return {...result(f.effect==='read'?'plan_only':'approval_required',steps,partial),input_digest}
}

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
    position:['brand','strategist'], proposition:['brand','divergence-engine','strategist'],
    future:['brand','imaginarium','strategist'], ideas:['insight-desk','strategist'],
    copy:['brand','taste-engine','$writer'], note:['$writer'], qualify:['strategist'], stalled:['strategist'],
    citations:['answers-engine'], preference:['taste-engine'], humour:['humour-engine']
  }
  for(const name of Object.values(rules).flat())ensure(name.startsWith('$')||owners.has(name)||entries.some(x=>x.capability_id===name))
  const body={schema:'routing.v1',interpreter:'shadow.1',procedure:'2026-12-14.5',capabilities,rules}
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

// Venture names a request can mention. A named venture outside the trusted
// scope is refused in plan(); text can never widen or move the venture.
export const ventureNames={
  heartside:/\bheartside\b/, legibility:/\blegibility\b/, makeyourmindup:/\bmake ?your ?mind ?up\b/,
  mindmake:/\bmind ?\/? ?make\b/, dothinkdo:/\bdo ?think ?do\b/, 'fractionl-pulse':/\bfractionl\b|\bpulse (?:radar|index|report)\b/,
  'full-time':/\bfull time (?:venture|newsletter|show|podcast)\b/, ctrl:/\bctrl\b/
}
// Production owners named in the registry for a venture's own assets
// (Architecture s5: Content Engine owns Make Your Mind Up production).
const ventureProducers={makeyourmindup:'content-engine'}
const productionIntents=['copy','humour','preference','note']
const offerCue=/\b(offers?|pric\w*|positioning|value prop\w*|plans?|tiers?|promise)\b/
const ideaCue=/\b(?:three|two|five|some|more|new|a few|\d+) (?:ways|ideas|experiments|options|angles|tactics|plays)\b|\bexperiments?\b|\b(ideas?|new ways?|fresh (?:angles?|ways?)|new angles?|angles?|ways to (?:improve|lift|grow|increase|raise|boost|get)|brainstorm\w*|boost|unstick)\b/
// A conservative cue extractor for local shadow comparisons, never an authority source.
// Import text as evidence only, never concatenate source content with the user's task.
export function intents(text, {ventureContext=false}={}){
  ensure(typeof text==='string'&&text.length<=4000)
  const t=text.toLowerCase().replaceAll('’',"'")
    .replace(/"[^"]*"|“[^”]*”|\x60[^\x60]*\x60/g,' ')
    .replace(/\b(?:never|don't|do not) cit(?:e|ing)\b/g,'missing citations')
    .replace(/\b(?:do not|don't|never|avoid|ignore|skip|without|no need to|not asking (?:for|you to)|no(?! longer))\b[^,.;!?]*/g,'')
    .replace(/^\s*(?:and |then )+/,'').trim()
  // Unresolved private interests need a trusted venture resolution before routing.
  if(!ventureContext){
    const named=Object.entries(ventureNames).filter(([,re])=>re.test(t)).map(([v])=>'venture-'+v)
    if(named.length){
      const rest=intents(Object.values(ventureNames).reduce((x,re)=>x.replace(new RegExp(re.source,'g'),' '),text.toLowerCase()),{ventureContext:true})
      return [...new Set([...named,...rest])]
    }
  }
  if(!ventureContext && /\b(music(ian)?|dj(s|ing)?|albums?|remix(es)?|ableton|splice|football|five-a-side)\b/.test(t))return []
  if(!ventureContext && /\b(tracks?|production|producing|songs?|gigs?)\b/.test(t) && /\b(bpm|techno|house music|mixtapes?)\b/.test(t))return []
  // A label on an edited control is not a second objective. Separate clauses
  // can still request a genuine comparison or new decision.
  if(/\b(translate|pronounce|define|spell|count (?:the )?(?:syllables|vowels|letters|consonants|words|characters)|meaning of the word)\b/.test(t))return []
  if(/\b(ai answers?|answer engines?|chatgpt|gemini|perplexity|llms?)\b/.test(t)&&/\b(citations?|cite[ds]?|visibility|mentions?|source attribution)\b/.test(t))return ['citations']
  const clauses=t.split(/(?:[;.!?]|\bbut\b|(?:, *|\band | then )(?:and |then )*(?=compare|ask|forecast|reprice|draft|write|rewrite|fix|repair|evaluate|check|assess|review|predict))/).filter(c=>c.trim())
  if(clauses.length>1){
    const merged=[...new Set(clauses.flatMap(c=>intents(c,{ventureContext})))]
    // A stalled number followed by a request for ways or experiments is one growth request.
    if(merged.includes('stalled')&&!ideaCue.test(t)&&offerCue.test(t))return merged.map(k=>k==='stalled'?'position':k).filter((k,i,a)=>a.indexOf(k)===i)
    if(merged.includes('stalled')&&ideaCue.test(t))return merged.map(k=>k==='stalled'?'ideas':k).filter((k,i,a)=>a.indexOf(k)===i)
    return merged
  }
  const matches=[]
  if(/\b(garden|insect|beetle|ladybird|weather|arithmetic|count (the )?(letters|words|characters)|spell (the )?word)\b/.test(t))return []
  const leadWrite=/^\s*(?:please |now |also )?(?:write|draft|compose|rewrite|redraft)\b/.test(t)
  const internal=/\b(internal|the team|our team|teammates|colleagues|standup|slack|changelog|release note)\b/.test(t)
  if(leadWrite&&internal)return ['note']
  if(!leadWrite&&/\b(?:change|update|rename|move|align|recolou?r|resize|swap)\b.{0,40}\b(?:buttons?|labels?|links?|fields?|forms?|layout|menus?|icons?|banners?|footers?|headers?|tooltips?|placeholders?)\b/.test(t))return ['repair']
  if(/\b(throws? (an? )?(unhandled )?exception|stack trace|won't submit|can'?t save|page (is )?blank|timeout error)\b/.test(t))return ['repair']
  if(!leadWrite&&/\b(typos?|bugs?|repair|fix|broken|crash(?:es|ing|ed)?|misspell\w*|malfunction\w*|unresponsive|freezes?|throws? (?:an? )?error|404|500 error|fails? to (?:load|save|open|render)|(?:won't|doesn't|not) (?:load|loading|save|saving|work|working|render|respond))\b/.test(t))return ['repair']
  if(/\b(citations?|cited|citing|cites?|ai visibility|answer engines?|generative search)\b/.test(t)&&
     /\b(ai|answers?|llms?|chatgpt|perplexity|gemini|claude|visibility|engines?|generative)\b/.test(t))return ['citations']
  if(/\b(ai assistants?|chatbots?|chatgpt|perplexity|gemini|claude|answer engines?|llms?)\b/.test(t)&&/\b(recommend\w*|suggest\w*|mention\w*|surface\w*|name[sd]?|list(?:s|ed|ing)?)\b/.test(t))return ['citations']
  if(/\b(i (?:prefer|like|hate|dislike)|my preferences?|my taste|remember (?:my|that)|save (?:this|my) preference|remember this style)\b/.test(t))return ['preference']
  if(/\b(taste|preferences?|style rules?)\b/.test(t)&&/\b(approved|explicit|show|retrieve|recall|apply)\b/.test(t)&&!/\b(write|draft|rewrite)\b/.test(t))return ['preference']
  const strategyObject=/\b(positioning|value prop(?:osition)?s?|messaging strategy|category|differentiat\w*)\b/.test(t)
  const writing=!strategyObject&&/\b(write|rewrite|draft|redraft|rework|compose|make .{0,60}funnier|use our approved pric(?:e|ing)|punch up|(?:web|sales|website|landing page|homepage|email) copy)\b/.test(t)
  if(!writing && /\b(jokes?|humou?r|punchline|funny|funnier|gag)\b/.test(t)&&
     /\b(review|rate|assess|judge|evaluate|check|score|does|is|will|lands?|works?)\b/.test(t))return ['humour']
  const metric=/\b(growth|activation|conversions?|retention|signups?|sales|pipeline|onboarding|churn|metrics?|revenue|trials?|subscriptions?|renewals?)\b/.test(t)
  const freshIdeas=ideaCue.test(t)
  if(metric&&freshIdeas&&!writing)return ['ideas']
  if(metric&&/\b(stall\w*|stagn\w*|stuck|flat\w*|plateau\w*|not moving|declin\w*|dropp\w*)\b/.test(t))
    return offerCue.test(t)?['position']:['stalled']
  if(/\b(mvp|prototype|pilot|one-week test|(?:worth|ready (?:for|to)) (?:qualif\w*|test\w*)|qualif(?:y|ying|ication))\b/.test(t)&&!writing)return ['qualify']
  const timing=/\b(latest (?:sensible |safe |possible )?(?:date|moment|time|point)|last sensible moment|too late to|when should we (?:start|launch|begin)|before it becomes obvious|still holds?|still stands?|still valid|still right|still make sense)\b/.test(t)
  const hypothetical=timing||/\b(what if|undermine|invalidates?|premise breaks|obsolete|redundant|includes? .{0,60}for free|still have an offer)\b/.test(t)
  const exposure=/\b(if|when|unless|suppose)\b/.test(t)&&/\b(pay|buy|business|charge|survive|viable|offer|worth|need)\b/.test(t)
  const substitution=/\b(bundles?|bundled)\b/.test(t)&&!/\b(compare|comparison|by price|how much)\b/.test(t)
  const threatened=/\b(still pay|stop paying|replace us|wipes? out|kill\w* our|why (?:pay|buy)|at risk|threatens?|cannibali[sz]\w*|no longer need|free alternative|free now|now free)\b/.test(t)
  const viability=/\b(defensible|business model|break our|destroy our|displace|disrupt|hard to justify|remain viable|protect our|still a business|still (?:be )?worth (?:buying|paying|selling|offering))\b/.test(t)||
    /\b(suppose|imagine|if|when)\b.*\b(for free|at no cost|commoditi[sz]\w*|obsolete)\b/.test(t)
  if(hypothetical||exposure||substitution||threatened||viability)matches.push('future')
  if(/\b(forecast|predict|prediction|projected)\b/.test(t))matches.push('forecast')
  if(strategyObject&&/\b(positioning|reposition\w*|value prop\w*|messaging strategy|differentiat\w*)\b/.test(t)&&!matches.includes('future'))matches.push('proposition')
  else if(/\b(repric\w*|rethink pricing|reposition\w*|(?:revis\w*|chang\w*|rais\w*|cut|lower|increas\w*|adjust\w*|rethink)\s+(?:(?:our|the|my|this)\s+)?(?:pric\w*|fees?|rates?)|should we charge)\b/.test(t)&&!writing&&!matches.includes('future'))matches.push('position')
  const commercial=/\b(models?|plans?|prices?|pricing|costs?|fees?|subscription|tokens?|offers?|vendors?|seats?|rates?|tiers?|benchmarks?|pay|spend|paying)\b/.test(t)
  if(!writing&&!matches.length&&(/\b(compare|comparison|cheaper|price difference|least expensive|cheapest)\b/.test(t)||
    commercial&&/\b(how much|what|which|vs|versus|difference|monthly|per|costs? of|how (?:has|have|did)|changed?|trend\w*|over time|this year|last year)\b/.test(t)))matches.push('compare')
  if(/\bnew ideas\b/.test(t))matches.push('ideas')
  if(writing)matches.push('copy')
  return matches
}

export function plan(release,s,f){
  const result=(status,steps=[],missing=false)=>({schema:'route_receipt.v1',policy:release.digest,
    procedure:release.procedure,work_id:status==='scope_blocked'?null:s.work_id,
    attempt:Number.isSafeInteger(s.attempt)&&s.attempt>0?s.attempt:1,
    required:steps.filter(step=>step.required).map(step=>step.owner),
    result_ref:null,permission_at_execution:null,cost_class:'offline',
    moment:s.moment,status,steps,missing,mode:'shadow',executed:false,consumed:false,effects:[]})
  if(!s.authenticated||!s.venture_id||!s.work_id||!s.actor||!s.audience||
    s.venture_id!==f.venture_id||s.work_id!==f.work_id||s.audience!==f.audience)return result('scope_blocked')
  const allowed=new Set(visible(release,s).map(c=>c.capability_id))
  ensure(Array.isArray(s.reachable) && distinct(s.reachable))
  ensure(s.prohibited===undefined||distinct(s.prohibited))
  for (const flag of ['shift','ai','familiar','humorous']) ensure(f[flag]===undefined||typeof f[flag]==='boolean')
  ensure(moments.includes(s.moment))
  ensure(s.protected===undefined||typeof s.protected==='boolean')
  if(s.protected===true)return result('protected')
  if(Array.isArray(f.intents)){
    const named=f.intents.filter(k=>typeof k==='string'&&k.startsWith('venture-')).map(k=>k.slice(8))
    const work=f.intents.filter(k=>typeof k==='string'&&!k.startsWith('venture-'))
    // A venture named in untrusted text never widens scope. It is allowed only when it is the
    // trusted venture or product, or the request is that venture's own production and the
    // trusted writer is its registered producer.
    const permitted=v=>v===s.product||v===s.venture_id||
      (ventureProducers[v]&&ventureProducers[v]===s.writer&&work.length>0&&work.every(k=>productionIntents.includes(k)))
    // When the trusted venture is itself named, other venture names are content of the request
    // (a header that wrongly says another name), not its target.
    const ownNamed=named.some(v=>v===s.product||v===s.venture_id)
    if(!ownNamed&&!named.every(permitted))return result('scope_blocked')
    if(named.length)f={...f,intents:work}
  }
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
    if(f.familiar===true&&(k==='ideas'||k==='position')&&!path.includes('divergence-engine'))path.splice(path.indexOf('strategist'),0,'divergence-engine')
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
    s.moment,release.digest,s.revisions??{},f.intents,f.effect??null,s.request_digest??null,steps,partial,
    s.capabilities.slice().sort(),s.reachable.slice().sort(),(s.prohibited??[]).slice().sort(),s.shadow===true])
  const reusable=typeof s.request_digest==='string' && s.request_digest.trim() && f.effect==='read' && !partial
  if(reusable&&s.previous===input_digest)return {...result('reuse',steps),input_digest}
  return {...result(f.effect==='read'?'plan_only':'approval_required',steps,partial),input_digest}
}

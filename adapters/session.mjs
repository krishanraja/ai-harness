// Offline protocol bridge. Inject the authenticated host's resolver, never model
// output. This module owns no policy, storage, provider, account or write path.
import {brief,resume} from './shadow.mjs'
import {intents,plan,directory,fingerprint} from '../scripts/lib/shadow-policy.mjs'

const denied=()=>({state:'unavailable'})
const validId=v=>typeof v==='string'&&/^[A-Za-z0-9_.:-]{1,128}$/.test(v)
const digest=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v)
const order=['blocked','invalidated','stale','triggered','deadline','changed','relevant']
const limit=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n
const pins=s=>fingerprint([s.actor,s.venture_id,s.work_id,s.opportunity_id??null,s.audience,
  s.purpose,s.channel,s.locale,s.policy,s.capabilities,s.reachable,s.revisions,s.grant_revision,
  s.authenticated,s.protected,s.shadow,s.brand,s.evidence,s.product,s.writer,s.moment,s.task_flags])
const valid=(s,at)=>s&&s.authenticated===true&&s.authorised===true&&
  (s.protected===undefined||s.protected===false)&&validId(s.actor)&&validId(s.venture_id)&&
  validId(s.work_id)&&validId(s.audience)&&validId(s.grant_revision)&&digest(s.policy)&&
  s.revisions&&typeof s.revisions==='object'&&!Array.isArray(s.revisions)&&
  Number.isFinite(at)&&Date.parse(s.expires)>at&&Array.isArray(s.capabilities)&&Array.isArray(s.reachable)

export function clientSession({release,resolve,read,now,measure}){
  let generation=0
  // Only the newest response can be displayed. Fetch check and preview under the
  // same resolved scope. Re-read it before exposing any content to the client.
  async function refresh(query={}){
    const ticket=++generation
    try {
      if(!query||Object.keys(query).some(k=>!['text','layer','expand'].includes(k))||
        (query.layer!==undefined&&!validId(query.layer))||
        (query.text!==undefined&&!limit(query.text,4000))||
        (query.expand!==undefined&&!digest(query.expand)))return denied()
      const s=structuredClone(await resolve())
      if(!valid(s,now()))return denied()
      const rows=directory(release,s)
      const permitted=new Set(rows.map(c=>c.capability_id))
      const snapshot=pins(s)
      const data=await read(structuredClone(s),query.expand)
      const current=await resolve()
      const time=now()
      if(ticket!==generation||!valid(current,time)||!valid(s,time)||pins(current)!==snapshot||
         data?.ok!==true)return denied()
      const allowed=p=>p?.schema==='preview.v1'&&permitted.has(p.capability_id)&&order.includes(p.reason)&&
        (p.blocking===undefined||p.blocking===false)&&
        ['actor','work_id','venture_id','opportunity_id','audience','purpose','channel','locale','policy','grant_revision']
          .every(k=>!Object.hasOwn(p,k)||p[k]===s[k])&&
        Date.parse(p.effective_at)<=time&&validId(p.revision)&&limit(p.summary,2048)
      if(query.expand){
        const p=data.preview
        if(!allowed(p)||p.expansion_ref!==query.expand||!s.reachable.includes(p.capability_id)||
          ['blocked','invalidated','stale'].includes(p.reason)||!(Date.parse(p.expires_at)>time)||
          !limit(data.detail,8192))return denied()
        return {state:'detail',untrusted_data:data.detail,revision:p.revision,expires:p.expires_at,can_execute:false}
      }
      if(!Array.isArray(data.previews)||data.previews.length>500||data.previews.some(p=>!allowed(p)))return denied()
      const previews=data.previews.map(p=>{
        if(!(Date.parse(p.expires_at)>time))return {...p,reason:'stale',summary:'Review required',expansion_ref:null}
        if(!s.reachable.includes(p.capability_id)||['blocked','invalidated','stale'].includes(p.reason))
          return {...p,reason:p.reason==='invalidated'?p.reason:'blocked',summary:'Review required',expansion_ref:null}
        return p
      })
      const {lookup,...view}=brief(rows,previews,s.capabilities,measure)
      const matches=query.layer?lookup(query.layer):[]
      const expansions=previews.filter(p=>digest(p.expansion_ref)).slice(0,3)
        .map(p=>({capability_id:p.capability_id,ref:p.expansion_ref,revision:p.revision}))
      let receipt=null
      if(query.text){
        // Only the original user task enters the cue extractor. Source strings
        // and labels returned by the reader are display-only data.
        const {venture_id,work_id,audience}=s
        const flags=s.task_flags??{}
        receipt=plan(release,{...s,request_digest:fingerprint(query.text)},
          {venture_id,work_id,audience,intents:intents(query.text),effect:'read',
            ai:flags.ai,shift:flags.shift,familiar:flags.familiar,humorous:flags.humorous})
      }
      return {state:'preview',policy:s.policy,work_id:s.work_id,as_of:new Date(time).toISOString(),
        ...view,matches,expansions,receipt,can_execute:false}
    }catch{return denied()}
  }
  async function receive(packet){
    const ticket=++generation
    try {
      const result=await resume(packet,async ref=>{
        const s=await resolve(ref)
        if(!valid(s,now())||s.policy!==release.digest)return null
        directory(release,s)
        return s
      },now())
      return ticket===generation&&Date.parse(packet.expires)>now()?result:denied()
    }catch{return denied()}
  }
  return {refresh,receive,clear(){generation++}}
}

// Offline client adapter. Takes a filtered directory and scoped previews only.
// No transport, persistent cache, job submission, effect, or authorisation token.
export function brief(rows, previews, allowed, measure) {
  if (!Array.isArray(rows) || !Array.isArray(previews) || typeof measure!=='function') throw Error('Unsupported directory')
  const safe=rows.filter(row=>allowed.includes(row.capability_id))
  const ids=new Set(safe.map(row=>row.capability_id))
  const line=row=>[row.capability_id,row.cue,row.exclusion,row.availability].join(' | ')
  let catalogue=safe.map(line).join('\n')
  const reduced=measure(catalogue)>1500
  if(reduced) catalogue=[...new Set(safe.map(row=>row.layer))].sort().join(' · ')
  if(measure(catalogue)>1500)throw Error('Directory too large')
  const eligible=previews.filter(p=>ids.has(p.capability_id))
  const blockers=eligible.filter(p=>p.blocking===true||['blocked','invalidated','stale'].includes(p.reason)).map(p=>p.capability_id)
  const highlights=[]
  for(const p of eligible){
    if(highlights.length===3)break
    const cue=[p.capability_id,p.reason,p.summary??p.gap,p.expires_at??p.expires].join(' | ')
    if(measure([...highlights,cue].join('\n'))<=750)highlights.push(cue)
  }
  return {catalogue,reduced,highlights,blockers,lookup:layer=>safe.filter(r=>r.layer===layer).map(line)}
}

// Resolve under the receiving principal before returning even the title.
// Server supplies current work after rechecking entitlements, never from the packet.
export async function resume(packet,resolve,now) {
  const denied={state:'unavailable'}
  if(!packet||packet.schema!=='continuation.v1'||!Number.isFinite(now)||
    !Number.isFinite(Date.parse(packet.expires))||Date.parse(packet.expires)<=now||
    typeof packet.ref!=='string'||!/^[a-zA-Z0-9_-]{1,150}$/.test(packet.ref))return denied
  let current
  try{ current=await resolve(packet.ref) }catch{return denied}
  if(!current||current.schema!=='work.v1'||current.authorised!==true||!current.work_id||
    !current.venture_id||current.venture_id!==packet.venture_id||current.ref!==packet.ref||
    !current.actor||!current.audience||!current.policy||!current.revisions||
    !(Date.parse(current.expires)>now))return denied
  const keys=new Set([...Object.keys(current.revisions),...Object.keys(packet.pins??{})])
  const changed=[...keys].filter(k=>current.revisions[k]!==packet.pins?.[k])
  return {state:changed.length||current.policy!==packet.policy?'review':'current',
    work_id:current.work_id,opportunity_id:current.opportunity_id,changes:changed.length,
    can_execute:false,approval:null}
}

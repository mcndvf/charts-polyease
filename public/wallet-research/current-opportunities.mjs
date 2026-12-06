// Independent from historical PnL, study and replay. Discovery is a timestamped
// snapshot; chart/account feeds verify actual current positions before trading.
const positive=x=>Number.isFinite(x)&&x>0
const fresh=(at,now,max=7200000)=>Number.isFinite(at)&&at<=now+60000&&now-at<=max
export function positionCoverageComplete(data){
 return data?.coverage_complete===true&&Array.isArray(data.positions)&&Array.isArray(data.checked)&&data.checked.includes('main')&&Array.isArray(data.failed)&&data.failed.length===0
}
export function positionSnapshotEmpty(profile,now=Date.now()){
 const section=profile?.positions,data=section?.data
 return fresh(Date.parse(section?.captured_at),now)&&positionCoverageComplete(data)&&data.positions.length===0
}
export function currentOpportunities(profile,now=Date.now()){
 const section=profile?.positions,at=Date.parse(section?.captured_at),data=section?.data
 const known=fresh(at,now)&&Array.isArray(data?.positions)
 const positions=(Array.isArray(data?.positions)?data.positions:[]).filter(p=>typeof p?.coin==='string'&&Number.isFinite(p.size)&&p.size!==0).map(p=>{
  const mark=positive(p.notional)?p.notional/Math.abs(p.size):null
  const advantage=positive(mark)&&positive(p.entry)?(p.size>0?1:-1)*(1-mark/p.entry)*100:null
  const liquidationDistance=positive(mark)&&positive(p.liquidation)?(p.size>0?mark-p.liquidation:p.liquidation-mark)/mark*100:null
  const protection=p.protection
  const verifiedProtection=known&&protection?.status==='ready'&&fresh(Date.parse(protection.captured_at),now)
  return {...p,mark,advantage,liquidationDistance,ratio:positive(p.venue_equity)&&positive(p.notional)?p.notional/p.venue_equity*100:null,protectionKnown:verifiedProtection,stop:verifiedProtection&&protection.sl===true,take:verifiedProtection&&protection.tp===true}
 }).sort((a,b)=>(b.notional??0)-(a.notional??0))
 return {known,at,positions,partial:!positionCoverageComplete(data)}
}
export function matchCurrentPosition(p,criteria){
 return (!criteria.advantage||Number.isFinite(p.advantage)&&p.advantage>0)&&
 (!criteria.leverage||positive(p.leverage)&&p.leverage<=Number(criteria.leverage))&&
 (!criteria.ratio||Number.isFinite(p.ratio)&&p.ratio<=Number(criteria.ratio))&&
 (!criteria.stop||p.protectionKnown&&p.stop)&&
 (!criteria.side||(criteria.side==='long'?p.size>0:p.size<0))
}
export function selectCurrentOpportunity(profile,criteria={},now=Date.now()){
 const s=currentOpportunities(profile,now),filtered=Object.values(criteria).some(Boolean)
 const matches=s.known?s.positions.filter(p=>matchCurrentPosition(p,criteria)):[]
 // Default includes every published address, even unknown/stale/no positions.
 // Optional live filters only test evidence from the same matching position.
 return {...s,matches,visible:!filtered||(s.known&&matches.length>0)}
}

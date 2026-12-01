const url='https://api.bls.gov/publicAPI/v2/timeseries/data/'
const ttl=2*3600000
const definitions=Object.freeze({
 CUSR0000SA0:['CPI','mom_pct'],
 CES0000000001:['Employment situation','change_thousands'],
 WPSFD4:['PPI','mom_pct'],
 JTS000000000000000JOL:['JOLTS','level_thousands']
})
const numeric=s=>typeof s==='string'&&/^-?\d+(?:\.\d+)?$/.test(s)?Number(s):null
const round=(n,d)=>Math.round(n*10**d)/10**d
export function parseBlsResults(raw,now=Date.now()){
 if(raw?.status!=='REQUEST_SUCCEEDED'||!Array.isArray(raw.Results?.series))throw Error('Invalid BLS observations')
 const rows=[],seen=new Set(),month=new Date(now).toISOString().slice(0,7)
 for(const s of raw.Results.series){
  const spec=Object.hasOwn(definitions,s.seriesID)?definitions[s.seriesID]:null
  if(!spec||seen.has(s.seriesID)||!Array.isArray(s.data))continue
  const points=new Map()
  for(const x of s.data){
   if(!/^\d{4}$/.test(x.year)||!/^M(0[1-9]|1[0-2])$/.test(x.period))continue
   const period=x.year+'-'+x.period.slice(1),value=numeric(x.value)
   if(period>=month||value===null||!Number.isFinite(value)||value<0||points.has(period))continue
   points.set(period,value)
  }
  const periods=[...points.keys()].sort().reverse(),p=periods[0]
  if(!p)continue
  const prev=(p,n)=>{const d=new Date(p+'-01T00:00Z');d.setUTCMonth(d.getUTCMonth()-n);return d.toISOString().slice(0,7)}
  const a=points.get(p),b=points.get(prev(p,1)),c=points.get(prev(p,2)),[title,unit]=spec
  if(b===undefined)continue
  let actual,previous
  if(unit==='mom_pct'){if(!(b>0&&c>0))continue;actual=round((a/b-1)*100,2);previous=round((b/c-1)*100,2)}
  else if(unit==='change_thousands'){if(c===undefined)continue;actual=a-b;previous=b-c}
  else{actual=a;previous=b}
  if(!Number.isFinite(actual)||!Number.isFinite(previous))continue
  seen.add(s.seriesID);rows.push({title,seriesId:s.seriesID,period:p,previousPeriod:prev(p,1),actual,previous,unit})
 }
 if(!rows.length)throw Error('BLS observations unavailable')
 return {source:'BLS',retrievedAt:now,rows}
}
export function createBlsResults({fetcher=fetch,now=Date.now}={}){
 let cache=null,pending=null,attempt=-Infinity
 async function load(){
  if(cache&&now()-cache.retrievedAt<ttl)return cache
  if(pending)return pending
  if(now()-attempt<ttl){if(cache&&now()-cache.retrievedAt<86400000)return cache;throw Error('BLS observations unavailable')}
  attempt=now()
  const year=new Date(now()).getUTCFullYear()
  pending=(async()=>{
   const r=await fetcher(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','User-Agent':'CHATS public economic data reader'},body:JSON.stringify({seriesid:Object.keys(definitions),startyear:String(year-1),endyear:String(year)}),signal:AbortSignal.timeout(15000),redirect:'error'})
   if(!r.ok||!r.body)throw Error('BLS observations unavailable')
   const reader=r.body.getReader();let size=0,parts=[]
   try{for(;;){const x=await reader.read();if(x.done)break;size+=x.value.byteLength;if(size>1024*1024){await reader.cancel();throw Error('BLS response too large')}parts.push(Buffer.from(x.value))}}finally{reader.releaseLock()}
   const result=parseBlsResults(JSON.parse(new TextDecoder().decode(Buffer.concat(parts))),now());cache=result;return result
  })().catch(error=>{if(cache&&now()-cache.retrievedAt<86400000)return cache;throw error}).finally(()=>{pending=null})
  return pending
 }
 return {load}
}

import {wallToUtc} from '../../public/profile-session.mjs'
export const BLS_URL='https://www.bls.gov/schedule/news_release/bls.ics'
const kinds=[[/^Job Openings and Labor Turnover/i,'JOLTS'],[/^Employment Situation/i,'Employment situation'],[/^Consumer Price Index/i,'CPI'],[/^Producer Price Index/i,'PPI'],[/^Employment Cost Index/i,'ECI']]
export function parseBlsCalendar(raw,now=Date.now(),lookbackMs=0){
 if(typeof raw!=='string'||raw.length>500000||!raw.startsWith('BEGIN:VCALENDAR')||!raw.includes('Bureau of Labor Statistics')||!raw.includes('END:VCALENDAR'))throw Error('Invalid BLS calendar')
 const rows=new Map()
 for(const match of raw.replace(/\r?\n[ \t]/g,'').matchAll(/BEGIN:VEVENT\r?\n([\s\S]*?)END:VEVENT/g)){
  const body=match[1],summary=/^SUMMARY:(.*)$/m.exec(body)?.[1]?.trim(),title=kinds.find(([pattern])=>pattern.test(summary??''))?.[1]
  if(!title||/^STATUS:CANCELLED/m.test(body))continue
  const d=/^DTSTART;TZID=US-Eastern:(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})\s*$/m.exec(body)
  if(!d)continue
  const t=Date.UTC(+d[1],+d[2]-1,+d[3],+d[4],+d[5],+d[6])
  if(new Date(t).toISOString().slice(0,10)!==d[1]+'-'+d[2]+'-'+d[3])continue
  const time=wallToUtc(t,'America/New_York')
  if(time>now-lookbackMs&&time<=now+62*86400000)rows.set(title+time,{title,time,source:'BLS',url:'https://www.bls.gov/schedule/'})
 }
 if(!rows.size)throw Error('No supported future releases in BLS calendar')
 return [...rows.values()].sort((a,b)=>a.time-b.time)
}
export function createBlsCalendar({fetcher=fetch,now=Date.now,lookbackMs=0}={}){
 let cache=null,pending=null,attempt=-Infinity
 async function load(){
  const t=now();if(cache&&t-cache.retrievedAt<6*3600000)return cache
  if(pending)return pending
  if(t-attempt<600000)throw Error('BLS retry later')
  attempt=t
  pending=(async()=>{const r=await fetcher(BLS_URL,{headers:{'User-Agent':'Mozilla/5.0','Accept':'*/*'},redirect:'error',signal:AbortSignal.timeout(12000)})
   if(!r.ok||!r.body)throw Error('BLS HTTP '+r.status)
   const reader=r.body.getReader(),chunks=[];let bytes=0
   try{for(;;){const x=await reader.read();if(x.done)break;bytes+=x.value.byteLength;if(bytes>500000){await reader.cancel();throw Error('BLS calendar too large')}chunks.push(Buffer.from(x.value))}}finally{reader.releaseLock()}
   const retrievedAt=now();return cache={source:'BLS',retrievedAt,rows:parseBlsCalendar(Buffer.concat(chunks).toString('utf8'),retrievedAt,lookbackMs)}
  })().finally(()=>{pending=null})
  return pending
 }
 return {load}
}

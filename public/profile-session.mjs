// Civil-session boundaries use actual IANA zone rules, including DST.
// Ambiguous wall time: earliest occurrence. Nonexistent wall time: shift
// forward by the DST gap. Subperiods are elapsed real time, never fake trades.
const DAY=86400000
const formats=new Map()
function formatter(zone){
 if(!formats.has(zone))formats.set(zone,new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}))
 return formats.get(zone)
}
export function validSessionZone(zone){try{return typeof zone==='string'&&zone.length<=80&&!!formatter(zone)}catch{return false}}
function civilTime(timestamp,zone){
 const p=Object.fromEntries(formatter(zone).formatToParts(timestamp).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]))
 return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)
}
export function wallToUtc(target,zone){
 const offsets=new Set([-36,-12,0,12,36].map(hours=>{
  const sample=target+hours*3600000
  return civilTime(sample,zone)-sample
 }))
 const candidates=[...offsets].map(offset=>target-offset).sort((a,b)=>a-b)
 const exact=candidates.find(t=>civilTime(t,zone)===target)
 if(exact!==undefined)return exact
 const after=candidates.filter(t=>civilTime(t,zone)>target).sort((a,b)=>civilTime(a,zone)-civilTime(b,zone)||a-b)
 if(after.length)return after[0]
 throw Error('Unresolvable local session time')
}
export function sessionWindow(timestamp,{zone='UTC',startMinutes=0,mergeDays=1,splitMinutes=0}={}){
 if(!Number.isSafeInteger(timestamp)||!validSessionZone(zone)||!Number.isInteger(startMinutes)||Math.abs(startMinutes)>=1440||!Number.isInteger(mergeDays)||mergeDays<1||mergeDays>7||!Number.isInteger(splitMinutes)||splitMinutes<0||splitMinutes>=1440||(mergeDays>1&&splitMinutes))throw Error('Invalid civil session')
 const minute=((startMinutes%1440)+1440)%1440,offset=minute*60000
 let day=Math.floor(civilTime(timestamp,zone)/DAY)
 let start=wallToUtc(day*DAY+offset,zone)
 if(timestamp<start)day--
 if(mergeDays>1)day=Math.floor(day/mergeDays)*mergeDays
 start=wallToUtc(day*DAY+offset,zone)
 const end=wallToUtc((day+mergeDays)*DAY+offset,zone)
 if(splitMinutes){
  const split=wallToUtc(day*DAY+offset+splitMinutes*60000,zone)
  if(split<=start||split>=end)throw Error('Session split falls outside actual session')
  return timestamp<split?{start,end:split,zone}:{start:split,end,zone}
 }
 return {start,end,zone}
}

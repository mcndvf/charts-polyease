// A session manifest declares actual UTC open/close boundaries, including
// early closes, overnight sessions and holidays. Never infer missing bars
// from an exchange label or from the local machine timezone.
import {validSessionZone,wallToUtc} from './profile-session.mjs'
export const CALENDAR_VERSION='1.0.0-explicit-session-manifest'
const label=v=>typeof v==='string'&&v.trim().length>0&&v.length<=160&&!/[\u0000-\u001f]/.test(v)
export function validateCalendar(calendar,venue){
 if(!calendar||calendar.schema!=='charts.session_calendar.v1'||calendar.venue!==venue||!label(calendar.source)||!validSessionZone(calendar.zone)||
 !Number.isSafeInteger(calendar.coverageStart)||!Number.isSafeInteger(calendar.coverageEnd)||calendar.coverageEnd<=calendar.coverageStart||
 !Array.isArray(calendar.sessions)||calendar.sessions.length>20000)throw Error('Invalid explicit exchange session manifest')
 let prev=calendar.coverageStart
 const sessions=calendar.sessions.map(s=>{
  if(!Number.isSafeInteger(s.open)||!Number.isSafeInteger(s.close)||s.open<prev||s.close<=s.open||s.close>calendar.coverageEnd)throw Error('Invalid or overlapping exchange session')
  prev=s.close;return {open:s.open,close:s.close}
 })
 return {schema:calendar.schema,venue,source:calendar.source,zone:calendar.zone,coverageStart:calendar.coverageStart,coverageEnd:calendar.coverageEnd,sessions,version:CALENDAR_VERSION}
}
export function sessionAt(calendar,time){
 if(!calendar||time<calendar.coverageStart||time>=calendar.coverageEnd)return {status:'unknown'}
 let lo=0,hi=calendar.sessions.length
 while(lo<hi){const mid=(lo+hi)>>1;if(calendar.sessions[mid].open<=time)lo=mid+1;else hi=mid}
 const s=calendar.sessions[lo-1]
 return s&&time<s.close?{status:'open',...s}:{status:'closed'}
}
export function calendarAudit(rows,calendar,interval){
 if(!calendar)return {status:'unknown',outside:[],missing:[],closedGaps:0}
 const outside=[],missing=[];let closedGaps=0
 for(let i=0;i<rows.length;i++){
  const row=rows[i],session=sessionAt(calendar,row.timestamp)
  if(session.status!=='open'||row.closeTime>=session.close){outside.push({timestamp:row.timestamp,status:session.status});continue}
  if(i===0)continue
  const prev=rows[i-1]
  if(row.timestamp<=prev.closeTime+1)continue
  const start=prev.closeTime+1,end=row.timestamp
  if(start<calendar.coverageStart||end>calendar.coverageEnd){missing.push({start,end,status:'unknown'});continue}
  let any=false
  for(const s of calendar.sessions){
   if(s.close<=start)continue;if(s.open>=end)break
   const a=Math.max(start,s.open),b=Math.min(end,s.close)
   if(b>a){missing.push({start:a,end:b,status:'missing-open-time'});any=true}
  }
  if(!any)closedGaps++
 }
 return {status:'declared-not-independently-verified',outside,missing,closedGaps,interval,source:calendar.source}
}
export function aggregateSessionMinutes(snapshot,minutes){
 if(!snapshot.calendar||snapshot.period!=='1m'||!Number.isInteger(minutes)||minutes<2||minutes>1440)throw Error('Session aggregation requires explicit calendar and 1m bars')
 const groups=new Map(),excluded=[],interval=minutes*60000
 for(const row of snapshot.rows){
  const session=sessionAt(snapshot.calendar,row.timestamp)
  if(session.status!=='open'||row.closeTime>=session.close||row.closeTime!==row.timestamp+59999||(row.timestamp-session.open)%60000){excluded.push({timestamp:row.timestamp,reason:'not aligned to declared session'});continue}
  const start=session.open+Math.floor((row.timestamp-session.open)/interval)*interval,end=Math.min(start+interval,session.close)
  const bucket=groups.get(start)??{start,end,rows:[]};bucket.rows.push(row);groups.set(start,bucket)
 }
 const rows=[]
 for(const {start,end,rows:g} of groups.values()){
  const expected=(end-start)/60000
  if(!Number.isInteger(expected)||g.length!==expected||!g.every((r,i)=>r.timestamp===start+i*60000)){excluded.push({timestamp:start,observed:g.length,expected,reason:'missing observed minute'});continue}
  rows.push({timestamp:start,closeTime:end-1,open:g[0].open,high:Math.max(...g.map(r=>r.high)),low:Math.min(...g.map(r=>r.low)),close:g.at(-1).close,volume:g.reduce((s,r)=>s+r.volume,0),...(g.every(r=>r.turnover!==undefined)?{turnover:g.reduce((s,r)=>s+r.turnover,0)}:{})})
 }
 return {rows,excluded,algorithm:CALENDAR_VERSION,interval}
}

// Published regular NYSE equity hours only. The bounded official schedule
// does not cover exceptional trading halts, extended sessions, or other venues.
const NYSE_CLOSED=new Set(['2026-01-01','2026-01-19','2026-02-16','2026-04-03','2026-05-25','2026-06-19','2026-07-03','2026-09-07','2026-11-26','2026-12-25','2027-01-01','2027-01-18','2027-02-15','2027-03-26','2027-05-31','2027-06-18','2027-07-05','2027-09-06','2027-11-25','2027-12-24','2028-01-17','2028-02-21','2028-04-14','2028-05-29','2028-06-19','2028-07-04','2028-09-04','2028-11-23','2028-12-25'])
const NYSE_SHORT=new Set(['2026-11-27','2026-12-24','2027-11-26','2028-07-03','2028-11-24'])
let nyse
export function nyseCoreCalendar(){
 if(nyse)return nyse
 const zone='America/New_York',start=Date.UTC(2026,0,1),end=Date.UTC(2029,0,1),day=86400000,sessions=[]
 for(let t=start;t<end;t+=day){const d=new Date(t),date=d.toISOString().slice(0,10);if([0,6].includes(d.getUTCDay())||NYSE_CLOSED.has(date))continue
  sessions.push({open:wallToUtc(t+570*60000,zone),close:wallToUtc(t+(NYSE_SHORT.has(date)?780:960)*60000,zone)})
 }
 nyse=validateCalendar({schema:'charts.session_calendar.v1',venue:'NYSE',source:'NYSE published core hours 2026-2028; https://www.nyse.com/trade/hours-calendars',zone,coverageStart:wallToUtc(start,zone),coverageEnd:wallToUtc(end,zone),sessions},'NYSE')
 return nyse
}

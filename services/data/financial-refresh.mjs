// Publication-aware polling, using the source's local civil time (DST safe).
// These are polling windows, not assertions about exact upstream release times.
const MIN=60000,HOUR=60*MIN;
const formatters=new Map();
function local(t,zone){
 if(!formatters.has(zone))formatters.set(zone,new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
 const p=Object.fromEntries(formatters.get(zone).formatToParts(t).map(x=>[x.type,x.value]));
 return {date:p.year+'-'+p.month+'-'+p.day,weekend:['Sat','Sun'].includes(p.weekday),minute:+p.hour*60+ +p.minute};
}
export const BLS_REFRESH_BUDGET=12; // rolling 24 hours; reserve 13 of the public API's 25 calls for the existing macro results path
export function financialRefreshInterval(source,t,latestPeriods=[],error=null,releaseTimes=null){
 const ecb=source==='ecb-reference-fx',bls=source==='bls-public-series';
 const l=local(t,ecb?'Europe/Berlin':'America/New_York');
 const m=l.minute;
 // A failed request is retried promptly, but never in a tight loop.
 if(error)return /429|limit|quota|threshold/i.test(error)?HOUR:5*MIN;
 if(bls){
  if(Array.isArray(releaseTimes)){
   const elapsed=releaseTimes.map(x=>t-x).filter(x=>x>=0&&x<45*MIN);
   if(elapsed.some(x=>x<8*MIN))return MIN;
   if(elapsed.length)return 5*MIN;
  }else{
   // Calendar unavailable: retain a quota-bounded 08:30 ET fallback.
   if(!l.weekend&&m>=510&&m<524)return 2*MIN;
   if(!l.weekend&&m>=524&&m<555)return 5*MIN;
  }
  return 6*HOUR;
 }
 if(l.weekend)return 6*HOUR;
 const complete=latestPeriods.length>0&&latestPeriods.every(p=>p===l.date);
 if(complete)return HOUR;
 if(ecb&&m>=960&&m<1020)return MIN;
 if(source==='us-treasury-yields'&&m>=930&&m<1080)return 2*MIN;
 if(source==='cboe-volatility'&&m>=960&&m<1140)return 2*MIN;
 if(ecb&&m>=1020&&m<1200||!ecb&&m>=1080&&m<1380)return 10*MIN;
 return HOUR;
}

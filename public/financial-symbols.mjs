// Read-only reference symbols are distinct from exchange products. Only
// explicitly enabled public series may enter the workspace catalogue.
export const FINANCIAL_SYMBOLS=Object.freeze([
 Object.freeze({id:'CBOE:VIX',ticker:'VIX',names:Object.freeze(['CBOE Volatility Index','恐慌指数','恐慌指數']),category:'index',source:'CBOE',unit:'index points',nativePeriod:'1d',periods:Object.freeze(['1d','1w','1M']),tradable:false,realtime:false}),
]);
const symbols=new Map(FINANCIAL_SYMBOLS.map(s=>[s.id,s]));
export const financialSymbol=id=>symbols.get(id)??null;
export const isFinancial=id=>symbols.has(id);
export const financialPeriod=(id,period)=>financialSymbol(id)?.periods.includes(period)??false;
export const financialMarketType=id=>isFinancial(id)?'reference':null;
export function describeFinancial(id,latest=null,previous=null,capturedAt=null){
 const s=financialSymbol(id);if(!s)return null;
 return {coin:id,dex:'',source:'financial',ticker:s.ticker,pair:s.ticker,names:[...s.names],category:s.category,tradable:false,realtime:false,volume:null,funding:null,openInterest:null,mark:null,referencePrice:latest?.close??null,change24h:Number.isFinite(latest?.close)&&previous?.close>0?(latest.close/previous.close-1)*100:null,statsAt:capturedAt,observationDate:latest?.period??null};
}
const DAY=86400000,WEEK=7*DAY,MONDAY=4*DAY;
// The monthly duration is only a period identity / display hint. Calculations
// and comparisons use the exact calendar bounds, never a 30-day month.
export const REFERENCE_MONTH=31*DAY;
export function referencePeriodStart(timestamp,period){
 if(period==='1d')return Math.floor(timestamp/DAY)*DAY;
 if(period==='1w')return Math.floor((timestamp-MONDAY)/WEEK)*WEEK+MONDAY;
 if(period==='1M'){const d=new Date(timestamp);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)}
 throw Error('Unsupported financial period');
}
export function referencePeriodEnd(timestamp,period){
 const start=referencePeriodStart(timestamp,period);
 if(period==='1M'){const d=new Date(start);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)}
 return start+(period==='1w'?WEEK:DAY);
}
export const referencePeriodFromInterval=interval=>interval===DAY?'1d':interval===WEEK?'1w':interval===REFERENCE_MONTH?'1M':null;
export const referenceFrameInterval=frame=>({D:DAY,'1D':DAY,W:WEEK,'1W':WEEK,M:REFERENCE_MONTH,'1M':REFERENCE_MONTH})[frame];
const midnight=p=>typeof p==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p)?Date.parse(p+'T00:00:00Z'):NaN;
function dayRow(r){
 const timestamp=midnight(r?.period),{open,high,low,close}=r??{};
 if(!Number.isSafeInteger(timestamp)||new Date(timestamp).toISOString().slice(0,10)!==r.period||![open,high,low,close].every(Number.isFinite)||low<=0||low>Math.min(open,close)||high<Math.max(open,close)||r.status)return null;
 // No volume is published for VIX; null is intentionally not zero.
 return {timestamp,closeTime:timestamp+DAY-1,open,high,low,close,volume:null};
}
export function financialRows(id,period,payload,{now=Date.now(),limit=5000,before=Infinity}={}){
 if(!financialPeriod(id,period)||payload?.series?.id!==id||payload.series.kind!=='ohlc'||payload.series.frequency!=='D'||!Number.isSafeInteger(payload.capturedAt)||payload.capturedAt>now||!Array.isArray(payload.rows)||payload.rows.length>10000)throw Error('Invalid financial history');
 const dates=new Set(),days=[],badPeriods=new Set();
 for(const r of payload.rows){
  const t=midnight(r?.period);
  if(!Number.isSafeInteger(t)||dates.has(t))throw Error('Invalid financial observation date');
  dates.add(t);
  const row=dayRow(r);
  if(!row){if(r.status!=='invalid_ohlc')throw Error('Invalid financial observation');badPeriods.add(referencePeriodStart(t,period));continue}
  if(row.closeTime<now)days.push(row);
 }
 days.sort((a,b)=>a.timestamp-b.timestamp);
 if(period==='1d')return days.filter(r=>r.timestamp<before).slice(-limit);
 const groups=new Map();
 for(const row of days){
  const t=referencePeriodStart(row.timestamp,period);
  if(referencePeriodEnd(t,period)>now||t>=before||badPeriods.has(t))continue;
  const group=groups.get(t)??[];group.push(row);groups.set(t,group);
 }
 return [...groups].map(([timestamp,g])=>({timestamp,closeTime:referencePeriodEnd(timestamp,period)-1,open:g[0].open,high:Math.max(...g.map(r=>r.high)),low:Math.min(...g.map(r=>r.low)),close:g.at(-1).close,volume:null})).slice(-limit);
}
export function createFinancialClient({fetcher=fetch,now=Date.now,ttl=300000}={}){
 let cached=null,pending=null;
 async function load(){
  if(cached&&now()-cached.at<ttl)return cached.data;
  if(!pending)pending=(async()=>{
   const r=await fetcher('/gateway/financial/history?id=CBOE%3AVIX&limit=10000',{signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error('Financial data HTTP '+r.status);
   const data=await r.json();financialRows('CBOE:VIX','1d',data,{now:now(),limit:1});
   cached={at:now(),data};return data;
  })().finally(()=>pending=null);
  return pending;
 }
 return {async history(id,period,options){if(!financialPeriod(id,period))throw Error('Unsupported financial timeframe');const d=await load();return {rows:financialRows(id,period,d,{now:now(),...options}),capturedAt:d.capturedAt}},async catalog(){
  const r=await fetcher('/gateway/financial/catalog',{signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('Financial catalog HTTP '+r.status);
  const d=await r.json();
  if(!Array.isArray(d.symbols))throw Error('Invalid financial catalog');
  return d.symbols.flatMap(s=>isFinancial(s.id)&&s.tradable===false&&s.available&&Number.isFinite(s.latest?.close)?[describeFinancial(s.id,s.latest,s.previous,s.capturedAt)]:[]);
 }};
}

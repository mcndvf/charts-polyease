// Read-only reference symbols are distinct from exchange products. Only
// explicitly enabled public series may enter the workspace catalogue.
const scalar=(id,ticker,names,unit,source='BLS',nativePeriod='1M',category='economic')=>Object.freeze({id,ticker,names:Object.freeze(names),category,source,unit,nativePeriod,periods:Object.freeze([nativePeriod]),kind:'scalar',tradable:false,realtime:false});
export const CBOE_DAILY_IDS=Object.freeze(['CBOE:VIX','CBOE:VIX3M','CBOE:VVIX','CBOE:VIX9D','CBOE:VIX6M','CBOE:VIX1Y']);
const vol=(ticker,names)=>Object.freeze({id:'CBOE:'+ticker,ticker,names:Object.freeze(names),category:'index',kind:'ohlc',source:'CBOE',unit:'index points',nativePeriod:'1d',periods:Object.freeze(['1d','1w','1M']),tradable:false,realtime:false});
export const FINANCIAL_SYMBOLS=Object.freeze([
 scalar('UST:US02Y','US02Y',['US Treasury 2-year CMT yield','美国2年期国债收益率','美國2年期國債收益率'],'percent','U.S. Treasury','1d'),
 scalar('UST:US10Y','US10Y',['US Treasury 10-year CMT yield','美国10年期国债收益率','美國10年期國債收益率'],'percent','U.S. Treasury','1d'),
 scalar('UST:US30Y','US30Y',['US Treasury 30-year CMT yield','美国30年期国债收益率','美國30年期國債收益率'],'percent','U.S. Treasury','1d'),
 scalar('ECB:EURUSD','EUR/USD (ECB)',['ECB euro foreign exchange reference rate','欧元美元参考汇率','歐元美元參考匯率'],'USD/EUR','ECB statistics','1d','forex'),
 scalar('BLS:CUUR0000SA0','CPI (NSA)',['US Consumer Price Index, not seasonally adjusted','美国未季调CPI','美國未季調CPI','ECONOMICS:USCPI'],'index 1982-84=100'),
 scalar('BLS:CUSR0000SA0','CPI (SA)',['US Consumer Price Index, seasonally adjusted','美国季调CPI','美國季調CPI','FRED:CPIAUCSL'],'index 1982-84=100'),
 scalar('BLS:LNS14000000','UNRATE',['US Unemployment Rate','美国失业率','美國失業率','FRED:UNRATE','ECONOMICS:USUR'],'percent'),
 scalar('BLS:CES0000000001','PAYEMS',['US Total Nonfarm Payroll Employment','美国非农就业总人数','美國非農就業總人數','FRED:PAYEMS'],'thousands of persons'),
 vol('VIX',['CBOE Volatility Index','恐慌指数','恐慌指數']),
 vol('VIX3M',['CBOE 3-month volatility index','三个月波动率指数','三個月波動率指數']),
 vol('VIX9D',['CBOE 9-day volatility index','九天波动率指数','九天波動率指數']),
 vol('VIX6M',['CBOE 6-month volatility index','六个月波动率指数','六個月波動率指數']),
 vol('VIX1Y',['CBOE 1-year volatility index','一年波动率指数','一年波動率指數']),
 scalar('CBOE:VVIX','VVIX',['CBOE VIX volatility index','VIX的波动率','VIX的波動率'],'index points','CBOE','1d','index'),
]);
const symbols=new Map(FINANCIAL_SYMBOLS.map(s=>[s.id,s]));
export const financialSymbol=id=>symbols.get(id)??null;
export const isFinancial=id=>symbols.has(id);
export const isScalarFinancial=id=>financialSymbol(id)?.kind==='scalar';
export const isDailyScalarFinancial=id=>isScalarFinancial(id)&&financialSymbol(id).nativePeriod==='1d';
export const REFERENCE_PINE_SOURCE='CBOE daily historical index (UTC day-end availability approximation; volume unavailable)';
export const SCALAR_PINE_SOURCE='Financial daily scalar observation (UTC day-end availability approximation; OHLCV unavailable except close)';
export const hasFinancialPineSource=source=>typeof source==='string'&&FINANCIAL_SYMBOLS.some(s=>source.includes(s.id));
export const financialPeriod=(id,period)=>financialSymbol(id)?.periods.includes(period)??false;
export const financialMarketType=id=>isFinancial(id)?'reference':null;
export function describeFinancial(id,latest=null,previous=null,capturedAt=null){
 const s=financialSymbol(id);if(!s)return null;
 const scalar=s.kind==='scalar',value=scalar?latest?.value:latest?.close,prior=scalar?previous?.value:previous?.close;
 return {coin:id,dex:'',source:'financial',ticker:s.ticker,pair:s.ticker,names:[...s.names],category:s.category,tradable:false,realtime:false,volume:null,funding:null,openInterest:null,mark:null,referencePrice:value??null,change24h:scalar?null:Number.isFinite(value)&&prior>0?(value/prior-1)*100:null,statsAt:capturedAt,observationDate:latest?.period??null,unit:s.unit,referenceKind:s.kind};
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
 const spec=financialSymbol(id);
 if(!financialPeriod(id,period)||payload?.series?.id!==id||payload.series.kind!==spec.kind||payload.series.frequency!==(spec.nativePeriod==='1M'?'M':'D')||!Number.isSafeInteger(payload.capturedAt)||payload.capturedAt>now||!Array.isArray(payload.rows)||payload.rows.length>10000)throw Error('Invalid financial history');
 if(spec.kind==='scalar'){
  const seen=new Set(),rows=[],monthly=spec.nativePeriod==='1M',datePattern=monthly?/^\d{4}-(0[1-9]|1[0-2])$/:/^\d{4}-\d{2}-\d{2}$/;
  for(const r of payload.rows){
   if(!r||!datePattern.test(r.period)||seen.has(r.period)||r.period>new Date(payload.capturedAt).toISOString().slice(0,monthly?7:10)||r.value===null&&r.status!=='missing'||r.value!==null&&(!Number.isFinite(r.value)||r.value<0)||r.status!==undefined&&!['missing','preliminary'].includes(r.status))throw Error('Invalid scalar observation');
   seen.add(r.period);
   const timestamp=Date.parse(r.period+(monthly?'-01':'')+'T00:00:00Z');
   if(!Number.isSafeInteger(timestamp)||new Date(timestamp).toISOString().slice(0,monthly?7:10)!==r.period)throw Error('Invalid scalar observation date');
   // The chart's line renderer consumes close. Only a scalar value is
   // projected into that field; no OHLC or volume is constructed.
   if(timestamp<before)rows.push({timestamp,closeTime:referencePeriodEnd(timestamp,period)-1,value:r.value,close:r.value,volume:null,scalar:true,status:r.status??null,capturedAt:payload.capturedAt});
  }
  return rows.sort((a,b)=>a.timestamp-b.timestamp).slice(-limit);
 }
 const dates=new Set(),days=[],badPeriods=new Set();
 for(const r of payload.rows){
  const t=midnight(r?.period);
  if(!Number.isSafeInteger(t)||dates.has(t))throw Error('Invalid financial observation date');
  dates.add(t);
  const row=dayRow(r);
  if(!row){if(r.status!=='invalid_ohlc')throw Error('Invalid financial observation');badPeriods.add(referencePeriodStart(t,period));continue}
  // The source has published the official daily observation; display it immediately.
  // Pine still uses the established conservative UTC day-end alignment.
  if(row.timestamp<=now)days.push(row);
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
export function createFinancialClient({fetcher=fetch,now=Date.now,ttl=15000}={}){
 const cached=new Map(),pending=new Map(),digests=new Map();
 async function load(id){
  const saved=cached.get(id);if(saved&&(digests.has(id)?saved.data.digest===digests.get(id):now()-saved.at<ttl))return saved.data;
  if(!pending.has(id))pending.set(id,(async()=>{
   const r=await fetcher('/gateway/financial/history?id='+encodeURIComponent(id)+'&limit=10000',{signal:AbortSignal.timeout(15000)});
   if(!r.ok)throw Error('Financial data HTTP '+r.status);
   const data=await r.json();financialRows(id,financialSymbol(id).nativePeriod,data,{now:now(),limit:1});
   cached.set(id,{at:now(),data});return data;
  })().finally(()=>pending.delete(id)));
  return pending.get(id);
 }
 return {async history(id,period,options){if(!financialPeriod(id,period))throw Error('Unsupported financial timeframe');const d=await load(id);return {rows:financialRows(id,period,d,{now:now(),...options}),capturedAt:d.capturedAt,digest:d.digest}},async catalog(){
  const r=await fetcher('/gateway/financial/catalog',{signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('Financial catalog HTTP '+r.status);
  const d=await r.json();
  if(!Array.isArray(d.symbols))throw Error('Invalid financial catalog');
  for(const s of d.symbols)if(isFinancial(s.id)&&typeof s.digest==='string')digests.set(s.id,s.digest);
  return d.symbols.flatMap(s=>isFinancial(s.id)&&s.tradable===false&&s.available&&Number.isFinite(isScalarFinancial(s.id)?s.latest?.value:s.latest?.close)?[{...describeFinancial(s.id,s.latest,s.previous,s.capturedAt),digest:s.digest??null}]:[]);
 }};
}

// The CPI level in the BLS adapter is seasonally adjusted; TradingView's CPI
// and NFP codes must not silently be mapped to a different definition.
export const ECONOMIC_FIELDS=Object.freeze({'US:UR':'BLS:LNS14000000','US:NFP':'BLS:CES0000000001','US:CPI':'BLS:CUUR0000SA0'});
export function validEconomicValue(field,value,status){
 if(status==='missing')return value===null;
 if(!Number.isFinite(value))return false;
 return field==='US:UR'?value>=0&&value<=100:field==='US:NFP'?Number.isSafeInteger(value)&&Math.abs(value)<=50000000:field==='US:CPI'?value>0&&value<100000:false;
}
export function validateEconomicTimeline(payload,field,now=Date.now()){
 const id=Object.hasOwn(ECONOMIC_FIELDS,field)?ECONOMIC_FIELDS[field]:null;
 if(!id||payload?.series?.id!==id||payload.series.kind!=='scalar'||payload.series.frequency!=='M'||payload.source!=='BLS'||!['capture_only','vintage_date_and_capture'].includes(payload.availability)||(field==='US:NFP'?payload.transform!=='monthly_change_persons':payload.transform!==undefined)||!Array.isArray(payload.points)||payload.points.length>5000)throw Error('Invalid economic timeline');
 const archived=payload.availability==='vintage_date_and_capture';
 if(archived&&(payload.vintageArchive?.clock!=='next_utc_day_08:00'||typeof payload.vintageArchive?.sha256!=='string'||!/^https:\/\/alfred\.stlouisfed\.org\/series\?seid=/.test(payload.vintageArchive?.url??'')))throw Error('Invalid economic vintage provenance');
 let prior=-1,captured=false;
 return {field,points:payload.points.map(p=>{
  if(p.origin==='ALFRED'){
   if(!archived||captured||!/^\d{4}-\d{2}-\d{2}$/.test(p.vintageDate)||p.availableAt!==Date.parse(p.vintageDate+'T00:00:00Z')+86400000+8*3600000)throw Error('Invalid economic vintage time');
  }else captured=true;
  if(!Number.isSafeInteger(p.availableAt)||p.availableAt<=prior||p.availableAt>now||!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.period)||p.period>new Date(p.availableAt).toISOString().slice(0,7)||!['preliminary','missing',null].includes(p.status)||!validEconomicValue(field,p.value,p.status))throw Error('Invalid economic observation');
  prior=p.availableAt;return {availableAt:p.availableAt,period:p.period,value:p.value,status:p.status};
 })};
}
export function createEconomicClient({fetcher=fetch,now=Date.now,ttl=15000}={}){
 const cache=new Map(),pending=new Map();
 return {invalidate(){cache.clear()},async timeline(field){
  const id=Object.hasOwn(ECONOMIC_FIELDS,field)?ECONOMIC_FIELDS[field]:null;if(!id)throw Error('Unsupported economic field: '+field);
  const saved=cache.get(field);if(saved&&now()-saved.at<ttl)return saved.data;
  if(!pending.has(field))pending.set(field,(async()=>{
   const response=await fetcher('/gateway/financial/timeline?id='+encodeURIComponent(id)+(field==='US:NFP'?'&transform=monthly_change_persons':''),{signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Object.assign(Error('Economic timeline HTTP '+response.status),{status:response.status,retryAfter:response.headers?.get('Retry-After')});
   const data=validateEconomicTimeline(await response.json(),field,now());
   cache.set(field,{at:now(),data});return data;
  })().finally(()=>pending.delete(field)));
  return pending.get(field);
 }};
}

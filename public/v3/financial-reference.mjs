import {financialSymbol,isFinancial} from '../financial-symbols.mjs';
// Shared read-only financial input. Observed data, not exchange candles.
// The freshness bound is tied to the provider's registered polling cadence.
export const financialMaxAge=id=>financialSymbol(id)?.nativePeriod==='1d'?12*3600000:48*3600000;
export function financialOperands(expression){
 const out=new Set();
 function visit(n){if(n?.children)n.children.forEach(visit);else for(const x of [n?.left,n?.right,n?.upper])if(x?.kind==='financial'&&isFinancial(x.series))out.add(x.series)}
 visit(expression);return [...out].sort();
}
export function readFinancialObservation(entry,id,t){
 const spec=financialSymbol(id),r=entry?.latest,age=financialMaxAge(id);
 if(!spec||entry?.id!==id||entry.kind!==spec.kind||entry.tradable!==false||entry.available!==true||!Number.isSafeInteger(entry.capturedAt)||entry.capturedAt>t||t-entry.capturedAt>age||!r)return null;
 const value=spec.kind==='scalar'?r.value:r.close;
 if(!Number.isFinite(value)||value<0||r.status!==undefined&&r.status!=='preliminary')return null;
 const date=spec.nativePeriod==='1M'?/^\d{4}-(0[1-9]|1[0-2])$/:/^\d{4}-\d{2}-\d{2}$/;
 if(!date.test(r.period)||r.period>new Date(entry.capturedAt).toISOString().slice(0,spec.nativePeriod==='1M'?7:10))return null;
 return {series:id,value,period:r.period,availableAt:entry.capturedAt,source:spec.source,unit:spec.unit,status:r.status??null};
}
export function createFinancialReferenceReader({fetcher=fetch,now=Date.now,url='/gateway/financial/catalog',ttl=300000}={}){
 let cached=null,pending=null,attempt=-Infinity;
 async function load(){
  if(cached&&now()-cached.at<ttl)return cached.entries;
  if(!pending&&now()-attempt>=ttl){
   attempt=now();
   pending=(async()=>{
    const res=await fetcher(url,{signal:AbortSignal.timeout(10000)});
    if(!res.ok)throw Error('financial_catalog_unavailable');
    const d=await res.json();
    if(!Array.isArray(d.symbols)||d.symbols.length>64)throw Error('invalid_financial_catalog');
    const entries=new Map();for(const e of d.symbols)if(isFinancial(e?.id)){if(entries.has(e.id))throw Error('duplicate_financial_symbol');entries.set(e.id,e)}
    cached={at:now(),entries};return entries;
   })().finally(()=>pending=null);
  }
  return pending??new Map();
 }
 return async expression=>{
  const ids=financialOperands(expression);if(!ids.length)return {};
  const entries=await load();
  return Object.fromEntries(ids.map(id=>[id,readFinancialObservation(entries.get(id),id,now())]));
 };
}

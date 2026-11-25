import test from "node:test";
import assert from "node:assert/strict";
import {openStore,addRule,processSeries} from "../services/alerts/store.mjs";
import {calculateIndicator,INDICATOR_VERSION} from "../public/indicators.mjs";
test("closed-bar alert evidence equals chart shared RSI at every triggered prefix",()=>{
 const db=openStore(":memory:");
 const interval=60000;
 const rows=Array.from({length:22},(_,i)=>({timestamp:i*interval,closeTime:(i+1)*interval-1,open:100+i,high:100+i,low:100+i,close:100+i,volume:1}));
 addRule(db,{coin:"BTC",period:"1m",indicator:"RSI",params:[14],field:"p0",op:"gte",threshold:70},1);
 const events=processSeries(db,{coin:"BTC",period:"1m",rows,interval,now:rows.at(-1).closeTime+1,engineVersion:INDICATOR_VERSION,calculate:calculateIndicator});
 assert.equal(events.length,8);
 for(const {evidence:e} of events){assert.equal(e.value,calculateIndicator(e.inputRows,"RSI",[14],interval).at(-1).p0);assert.equal(e.engineVersion,INDICATOR_VERSION);}
 db.close();
});

test("every shared indicator and valid output can produce the same closed-bar evidence as the chart",async()=>{
 const {indicatorDefinitions,indicatorFields}=await import("../public/indicators.mjs");
 const interval=60000;
 const rows=Array.from({length:160},(_,i)=>{const c=100+i+Math.sin(i/4)*5;return{timestamp:i*interval,closeTime:(i+1)*interval-1,open:c,high:c+1,low:c-1,close:c,volume:i+1,turnover:c*(i+1)}});
 const db=openStore(":memory:");
 try{
  for(const [indicator,config] of Object.entries(indicatorDefinitions)){
   for(const field of indicatorFields(indicator,config.params)){
    addRule(db,{coin:"BTC",period:"1m",indicator,params:config.params,field,op:"gte",threshold:-1e12},1);
   }
  }
  const events=processSeries(db,{coin:"BTC",period:"1m",rows,interval,now:rows.at(-1).closeTime,engineVersion:INDICATOR_VERSION,calculate:calculateIndicator});
  assert.ok(events.length>0);
  for(const [indicator,config] of Object.entries(indicatorDefinitions)){
   for(const field of indicatorFields(indicator,config.params)){
    assert.ok(events.some(x=>x.evidence.rule.indicator===indicator&&x.evidence.rule.field===field),indicator+" "+field);
   }
  }
  for(const {evidence:e} of events){
   assert.equal(e.value,calculateIndicator(e.inputRows,e.rule.indicator,e.rule.params,interval).at(-1)[e.rule.field]);
   assert.ok(e.closedAt<rows.at(-1).closeTime);
  }
 }finally{db.close()}
});
test("reject impossible output fields and malformed indicator parameters",()=>{
 const db=openStore(":memory:");
 try{
  const base={coin:"BTC",period:"1m",indicator:"BOLL",params:[20,2],field:"upper",op:"gte",threshold:10};
  assert.equal(addRule(db,base).field,"upper");
  assert.throws(()=>addRule(db,{...base,field:"p0"}),/Invalid field/);
  assert.throws(()=>addRule(db,{...base,params:[20]}),/参数无效/);
  assert.throws(()=>addRule(db,{...base,indicator:"VWAP",params:[],field:"upper"}),/Invalid field/);
 }finally{db.close()}
});

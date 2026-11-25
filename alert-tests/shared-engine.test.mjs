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

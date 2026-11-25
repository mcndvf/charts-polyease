import test from "node:test";import assert from "node:assert/strict";import {validateSnapshot,query} from "../public/research/engine.mjs";
const row=(t,s)=>({asset:"BTC",time_ms:t,created_at:new Date(t).toISOString(),weighted_score:s,stability_confidence:0.8,directional_edge_score:50,crowding_score:20,execution_suitability:60});
const bundle={sha256:"a".repeat(64),payload:{schema:"charts.stability.v1",asset:"BTC",retrieved_at:"2026-11-24",rows:[row(1000,45),row(2000,65),row(3000,null)]}};
test("frozen query is reproducible",()=>{const p=validateSnapshot(bundle);const plan={asset:"BTC",field:"weighted_score",operator:">=",value:50};assert.deepEqual(query(p,plan).map(r=>r.time_ms),[2000]);assert.deepEqual(query(p,plan),query(p,plan));});
test("missing values are not zero",()=>assert.deepEqual(query(validateSnapshot(bundle),{asset:"BTC",field:"weighted_score",operator:"<",value:1}),[]));
test("reject wrong asset, arbitrary field and operation",()=>{for(const plan of [{asset:"ETH",field:"weighted_score",operator:">",value:0},{asset:"BTC",field:"alpha",operator:">",value:0},{asset:"BTC",field:"weighted_score",operator:"constructor",value:0}])assert.throws(()=>query(validateSnapshot(bundle),plan));});
test("reject wrong time order",()=>assert.throws(()=>validateSnapshot({...bundle,payload:{...bundle.payload,rows:[row(2000,65),row(1000,45)]}})));


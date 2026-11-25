import test from "node:test";import assert from "node:assert/strict";import {parseCSV,observations,endpoint} from "../public/macro/data.mjs";
const head="KEY,FREQ,CURRENCY,CURRENCY_DENOM,TIME_PERIOD,OBS_VALUE,OBS_STATUS,OBS_CONF,TITLE\n";
const row='EXR.D.USD.EUR.SP00.A,D,USD,EUR,2026-11-24,1.0963,A,F,"USD, EUR"\n';
test("parse quoted ECB metadata",()=>assert.equal(parseCSV(head+row)[0].TITLE,"USD, EUR"));
test("unmodified official rate and metadata",()=>{const a=observations(head+row,"USD");assert.equal(a[0].rawValue,"1.0963");assert.equal(a[0].value,1.0963);assert.equal(a[0].metadata.OBS_CONF,"F")});
test("reject incorrect market identity",()=>assert.throws(()=>observations(head+row,"CAD")));
test("reject duplicates and confidential values",()=>{assert.throws(()=>observations(head+row+row,"USD"));assert.throws(()=>observations(head+row.replace(",A,F,",",A,N,"),"USD"))});
test("constrained query only",()=>{assert.match(endpoint("USD",250),/EXR\/D\.USD\.EUR\.SP00\.A/);assert.throws(()=>endpoint("BAD"));assert.throws(()=>endpoint("USD",1000))});


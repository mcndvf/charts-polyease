import test from "node:test";import assert from "node:assert/strict";import {configuredNotifier} from "../services/alerts/notify.mjs";
test("no transport configured by default",()=>assert.equal(configuredNotifier({}).send,null));
test("webhook uses explicit idempotency key",async()=>{let req;const n=configuredNotifier({CHARTS_ALERT_WEBHOOK_URL:"https://example.invalid/hook"},async(u,r)=>{req=r;return {ok:true}});await n.send({id:"a",evidence:{value:2}});assert.equal(req.headers["Idempotency-Key"],"a");assert.equal(JSON.parse(req.body).id,"a")});
test("reject insecure or ambiguous configuration",()=>{assert.throws(()=>configuredNotifier({CHARTS_ALERT_WEBHOOK_URL:"http://example.invalid"}));assert.throws(()=>configuredNotifier({CHARTS_ALERT_TELEGRAM_TOKEN:"123:test"}))});


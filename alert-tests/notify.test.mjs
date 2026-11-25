import test from "node:test";import assert from "node:assert/strict";import {configuredNotifier} from "../services/alerts/notify.mjs";
test("no transport configured by default",()=>assert.equal(configuredNotifier({}).send,null));
test("webhook uses explicit idempotency key",async()=>{let req;const n=configuredNotifier({CHARTS_ALERT_WEBHOOK_URL:"https://example.invalid/hook"},async(u,r)=>{req=r;return {ok:true}});await n.send({id:"a",evidence:{value:2}});assert.equal(req.headers["Idempotency-Key"],"a");assert.equal(JSON.parse(req.body).id,"a")});
test("reject insecure or ambiguous configuration",()=>{assert.throws(()=>configuredNotifier({CHARTS_ALERT_WEBHOOK_URL:"http://example.invalid"}));assert.throws(()=>configuredNotifier({CHARTS_ALERT_TELEGRAM_TOKEN:"123:test"}))});

const event={id:'fixture:1',evidence:{sourceIdentity:'HYPERLIQUID:PERP:BTC:USD:TRADE',rule:{period:'1m',indicator:'close',op:'gte',threshold:1},value:2,closedAt:60000,late:false}};
test('webhook protocol, idempotency, no redirect and rejection behavior',async()=>{
 let requests=0;const n=configuredNotifier({CHARTS_ALERT_WEBHOOK_URL:'https://example.invalid/alert'},async(url,o)=>{requests++;assert.equal(url.protocol,'https:');assert.equal(o.redirect,'error');assert.equal(o.headers['Idempotency-Key'],event.id);assert.deepEqual(JSON.parse(o.body),event);return new Response('',{status:requests===1?503:200})});
 await assert.rejects(n.send(event),/503/);await n.send(event);assert.equal(requests,2);
 assert.throws(()=>configuredNotifier({CHARTS_ALERT_WEBHOOK_URL:'http://example.invalid'}),/HTTPS/);
});
test('Telegram acknowledgement required; no real credentials in fixture',async()=>{
 let n=0;const notify=configuredNotifier({CHARTS_ALERT_TELEGRAM_TOKEN:'123:fixture',CHARTS_ALERT_TELEGRAM_CHAT_ID:'fixture'},async(url,o)=>{n++;assert.equal(JSON.parse(o.body).chat_id,'fixture');assert.match(JSON.parse(o.body).text,/fixture:1/);return Response.json({ok:n>1})});
 await assert.rejects(notify.send(event),/rejected/);await notify.send(event);
});

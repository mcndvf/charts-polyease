import {open,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {normalizeTrades,normalizeBook,normalizeContext} from '../../public/pro/market.mjs';
import {createHash} from 'node:crypto';
const [coin,secondsRaw,out,permission]=process.argv.slice(2);
const seconds=Number(secondsRaw);
if(!/^[A-Z0-9][A-Z0-9:_-]{0,39}$/.test(coin??'')||!Number.isInteger(seconds)||seconds<1||seconds>3600||!out||permission!=='--permitted-local-use')throw Error('Usage: node services/archive/record.mjs BTC 30 /path/out.json --permitted-local-use');
const path=resolve(out);
const file=await open(path,'wx',0o600); // never overwrite frozen data
const source='HYPERLIQUID:PERP:'+coin+':USD:TRADE';
const maxBytes=32*1024*1024,maxEvents=25000;
const start=Date.now(),records=[],seen=new Set();
let bytes=0,reason='duration',finished=false,lastMessage=start,connectedAt=null,stopTimer,heartbeat;
const socket=new WebSocket('wss://api.hyperliquid.xyz/ws');
function stop(why){if(finished)return;finished=true;reason=why;clearTimeout(stopTimer);clearInterval(heartbeat);try{socket.close()}catch{}}
function add(event){const length=Buffer.byteLength(JSON.stringify(event));if(records.length>=maxEvents||bytes+length>maxBytes){stop('storage_limit');return false}records.push(event);bytes+=length;return true}
socket.addEventListener('open',()=>{connectedAt=Date.now();lastMessage=connectedAt;for(const type of ['trades','l2Book','activeAssetCtx'])socket.send(JSON.stringify({method:'subscribe',subscription:{type,coin}}))});
socket.addEventListener('message',e=>{
 if(finished)return;let m;try{m=JSON.parse(e.data)}catch{return}
 const received=Date.now();lastMessage=received;
 if(m.channel==='error'){stop('feed_error');return}
 if(m.channel==='trades'){for(const t of normalizeTrades(m.data,coin)){if(t.time>received+60000)continue;const key=t.time+':'+t.tid;if(seen.has(key))continue;seen.add(key);if(!add({kind:'trade',received,data:t}))return}}
 if(m.channel==='l2Book'){const data=normalizeBook(m.data,coin);if(data&&data.time<=received+60000)add({kind:'book',received,data})}
 if(m.channel==='activeAssetCtx'){const data=normalizeContext(m.data,coin);if(data)add({kind:'context',received,data})}
});
socket.addEventListener('error',()=>stop('socket_error'));
const done=new Promise(r=>socket.addEventListener('close',()=>{if(!finished)stop('socket_closed');r()}));
stopTimer=setTimeout(()=>stop('duration'),seconds*1000);
heartbeat=setInterval(()=>{if(Date.now()-lastMessage>45000)stop('silent_feed');else if(socket.readyState===WebSocket.OPEN)socket.send(JSON.stringify({method:'ping'}))},15000);
let deadline;
await Promise.race([done,new Promise(r=>{deadline=setTimeout(r,(seconds+5)*1000)})]);
clearTimeout(deadline);
if(!finished)stop('timeout');
const payload={schema:'charts.observed_market_archive.v1',source,coin,start_ms:start,connected_ms:connectedAt,end_ms:Date.now(),end_reason:reason,completeness:'observed_only_no_exchange_sequence_guarantee',records};
const raw=JSON.stringify(payload),bundle=JSON.stringify({payload_json:raw,sha256:createHash('sha256').update(raw).digest('hex')});
await file.writeFile(bundle);await file.close();
console.log(JSON.stringify({path,records:records.length,trade:records.filter(r=>r.kind==='trade').length,book:records.filter(r=>r.kind==='book').length,context:records.filter(r=>r.kind==='context').length,reason,bytes:Buffer.byteLength(bundle)}));
if(!records.length)process.exitCode=1;


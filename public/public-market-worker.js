// Same-origin browser-only multiplexing. No account data or signed actions.
const endpoints=new Set(['wss://api.hyperliquid.xyz/ws','wss://api-ui.hyperliquid.xyz/ws']);
const feeds=new Map(),allowed=new Set(['allMids','candle','trades','l2Book','activeAssetCtx','allDexsAssetCtxs']);
const key=s=>JSON.stringify([s.type,s.type==='allMids'?(s.dex??''):s.type==='allDexsAssetCtxs'?'':s.coin,s.interval??'']);
function normalize(s){
 if(!s||!allowed.has(s.type))return null;
 if(s.type==='allDexsAssetCtxs')return {type:s.type};
 if(s.type==='allMids'){if(s.dex!==undefined&&(typeof s.dex!=='string'||!/^([A-Za-z0-9_-]{1,32})?$/.test(s.dex)))return null;return s.dex?{type:s.type,dex:s.dex}:{type:s.type}}
 if(typeof s.coin!=='string'||!s.coin||s.coin.length>100)return null;
 if(s.type==='candle'){if(typeof s.interval!=='string'||!/^\d+[mhdwM]$/.test(s.interval))return null;return {type:s.type,coin:s.coin,interval:s.interval}}
 return {type:s.type,coin:s.coin}
}
function emit(p,event,data={}){try{p.postMessage({event,...data})}catch{}}
function wire(f,method,subscription){if(f.socket?.readyState===1)f.socket.send(JSON.stringify({method,...(subscription?{subscription}:{})}))}
function drop(f,p,notify=true){
 const client=f.ports.get(p);if(!client)return;f.ports.delete(p);
 for(const k of client.keys){const topic=f.topics.get(k);if(!topic)continue;topic.ports.delete(p);if(!topic.ports.size){wire(f,'unsubscribe',topic.sub);f.topics.delete(k)}}
 if(notify)emit(p,'close');if(!f.ports.size){feeds.delete(f.url);f.socket?.close()}
}
function open(f){
 let ws;try{ws=new WebSocket(f.url)}catch{for(const p of f.ports.keys())emit(p,'error');return}
 f.socket=ws;ws.onopen=()=>{for(const p of f.ports.keys())emit(p,'open')};
 ws.onmessage=e=>{
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(m.channel==='pong'){for(const p of f.ports.keys())emit(p,'message',{data:e.data});return}
  if(m.channel==='error'){
   const sub=normalize(m.data?.subscription);const targets=sub?f.topics.get(key(sub))?.ports:f.ports.keys();
   for(const p of targets??[])emit(p,'message',{data:e.data});return
  }
  if(m.channel==='subscriptionResponse'){
   const sub=normalize(m.data?.subscription),topic=sub&&f.topics.get(key(sub));
   if(topic&&m.data?.method==='subscribe'){topic.ack=e.data;for(const p of topic.ports)emit(p,'message',{data:e.data})}return
  }
  const targets=new Set();
  if(m.channel==='allMids'){const t=f.topics.get(key({type:'allMids',dex:m.data?.dex??''}));for(const p of t?.ports??[])targets.add(p)}
  else if(m.channel==='allDexsAssetCtxs'){const t=f.topics.get(key({type:m.channel}));for(const p of t?.ports??[])targets.add(p)}
  else if(m.channel==='candle'){for(const d of Array.isArray(m.data)?m.data:[m.data])if(d?.s&&d?.i){const t=f.topics.get(key({type:'candle',coin:d.s,interval:d.i}));for(const p of t?.ports??[])targets.add(p)}}
  else if(allowed.has(m.channel)){for(const d of Array.isArray(m.data)?m.data:[m.data])if(d?.coin){const t=f.topics.get(key({type:m.channel,coin:d.coin}));for(const p of t?.ports??[])targets.add(p)}}
  // Messages are the native upstream payload, not a synthetic or stale snapshot.
  for(const p of targets)emit(p,'message',{data:e.data})
 };
 ws.onerror=()=>{if(ws.readyState<2)ws.close()};
 ws.onclose=()=>{if(feeds.get(f.url)!==f)return;feeds.delete(f.url);for(const p of f.ports.keys())emit(p,'close');f.ports.clear();f.topics.clear()}
}
globalThis.onconnect=e=>{
 const p=e.ports[0];let f=null;
 p.onmessage=ev=>{
  const m=ev.data;
  if(m?.op==='connect'&&!f&&endpoints.has(m.url)){
   f=feeds.get(m.url);if(!f){f={url:m.url,ports:new Map(),topics:new Map(),socket:null,lastPing:0};feeds.set(m.url,f)}
   f.ports.set(p,{keys:new Set(),last:Date.now()});
   if(!f.socket)open(f);else if(f.socket.readyState===1)emit(p,'open');return
  }
  const client=f?.ports.get(p);if(!client)return;client.last=Date.now();
  if(m?.op==='close'){drop(f,p);f=null;return}
  if(m?.op!=='send')return;
  let body;try{body=JSON.parse(m.data)}catch{return}
  if(body.method==='ping'){const t=Date.now();if(t-f.lastPing>=20000){f.lastPing=t;wire(f,'ping')}return}
  const sub=normalize(body.subscription);if(!sub||!['subscribe','unsubscribe'].includes(body.method))return;
  const k=key(sub);let topic=f.topics.get(k);
  if(body.method==='subscribe'){
   if(client.keys.has(k))return;
   if(!topic){
    if([...feeds.values()].reduce((n,x)=>n+x.topics.size,0)>=900){emit(p,'message',{data:JSON.stringify({channel:'error',data:{subscription:sub,message:'browser_subscription_capacity'}})});return}
    topic={sub,ports:new Set(),ack:null};f.topics.set(k,topic);wire(f,'subscribe',sub)
   }
   client.keys.add(k);topic.ports.add(p);
   if(topic.ack)emit(p,'message',{data:topic.ack});
  }else if(topic&&client.keys.delete(k)){topic.ports.delete(p);if(!topic.ports.size){wire(f,'unsubscribe',topic.sub);f.topics.delete(k)}}
 };
 p.onmessageerror=()=>{if(f)drop(f,p,false)};p.start()
};
// Remove abandoned tabs without relying on unload events (including mobile suspension).
setInterval(()=>{const now=Date.now();for(const f of feeds.values())for(const [p,c] of f.ports)if(now-c.last>180000)drop(f,p)},30000);

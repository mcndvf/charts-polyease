import {marketTransport,WS_ENDPOINTS} from '../market-transport.mjs';
import {openPublicMarketSocket} from '../public-market-ws.mjs';
import {requiredPeriods} from './market-data.mjs';
export function scanSubscriptions(entries,rule){
 const map=new Map();
 for(const {market} of entries)for(const interval of requiredPeriods(rule.expression))map.set(market.coin+'|'+interval,{type:'candle',coin:market.coin,interval});
 for(const interval of requiredPeriods(rule.expression,'BTC'))map.set('BTC|'+interval,{type:'candle',coin:'BTC',interval});
 if(map.size>400)throw Error('Live preview supports at most 400 distinct candle subscriptions');
 return map;
}
// Direct or explicitly authorized shared transport. Preserve upstream observation time.
export function startLiveScan(session,entries,rule,{WebSocketImpl=globalThis.WebSocket,onState=()=>{}}={}){
 const subscriptions=scanSubscriptions(entries,rule);
 if(!subscriptions.size)return {close(){},size:0};
 if(!WebSocketImpl)throw Error('WebSocket unavailable');
 let socket,closed=false,retries=0,reconnect,heartbeat,subTimer,connectTimer,lastMessage=0;
 const clear=()=>{clearTimeout(subTimer);clearTimeout(reconnect);clearInterval(heartbeat);clearTimeout(connectTimer)};
 function connect(){
  if(closed)return;
  if(typeof window==='undefined'||WebSocketImpl!==globalThis.WebSocket)return open(WS_ENDPOINTS[retries%WS_ENDPOINTS.length]);
  void marketTransport().then(t=>{if(!closed)open(WS_ENDPOINTS.includes(t.ws)?WS_ENDPOINTS[retries%WS_ENDPOINTS.length]:t.ws)})
 }
 function open(url){
  if(closed)return;
  const ws=WebSocketImpl===globalThis.WebSocket?openPublicMarketSocket(url):new WebSocketImpl(url),acks=new Set();socket=ws;onState('connecting');connectTimer=setTimeout(()=>{if(socket===ws&&ws.readyState!==1)ws.close()},6000);
  ws.addEventListener('open',()=>{
   if(closed||socket!==ws)return;
   clearTimeout(connectTimer);lastMessage=Date.now();
   const items=[...subscriptions.values()];let i=0;
   function batch(){if(closed||socket!==ws||ws.readyState!==1)return;for(let n=0;n<10&&i<items.length;n++,i++)ws.send(JSON.stringify({method:'subscribe',subscription:items[i]}));
    if(i<items.length)subTimer=setTimeout(batch,100);else if(acks.size!==subscriptions.size)onState('subscriptions-requested '+acks.size+'/'+subscriptions.size)
   }
   batch();heartbeat=setInterval(()=>{if(ws.readyState===1){if(Date.now()-lastMessage>65000)ws.close();else ws.send('{"method":"ping"}')}},30000)
  });
  ws.addEventListener('message',event=>{
   if(closed||socket!==ws)return;
   lastMessage=Date.now();
   try{const data=JSON.parse(event.data);
    if(data.channel==='subscriptionResponse'){const sub=data.data?.subscription,key=sub?.coin+'|'+sub?.interval;if(sub?.type==='candle'&&subscriptions.has(key)){acks.add(key);onState(acks.size===subscriptions.size?'subscribed '+acks.size+'/'+subscriptions.size:'acknowledged '+acks.size+'/'+subscriptions.size)}return}
    if(data.channel!=='candle')return;
    for(const raw of Array.isArray(data.data)?data.data:[data.data])if(subscriptions.has(raw?.s+'|'+raw?.i)){const received=Date.now();session.observeCandle(raw,received,Number.isSafeInteger(data.sourceObservedAt)?data.sourceObservedAt:received)}
   }catch{}
  });
  ws.addEventListener('close',()=>{
   if(socket!==ws)return;clear();session.invalidateStream(subscriptions.keys());if(closed)return;
   onState('disconnected-http-fallback');if(retries++<3)reconnect=setTimeout(connect,Math.min(30000,2000*2**(retries-1)))
  });
  ws.addEventListener('error',()=>{if(!closed&&socket===ws)onState('stream-error-http-fallback')});
 }
 connect();return {size:subscriptions.size,close(){if(closed)return;closed=true;clear();session.invalidateStream(subscriptions.keys());socket?.close();onState('stopped')}};
}

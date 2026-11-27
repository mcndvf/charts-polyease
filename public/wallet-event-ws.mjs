import {DIRECT_WS} from './market-transport.mjs'
// Browser-tab-local only; account data never enters the public SharedWorker.
const valid=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x)
const types=['allDexsClearinghouseState','spotState','openOrders','userFills']
const sub=(type,user)=>({type,user,...(type==='openOrders'?{dex:'ALL_DEXS'}:{})})
export function createWalletEventSocket({WebSocketImpl=globalThis.WebSocket,url=DIRECT_WS,onEvent=()=>{},onDisconnect=()=>{},channels=types}={}){
 let socket=null,addresses=[],closed=false,retry=null,heartbeat=null,connectTimer=null,attempts=0,lastMessage=0
 const seen=new Map(),wanted=new Set(channels.filter(c=>types.includes(c)))
 const stop=()=>{clearTimeout(retry);clearTimeout(connectTimer);clearInterval(heartbeat);const ws=socket;socket=null;seen.clear();ws?.close()}
 function send(ws,method,type,user){if(ws?.readyState===1)ws.send(JSON.stringify({method,subscription:sub(type,user)}))}
 function connect(){if(closed||!addresses.length||!WebSocketImpl||socket)return;let ws
  try{ws=new WebSocketImpl(url)}catch{return schedule()}
  socket=ws;connectTimer=setTimeout(()=>{if(socket===ws&&ws.readyState!==1)ws.close()},6000)
  ws.onopen=()=>{if(socket!==ws)return;clearTimeout(connectTimer);lastMessage=Date.now();for(const user of addresses)for(const type of wanted)send(ws,'subscribe',type,user);heartbeat=setInterval(()=>{if(socket!==ws||ws.readyState!==1)return;if(Date.now()-lastMessage>65000)ws.close();else ws.send('{"method":"ping"}')},25000)}
  ws.onmessage=e=>{if(socket!==ws)return;lastMessage=Date.now();let m;try{m=JSON.parse(e.data)}catch{return}
   if(!wanted.has(m?.channel))return;const d=m.data,user=typeof d?.user==='string'?d.user.toLowerCase():null
   if(!addresses.includes(user)||m.channel==='openOrders'&&d.dex!=='ALL_DEXS')return;
   if(m.channel==='allDexsClearinghouseState'&&!Array.isArray(d.clearinghouseStates)||m.channel==='spotState'&&!Array.isArray(d.spotState?.balances)||m.channel==='userFills'&&!Array.isArray(d.fills)||m.channel==='openOrders'&&!Array.isArray(d.orders))return
   attempts=0;seen.set(user+'|'+m.channel,lastMessage);onEvent(user,m.channel,d)
  }
  ws.onerror=()=>{if(socket===ws&&ws.readyState<2)ws.close()};ws.onclose=()=>{if(socket!==ws)return;clearTimeout(connectTimer);clearInterval(heartbeat);socket=null;seen.clear();onDisconnect();schedule()}
 }
 function schedule(){if(closed||!addresses.length)return;clearTimeout(retry);retry=setTimeout(connect,Math.min(30000,1000*2**Math.min(attempts++,5))+Math.random()*200)}
 return {setAddresses(next){const limited=[...new Set(next.filter(valid))].slice(0,10);if(JSON.stringify(limited)===JSON.stringify(addresses))return;
  const prior=addresses;addresses=limited;
  if(!addresses.length){stop();return}
  if(socket?.readyState===1){for(const user of prior)if(!addresses.includes(user))for(const type of wanted){seen.delete(user+'|'+type);send(socket,'unsubscribe',type,user)};for(const user of addresses)if(!prior.includes(user))for(const type of wanted)send(socket,'subscribe',type,user)}
  else if(!socket){clearTimeout(retry);connect()}
 },healthy(user,type,maxAge=65000){const t=Date.now();return socket?.readyState===1&&t-lastMessage<=65000&&seen.has(user+'|'+type)&&(maxAge===Infinity||t-seen.get(user+'|'+type)<=maxAge)},
 close(){closed=true;addresses=[];stop()},get addresses(){return [...addresses]}}
}
// One account stream per page shared by the position and fill consumers.
let manager;const clients=new Set()
export function browserWalletEvents({onEvent,onDisconnect=()=>{},channels=types}){
 const client={addresses:[],onEvent,onDisconnect,channels:new Set(channels)};clients.add(client)
 manager??=createWalletEventSocket({onEvent:(user,type,d)=>{for(const c of clients)if(c.addresses.includes(user)&&c.channels.has(type))try{c.onEvent(user,type,d)}catch{}},onDisconnect:()=>{for(const c of clients)if(c.addresses.length)try{c.onDisconnect()}catch{}}})
 const sync=()=>manager.setAddresses([...new Set([...clients].flatMap(c=>c.addresses))].slice(0,10))
 return {setAddresses(next){client.addresses=next.filter(valid);sync()},healthy:(user,type,maxAge)=>client.addresses.includes(user)&&manager.healthy(user,type,maxAge)}
}

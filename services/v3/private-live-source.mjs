import {WS_ENDPOINTS} from '../../public/market-transport.mjs';
// Private observed forming candles. This file is not a public feed; the
// snapshot is invalidated on disconnect. Receipt time is NOT exchange time.
import {normalizeCandle,validBar} from '../../public/market.mjs'
import {periods} from '../../public/v3/rules.mjs'
import {minuteAssets} from './minute-history.mjs'
import {writeFile,rename,unlink,readFile,stat} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import WebSocket from 'ws'
const keys=minuteAssets.flatMap(coin=>Object.keys(periods).map(period=>({coin,period})))
export function createPrivateLiveState({now=Date.now}={}){
 const rows=new Map()
 let connected=false
 return {
  connect(){rows.clear();connected=true},
  disconnect(){connected=false;rows.clear()},
  observe(raw){
   if(!connected||!minuteAssets.includes(raw?.s)||!Object.hasOwn(periods,raw?.i))return false
   const {s:coin,i:period}=raw,t=now(),interval=periods[period]
   const row=normalizeCandle(raw,{coin,period})
   if(!row||row.timestamp!==Math.floor(t/interval)*interval)return false
   const key=coin+'|'+period,prior=rows.get(key)
   // A cumulative forming bar must not regress within its interval.
   if(prior?.timestamp===row.timestamp&&(row.volume<prior.volume||row.high<prior.high||row.low>prior.low||row.open!==prior.open))return false
   rows.set(key,{...row,coin,period,confirmed:false,availableAt:t,source:'Hyperliquid private WS forming (receipt time; exchange event time unavailable)'})
   return true
  },
  snapshot(){const at=now();return {schema:'charts.private-forming.v1',connected,at,rows:connected?[...rows.values()].filter(r=>at-r.availableAt<=5000&&r.timestamp===Math.floor(at/periods[r.period])*periods[r.period]):[]}}
 }
}
export async function readPrivateLive(file,at=Date.now()){
 if((await stat(file)).size>65536)throw Error('Private forming snapshot exceeds limit')
 const data=JSON.parse(await readFile(file,'utf8'))
 if(data?.schema!=='charts.private-forming.v1'||data.connected!==true||!Number.isSafeInteger(data.at)||data.at>at||at-data.at>5000||!Array.isArray(data.rows)||data.rows.length>keys.length)throw Error('Private forming feed disconnected or stale')
 const result=new Map(),seen=new Set()
 for(const r of data.rows){
  const interval=periods[r.period],key=r.coin+'|'+r.period
  if(!minuteAssets.includes(r.coin)||!interval||!validBar(r)||r.closeTime!==r.timestamp+interval-1||r.timestamp%interval||r.confirmed!==false||!Number.isSafeInteger(r.availableAt)||r.availableAt<r.timestamp||r.availableAt>data.at||seen.has(key))throw Error('Invalid private forming snapshot')
  seen.add(key)
  if(at-r.availableAt<=5000&&r.timestamp===Math.floor(at/interval)*interval)result.set(key,r)
 }
 return result
}
export function startPrivateLiveWriter({file,now=Date.now,Socket=WebSocket,endpoint='wss://api.hyperliquid.xyz/ws',onStatus=()=>{}}){
 const state=createPrivateLiveState({now})
 let ws=null,closed=false,reconnect=null,writing=false,backoff=1000,heartbeat=0,index=0,connectTimer=null
 async function flush(){
  if(writing)return
  writing=true
  const temp=file+'.'+randomUUID()+'.tmp'
  try{await writeFile(temp,JSON.stringify(state.snapshot()),{mode:0o600,flag:'wx'});await rename(temp,file)}
  catch(e){onStatus({error:e.message})}finally{await unlink(temp).catch(()=>{});writing=false}
 }
 function connect(){
  if(closed)return
  const socket=ws=new Socket(endpoint===WS_ENDPOINTS[0]?WS_ENDPOINTS[index]:endpoint)
  connectTimer=setTimeout(()=>{if(ws===socket&&socket.readyState!==Socket.OPEN)socket.terminate()},6000)
  socket.on('open',()=>{
   if(closed||ws!==socket)return
   clearTimeout(connectTimer);backoff=1000;heartbeat=now();state.connect();onStatus({connected:true})
   for(const {coin,period} of keys)socket.send(JSON.stringify({method:'subscribe',subscription:{type:'candle',coin,interval:period}}))
   void flush()
  })
  socket.on('message',data=>{
   if(closed||ws!==socket)return
   heartbeat=now()
   try{if(data.length>262144)return;const m=JSON.parse(data.toString());if(m.channel==='candle')for(const row of Array.isArray(m.data)?m.data:[m.data])state.observe(row)}catch{}
  })
  socket.on('error',()=>{if(ws===socket)socket.terminate()})
  socket.on('close',()=>{
   if(ws!==socket)return
   clearTimeout(connectTimer);index=(index+1)%WS_ENDPOINTS.length;state.disconnect();onStatus({connected:false});void flush()
   if(!closed){reconnect=setTimeout(connect,backoff);backoff=Math.min(30000,backoff*2)}
  })
 }
 const timer=setInterval(()=>{
  if(ws?.readyState===Socket.OPEN){
   if(now()-heartbeat>45000){ws.terminate()}
   else if(now()-heartbeat>20000)ws.send(JSON.stringify({method:'ping'}))
  }
  void flush()
 },1000)
 connect()
 return {close(){closed=true;clearInterval(timer);clearTimeout(reconnect);clearTimeout(connectTimer);state.disconnect();ws?.terminate();void flush()}}
}

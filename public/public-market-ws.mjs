// Public market WebSocket-compatible adapter. Native WS is the compatibility path.
import {WS_ENDPOINTS} from './market-transport.mjs'
export function openPublicMarketSocket(url,{SharedWorkerImpl=globalThis.SharedWorker,WebSocketImpl=globalThis.WebSocket}={}){
 if(!SharedWorkerImpl||!WS_ENDPOINTS.includes(url))return new WebSocketImpl(url);
 let worker;try{worker=new SharedWorkerImpl('/public-market-worker.js?v=3',{name:'charts-public-market-v3'})}catch{return new WebSocketImpl(url)}
 const port=worker.port,listeners=new Map();let state=0,native=null,failed=false,closeTimer;
 const socket={CONNECTING:0,OPEN:1,CLOSING:2,CLOSED:3,get readyState(){return native?.readyState??state},onopen:null,onmessage:null,onclose:null,onerror:null,
  addEventListener(type,fn){const list=listeners.get(type)??new Set();list.add(fn);listeners.set(type,list)},
  removeEventListener(type,fn){listeners.get(type)?.delete(fn)},
  send(data){if(native)return native.send(data);if(state!==1)throw Error('WebSocket is not open');port.postMessage({op:'send',data})},
  close(){if(native)return native.close();if(state>=2)return;state=2;clearTimeout(startup);try{port.postMessage({op:'close'})}catch{}closeTimer=setTimeout(finish,500)}};
 function dispatch(type,event={}){event.target=socket;socket['on'+type]?.(event);for(const fn of listeners.get(type)??[])fn(event)}
 function finish(){if(state===3)return;clearTimeout(startup);clearTimeout(closeTimer);state=3;port.close?.();dispatch('close')}
 function fallback(){if(failed||state!==0)return;failed=true;clearTimeout(startup);try{port.postMessage({op:'close'});port.close?.()}catch{};try{native=new WebSocketImpl(url);for(const type of ['open','message','close','error'])native.addEventListener(type,e=>dispatch(type,type==='message'?{data:e.data}:{}))}catch{state=3;dispatch('error');dispatch('close')}}
 const startup=setTimeout(fallback,2500);
 port.onmessage=e=>{if(failed)return;const {event,data}=e.data??{};if(event==='open'&&state===0){clearTimeout(startup);state=1;dispatch('open')}else if(event==='message'&&state===1)dispatch('message',{data});else if(event==='close'){if(state===0)fallback();else finish()}else if(event==='error'){if(state===0)fallback();else{dispatch('error');socket.close()}}};
 port.onmessageerror=()=>{if(state===0)fallback();else socket.close()};worker.onerror=()=>{if(state===0)fallback();else socket.close()};port.start();port.postMessage({op:'connect',url});return socket;
}

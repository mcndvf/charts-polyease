import {createServer} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
export async function startNotificationBridge(store,{secret,port=8798}={}){
 if(typeof secret!=='string'||!(/^[a-zA-Z0-9_-]{43,128}$/).test(secret))throw Error('Invalid notification bridge secret');
 const want=Buffer.from('Bearer '+secret);
 const server=createServer(async(req,res)=>{
  const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(body))};
  const got=Buffer.from(req.headers.authorization??'');
  if(req.socket.remoteAddress!=='127.0.0.1'||req.headers.host!=='127.0.0.1:'+server.address().port||got.length!==want.length||!timingSafeEqual(got,want))return send(403,{error:'forbidden'});
  try{
   if(req.method==='GET'&&req.url==='/pending')return send(200,{events:store.pendingExternal()});
   if(req.method==='POST'&&(req.url==='/ack'||req.url.startsWith('/telegram/'))){
    if(req.headers['content-type']!=='application/json')return send(415,{error:'json_required'});
    let raw='';for await(const c of req){raw+=c;if(Buffer.byteLength(raw)>2048)return send(413,{error:'too_large'})}
    const x=JSON.parse(raw);
    const tg=store.telegram;
    if(req.url==='/telegram/heartbeat'){tg.heartbeat(x.bot);return send(200,{reuse:tg.reuseRequests()})}
    if(req.url==='/telegram/claim')return send(200,{jobs:tg.claim()})
    if(req.url==='/telegram/ack')return send(200,{updated:tg.ack(x.id,x.status)})
    if(req.url==='/telegram/link')return send(200,tg.completeWithLocale(x.token,x.chat,x.username))
    if(req.url==='/telegram/block')return send(200,{updated:tg.block(x.chat)})
    if(req.url==='/telegram/reuse')return send(200,{updated:tg.reuseResult(x.id,x.chat)})
    if(req.url==='/ack')return send(200,{updated:store.ackExternal(x.id,x.status,x.receipt??null)});
    return send(404,{error:'not_found'});
   }
   return send(404,{error:'not_found'});
  }catch{return send(400,{error:'invalid_request'})}
 });
 server.requestTimeout=10000;server.headersTimeout=5000;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve)});
 return server;
}

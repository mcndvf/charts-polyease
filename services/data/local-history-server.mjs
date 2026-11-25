import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {createLocalHistory} from './local-history.mjs';
export function startLocalHistoryServer({store,port=8796}){
 if(!store)throw Error('Local history store required');
 const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  const send=(code,body)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(body))};
  try{
   const host='127.0.0.1:'+server.address().port;
   if(req.headers.host!==host||req.headers.origin&&req.headers.origin!=='http://'+host)return send(403,{error:'Local same-origin only'});
   if(req.method!=='GET')return send(405,{error:'Read only'});
   const u=new URL(req.url,'http://'+host);
   if(u.pathname==='/history/list')return send(200,store.list());
   if(!['/history/asof','/history/aggregate'].includes(u.pathname))return send(404,{error:'Not found'});
   const series=u.searchParams.get('series'),time=u.searchParams.get('asof');
   if(!series||series.length>1500||!/^\d{1,16}$/.test(time??'')||!Number.isSafeInteger(Number(time))||Number(time)>Date.now())return send(400,{error:'Invalid exact series or cutoff'});
   if(u.pathname==='/history/asof'){const r=store.asOf(series,Number(time));return r?send(200,r):send(404,{error:'No available version'})}
   if(!store.asOf(series,Number(time)))return send(404,{error:'No available version'});
   return send(200,await store.aggregate(series,Number(time),u.searchParams.get('period')));
  }catch(e){send(400,{error:e.message})}
 });
 return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',()=>resolve({server,origin:'http://127.0.0.1:'+server.address().port}))});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 process.umask(0o077);
 const database=process.argv[2];if(!database)throw Error('Usage: node services/data/local-history-server.mjs /private/history.sqlite');
 const store=createLocalHistory({database}),{server,origin}=await startLocalHistoryServer({store,port:Number(process.env.CHARTS_LOCAL_HISTORY_PORT||8796)});
 server.once('close',()=>store.close());console.log(origin+' local read-only history');
}

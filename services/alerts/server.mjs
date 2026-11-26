import {infoFetch} from '../../public/market-transport.mjs';
import {configuredNotifier} from "./notify.mjs";
import {createServer} from "node:http";
import {readFile,stat} from "node:fs/promises";
import {resolve,extname,sep} from "node:path";
import {openStore,addRule,listRules,processSeries,getEvents,deliverPending,stopRule,getEvent} from "./store.mjs";
import {intervals,normalizeHistory} from "../../public/market.mjs";
import {calculateIndicator,INDICATOR_VERSION,indicatorParams} from "../../public/indicators.mjs";
const port=Number(process.env.CHARTS_ALERTS_PORT||8798),origin="http://127.0.0.1:"+port;
const db=openStore(process.env.CHARTS_ALERTS_DB||"charts-alerts.sqlite");
const notifier=configuredNotifier();
const enabled=process.env.CHARTS_ALERTS_HL_ENABLED==="1",endpoint="https://api.hyperliquid.xyz/info";
const publicDir=resolve("public");let busy=false,lastError=null,lastPoll=null;
async function poll(){if(!enabled||busy)return;busy=true;try{
 const series=new Map();for(const {config:c} of listRules(db))series.set(c.coin+"|"+c.period,c);
 const now=Date.now();for(const c of series.values()){
  const interval=intervals[c.period];const response=await infoFetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"candleSnapshot",req:{coin:c.coin,interval:c.period,startTime:now-500*interval,endTime:now}}),signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error("Hyperliquid HTTP "+response.status);const normalized=normalizeHistory(await response.json(),c);
  if(!normalized.rows.length||normalized.rejected)throw Error("Incomplete or malformed series");
  processSeries(db,{...c,rows:normalized.rows,interval,now,engineVersion:INDICATOR_VERSION,calculate:calculateIndicator});
  await new Promise(r=>setTimeout(r,250))
 }
 await deliverPending(db,notifier.send);lastPoll=now;lastError=null;
 }catch(e){lastError=e.message}finally{busy=false}}
const types={".html":"text/html; charset=utf-8",".js":"application/javascript",".mjs":"application/javascript",".css":"text/css",".json":"application/json"};
const server=createServer(async(req,res)=>{res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Cache-Control","no-store");const send=(status,obj)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(obj))};try{
 if(req.headers.host!=="127.0.0.1:"+port&&req.headers.host!=="localhost:"+port)return send(403,{error:"Local only"});
 const u=new URL(req.url,origin);
 if(u.pathname==="/api/alerts/status"&&req.method==="GET")return send(200,{mode:"self_hosted",enabled,engine:INDICATOR_VERSION,lastPoll,lastError,delivery:notifier.name});
 if(u.pathname==="/api/alerts/rules"&&req.method==="GET")return send(200,listRules(db));
 if(u.pathname==="/api/alerts/events"&&req.method==="GET")return send(200,getEvents(db));
 if(u.pathname==="/api/alerts/event"&&req.method==="GET"){
  const event=getEvent(db,u.searchParams.get("id"));return event?send(200,event):send(404,{error:"Event not found"});
 }
 if(u.pathname==="/api/alerts/stop"&&req.method==="POST"){
  if(req.headers.origin!==origin||req.headers["content-type"]!=="application/json")return send(403,{error:"Origin or content type rejected"});
  let data="";for await(const chunk of req){data+=chunk;if(data.length>2048)return send(413,{error:"Too large"})}
  const c=JSON.parse(data);if(!c||Object.keys(c).length!==1)return send(400,{error:"Invalid stop request"});
  return send(200,{stopped:stopRule(db,c.id)});
 }
 if(u.pathname==="/api/alerts/rules"&&req.method==="POST"){
  if(req.headers.origin!==origin||req.headers["content-type"]!=="application/json")return send(403,{error:"Origin or content type rejected"});
  if(!enabled)return send(409,{error:"External source not enabled"});
  if(listRules(db).length>=100)return send(429,{error:"Local capacity: 100 rules"});
  let data="";for await(const chunk of req){data+=chunk;if(data.length>8192)return send(413,{error:"Too large"})}
  const c=JSON.parse(data);if(c.indicator!=="close")indicatorParams(c.indicator,c.params);
  const series=new Set(listRules(db).map(r=>r.config.coin+"|"+r.config.period));series.add(c.coin+"|"+c.period);
  if(series.size>10)return send(429,{error:"Local API budget: 10 series"});
  return send(201,addRule(db,c));
 }
 if(u.pathname.startsWith("/api/")||req.method!=="GET")return send(404,{error:"Not found"});
 let file=resolve(publicDir,"."+decodeURIComponent(u.pathname));if(file!==publicDir&&!file.startsWith(publicDir+sep))return send(403,{error:"Invalid path"});
 if((await stat(file)).isDirectory())file=resolve(file,"index.html");
 if(!types[extname(file)])return send(404,{error:"Not found"});
 res.writeHead(200,{"Content-Type":types[extname(file)]});res.end(await readFile(file));
 }catch(e){send(400,{error:e.code==="ENOENT"?"Not found":e.message})}});
server.listen(port,"127.0.0.1",()=>console.log("Self-hosted alerts: "+origin+" | external source "+(enabled?"enabled":"disabled")));
setInterval(poll,60000).unref();if(enabled)poll();


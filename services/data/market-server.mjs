// Dedicated process: no wallet/credential/order endpoints. No upstream traffic
// or storage is created until both configuration and data rights permit use.
import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
import {attachMarketGateway,createMarketHub,marketEntitled} from './market-hub.mjs'
export function createMarketServer({enabled=false,publicOrigin,database=':memory:'}={}){
 const server=createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff')
  if(!await gateway.handle(req,res)){res.writeHead(404);res.end()}
 })
 const gateway=attachMarketGateway(server,{enabled:enabled===true&&marketEntitled(),publicOrigin,createHub:()=>createMarketHub({database,strictCatalog:true})})
 server.requestTimeout=20000;server.headersTimeout=10000
 return {server,status:gateway.status}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {server,status}=createMarketServer({enabled:process.env.CHARTS_SHARED_MARKET_ENABLED==='1',publicOrigin:process.env.CHARTS_GATEWAY_PUBLIC_ORIGIN,database:process.env.CHARTS_MARKET_DB||'charts-market.sqlite'})
 server.listen(Number(process.env.CHARTS_MARKET_PORT||8801),'127.0.0.1',()=>console.log(JSON.stringify(status())))
}

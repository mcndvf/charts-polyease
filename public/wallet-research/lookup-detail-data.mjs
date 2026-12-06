// Only public wallet data; no orders, signing or ranking-universe changes.
import {rankedPositionMarkets,positionResearchLink} from './position-layout.mjs'
import {marketsFromFills} from '../wallet-lookup.mjs?v=wallet-search-detail-20261206'
const ADDRESS=/^0x[0-9a-f]{40}$/
const DAY=86400000
const number=v=>v===null||v===undefined||v===''?null:Number.isFinite(Number(v))?Number(v):null
export function walletDetailURL(address,ranked=new Set()){
 if(!ADDRESS.test(address??''))throw Error('invalid_address')
 return ranked.has(address)?'/wallet-research/'+address+'/':'/wallet-research/detail/?wallet='+address
}
export function detailAddress(search){const v=new URLSearchParams(search).get('wallet')?.toLowerCase();return ADDRESS.test(v??'')?v:null}
export async function readPublicWalletDetail(address,read,now=Date.now()){
 if(!ADDRESS.test(address??''))throw Error('invalid_address')
 const get=body=>Promise.resolve().then(()=>read(body)).catch(()=>null)
 const [dexes,main,rawPortfolio,rawFills]=await Promise.all([
  get({type:'perpDexs'}),get({type:'clearinghouseState',user:address}),
  get({type:'portfolio',user:address}),
  get({type:'userFillsByTime',user:address,startTime:now-7*DAY,endTime:now,aggregateByTime:false})
 ])
 const venues=[...new Set((Array.isArray(dexes)?dexes:[]).map(d=>d?.name).filter(n=>typeof n==='string'&&/^[a-z0-9]{1,16}$/i.test(n)))].slice(0,11)
 const states=await Promise.all(venues.map(dex=>get({type:'clearinghouseState',user:address,dex})))
 const checked=[],failed=[],positions=[]
 for(const [i,s] of [main,...states].entries()){
  const venue=i?venues[i-1]:'main'
  if(!Array.isArray(s?.assetPositions)){failed.push(venue);continue}
  checked.push(venue)
  for(const a of s.assetPositions){
   const p=a?.position,size=number(p?.szi)
   if(!p||typeof p.coin!=='string'||!size)continue
   positions.push({coin:p.coin,size,entry:number(p.entryPx),notional:number(p.positionValue),pnl:number(p.unrealizedPnl),leverage:number(p.leverage?.value)})
  }
 }
 positions.sort((a,b)=>(b.notional??0)-(a.notional??0))
 const portfolio={}
 for(const row of Array.isArray(rawPortfolio)?rawPortfolio:[]){
  if(!Array.isArray(row)||!['day','week','month','allTime'].includes(row[0])||!row[1])continue
  const points=source=>(Array.isArray(source)?source:[]).filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&number(x[1])!==null).map(x=>[x[0],number(x[1])]).sort((a,b)=>a[0]-b[0])
  const pnl=points(row[1].pnlHistory),equity=points(row[1].accountValueHistory)
  let peak=-Infinity,dd=0;for(const [,v] of pnl){peak=Math.max(peak,v);dd=Math.max(dd,peak-v)}
  portfolio[row[0]]={pnl,equity,volume:number(row[1].vlm),drawdown:pnl.length>1?dd:null}
 }
 const unique=new Map()
 for(const f of Array.isArray(rawFills)?rawFills:[])if(typeof f?.coin==='string'&&Number.isFinite(f.time)&&f.time>=now-7*DAY&&f.time<=now)unique.set(f.coin+':'+(f.tid??JSON.stringify(f)),f)
 const fills=[...unique.values()].sort((a,b)=>b.time-a.time)
 const markets=rankedPositionMarkets(positions),recent=marketsFromFills(fills)
 return {portfolio,positions,checked,failed,venuesKnown:Array.isArray(dexes),fills:fills.slice(0,50),fillCount:fills.length,fillsAvailable:Array.isArray(rawFills),capped:Array.isArray(rawFills)&&rawFills.length>=2000,link:positionResearchLink(address,(markets.length?markets:recent).slice(0,4)),equity:portfolio.month?.equity.at(-1)?.[1]??portfolio.allTime?.equity.at(-1)?.[1]??null}
}

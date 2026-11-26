import {containingIndex} from './market.mjs'
import {DIRECT_INFO} from './market-transport.mjs'
const address=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/i.test(x)?x.toLowerCase():null
const num=x=>(typeof x==='number'||typeof x==='string'&&x.trim()!=='')?Number(x):NaN
export function walletAccounts(master,raw){
 master=address(master);if(!master)throw Error('invalid_wallet')
 // HL returns null for a master without subaccounts.
 if(raw!==null&&!Array.isArray(raw))throw Error('invalid_subaccounts')
 const result=new Map([[master,{address:master,name:null}]])
 for(const x of raw??[]){
  const sub=address(x?.subAccountUser)
  if(!sub||address(x.master)!==master||sub===master)continue
  result.set(sub,{address:sub,name:typeof x.name==='string'?x.name.slice(0,100):''})
 }
 return [...result.values()]
}
export function normalizeWalletFill(account,x){
 const time=num(x?.time),price=num(x?.px),size=num(x?.sz),tid=x?.tid
 if(!account||typeof x?.coin!=='string'||!x.coin||!['B','A'].includes(x.side)||!Number.isSafeInteger(time)||time<0||!Number.isFinite(price)||price<=0||!Number.isFinite(size)||size<=0||!(Number.isSafeInteger(tid)&&tid>=0||typeof tid==='string'&&/^\d+$/.test(tid)))return null
 const pnl=num(x.closedPnl),fee=num(x.fee)
 return {key:account.address+':'+tid,account:account.address,name:account.name,coin:x.coin,time,price,size,side:x.side,dir:typeof x.dir==='string'?x.dir.slice(0,80):'',pnl:Number.isFinite(pnl)?pnl:null,fee:Number.isFinite(fee)?fee:null,feeToken:typeof x.feeToken==='string'?x.feeToken.slice(0,30):''}
}
export function groupWalletFills(rows,interval,coin,fills,range={from:0,to:rows.length}){
 const groups=new Map()
 if(!rows.length||!(interval>0))return []
 for(const f of fills){
  if(f.coin!==coin)continue
  const i=containingIndex(rows,f.time,interval)
  if(i<0||i<Math.floor(range.from)||i>=Math.ceil(range.to))continue
  const key=i+':'+f.side,g=groups.get(key)??{index:i,side:f.side,fills:[]}
  g.fills.push(f);groups.set(key,g)
 }
 return [...groups.values()].sort((a,b)=>a.index-b.index||a.side.localeCompare(b.side))
}
// Read-only account feed scoped to a signed-in browser session. No storage,
// shared cache, trading key, or per-chart request. Sequential polling and
// conservative rolling-window budget accommodate more than ten subaccounts.
export function createWalletFillFeed({fetcher=fetch,now=Date.now,onChange=()=>{},pollMs=30000,discoveryMs=300000,weightLimit=480}={}){
 let master=null,epoch=0,controller=null,timer=null,accounts=new Map(),catalogAt=0,catalogError=false,spent=[],running=false,cooldownUntil=0
 let byCoin=new Map(),version=0
 function publish(){
  byCoin=new Map()
  for(const a of accounts.values())for(const f of a.fills.values()){const list=byCoin.get(f.coin)??[];list.push(f);byCoin.set(f.coin,list)}
  for(const list of byCoin.values())list.sort((a,b)=>a.time-b.time||a.key.localeCompare(b.key))
  version++;onChange()
 }
 function schedule(ms){clearTimeout(timer);if(master)timer=setTimeout(()=>void run(),Math.max(0,ms))}
 async function query(body,maxWeight,signal){
  const t=now();spent=spent.filter(x=>t-x.at<60000)
  if(t<cooldownUntil||spent.reduce((n,x)=>n+x.weight,0)+maxWeight>weightLimit)throw Error('budget_wait')
  const debit={at:t,weight:maxWeight};spent.push(debit)
  const r=await fetcher(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),cache:'no-store'})
  if(r.status===429){cooldownUntil=now()+60000;throw Error('rate_limited')}
  if(!r.ok)throw Error('account_data_unavailable')
  const raw=await r.json()
  if(body.type==='subAccounts')return raw
  if(!Array.isArray(raw)||raw.length>2000)throw Error('invalid_fills')
  debit.weight=20+Math.ceil(raw.length/20)
  return raw
 }
 async function run(){
  if(!master||running)return
  const gen=epoch,signal=controller.signal
  running=true
  try{
   if(!catalogAt||now()-catalogAt>=discoveryMs){
    try{
     const raw=await query({type:'subAccounts',user:master},20,signal)
     if(gen!==epoch)return
     const found=walletAccounts(master,raw),next=new Map()
     for(const a of found){const prior=accounts.get(a.address);next.set(a.address,prior?{...prior,...a,fills:new Map([...prior.fills].map(([k,f])=>[k,{...f,name:a.name}]))}:{...a,fills:new Map(),at:0,retry:0,error:false,partial:false})}
     accounts=next;catalogAt=now();catalogError=false;publish()
    }catch(e){if(gen!==epoch)return;if(e.message==='budget_wait')throw e;catalogError=true;catalogAt=now()-discoveryMs+pollMs;publish()}
   }
   const due=[...accounts.values()].filter(a=>now()>=a.retry&&(!a.at||now()-a.at>=pollMs)).sort((a,b)=>a.at-b.at)
   for(const a of due){
    if(gen!==epoch)return
    const t=now(),q=a.at?{type:'userFillsByTime',user:a.address,startTime:Math.max(0,a.at-60000),endTime:t,aggregateByTime:false}:{type:'userFills',user:a.address,aggregateByTime:false}
    try{
     const raw=await query(q,120,signal);if(gen!==epoch)return
     for(const x of raw){const f=normalizeWalletFill(a,x);if(f&&f.time<=t+5000)a.fills.set(f.key,f)}
     if(raw.length>=2000)a.partial=true
     if(a.fills.size>10000){const old=[...a.fills.values()].sort((x,y)=>x.time-y.time);for(const f of old.slice(0,-10000))a.fills.delete(f.key);a.partial=true}
     a.at=t;a.error=false;a.retry=0;publish()
    }catch(e){if(gen!==epoch)return;if(e.message==='budget_wait')throw e;a.error=true;a.retry=now()+pollMs;publish();if(e.message==='rate_limited')break}
   }
   schedule(pollMs)
  }catch(e){if(gen===epoch)schedule(5000)}
  finally{running=false;if(gen!==epoch&&master)schedule(0)}
 }
 function setWallet(next){
  next=address(next);if(next===master)return
  ++epoch;clearTimeout(timer);controller?.abort();master=next;accounts=new Map();catalogAt=0;catalogError=false
  if(master)accounts.set(master,{address:master,name:null,fills:new Map(),at:0,retry:0,error:false,partial:false})
  publish()
  if(master){controller=new AbortController();schedule(0)}
 }
 return {setWallet,close:()=>setWallet(null),get active(){return !!master},get version(){return version},fills:coin=>byCoin.get(coin)??[],markets:()=>[...byCoin].map(([coin,fills])=>({coin,count:fills.length,latest:fills.at(-1)?.time??0})).sort((a,b)=>b.latest-a.latest||a.coin.localeCompare(b.coin)),total:()=>[...accounts.values()].reduce((n,a)=>n+a.fills.size,0),status:()=>({accounts:accounts.size,ready:[...accounts.values()].filter(a=>a.at&&!a.error).length,discoveryPending:!!master&&!catalogAt,catalogError,partial:[...accounts.values()].some(a=>a.partial),errors:[...accounts.values()].filter(a=>a.error).length})}
}

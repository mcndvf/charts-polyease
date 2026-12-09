import {containingIndex} from './market.mjs'
import {DIRECT_INFO,infoFetch,historyRetryDelay} from './market-transport.mjs'
import {browserWalletEvents} from './wallet-event-ws.mjs'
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
 const pnl=num(x.closedPnl),fee=num(x.fee),start=num(x.startPosition)
 return {key:account.address+':'+tid,startPosition:Number.isFinite(start)?start:null,account:account.address,name:account.name,coin:x.coin,time,price,size,side:x.side,oid:(Number.isSafeInteger(x.oid)&&x.oid>=0||typeof x.oid==='string'&&/^\d+$/.test(x.oid))?String(x.oid):null,dir:typeof x.dir==='string'?x.dir.slice(0,80):'',pnl:Number.isFinite(pnl)?pnl:null,fee:Number.isFinite(fee)?fee:null,feeToken:typeof x.feeToken==='string'?x.feeToken.slice(0,30):''}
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
// Hyperliquid only exposes the newest 10,000 fills per address. `archive` is an optional, opt-in browser-local store
// ({load(address)->fills[], save(address,fills)}) that keeps what this browser has already seen, so history survives beyond that window.
export const FILL_WINDOW=10000
export function createWalletFillFeed({fetcher=fetch,now=Date.now,onChange=()=>{},pollMs=30000,discoveryMs=300000,weightLimit=480,archive=null,archiveLimit=50000,discoverAccounts=(address,read)=>read(),startDelay=0,deferHistory=()=>false,telemetryModule='wallet-fills',eventFactory=typeof window==='undefined'?null:browserWalletEvents}={}){
 let paused=false,master=null,epoch=0,controller=null,timer=null,accounts=new Map(),catalogAt=0,catalogError=false,spent=[],running=null,cooldownUntil=0
 let byCoin=new Map(),version=0,startupAt=null
 const events=eventFactory?.({channels:['userFills'],onDisconnect:()=>schedule(0),onEvent:(addr,channel,data)=>{
  const a=accounts.get(addr);if(!a||channel!=='userFills')return
  let changed=false
  for(const raw of data.fills){const f=normalizeWalletFill(a,raw);if(f&&f.time<=now()+5000){const prior=a.fills.get(f.key);if(!prior){a.fills.set(f.key,f);changed=true}}}
  if(changed){trim(a);publish();if(archive&&a.archiveLoaded)void persist(a)}
 }})
 const syncInterval=a=>events?.healthy(a.address,'userFills',Infinity)?Math.max(120000,pollMs):pollMs
 function publish(){
  byCoin=new Map()
  for(const a of accounts.values())for(const f of a.fills.values()){const list=byCoin.get(f.coin)??[];list.push(f);byCoin.set(f.coin,list)}
  for(const list of byCoin.values())list.sort((a,b)=>a.time-b.time||a.key.localeCompare(b.key))
  version++;onChange()
 }
 function schedule(ms){clearTimeout(timer);if(master&&!paused)timer=setTimeout(()=>void run(),Math.max(0,ms))}
 async function query(body,maxWeight,signal,priority='chart'){
  const t=now();spent=spent.filter(x=>t-x.at<60000)
  if(t<cooldownUntil)throw Object.assign(Error('budget_wait'),{retryMs:cooldownUntil-t})
  if(spent.reduce((n,x)=>n+x.weight,0)+maxWeight>weightLimit){
   let total=spent.reduce((n,x)=>n+x.weight,0),until=t+60000
   for(const x of spent){total-=x.weight;if(total+maxWeight<=weightLimit){until=x.at+60000;break}}
   throw Object.assign(Error('budget_wait'),{retryMs:Math.max(50,until-t)})
  }
  const debit={at:t,weight:maxWeight};spent.push(debit)
  // Fills draw the entries/exits the visitor opened this view for: use the chart lane,
  // not the background lane that catalogue refreshes and hidden work exhaust.
  const r=await infoFetch(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:body.type!=='subAccounts'&&fetcher===globalThis.fetch?signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]),cache:'no-store'},fetcher,{priority,module:telemetryModule,waitForRefund:true,waitForBudget:body.type!=='subAccounts'})
  if(r.status===429){
   const delay=historyRetryDelay({status:429,retryAfter:r.headers.get('Retry-After')},1,now())
   if(r.headers.get('X-Charts-Rate-Limit')==='local'){debit.weight=0;cooldownUntil=now()+delay;throw Object.assign(Error('budget_wait'),{retryMs:delay})}
   cooldownUntil=now()+Math.max(60000,delay);throw Object.assign(Error('rate_limited'),{retryMs:cooldownUntil-now()})
  }
  if(!r.ok)throw Error('account_data_unavailable')
  const raw=await r.json()
  if(body.type==='subAccounts')return raw
  if(!Array.isArray(raw)||raw.length>2000)throw Error('invalid_fills')
  spent=spent.filter(x=>x!==debit);debit.at=now();debit.weight=20+Math.ceil(raw.length/20);spent.push(debit)
  return raw
 }
 const cap=()=>archive?archiveLimit:FILL_WINDOW
 function trim(a){
  if(a.fills.size<=cap())return
  const old=[...a.fills.values()].sort((x,y)=>x.time-y.time);for(const f of old.slice(0,-cap()))a.fills.delete(f.key);a.partial=true;a.complete=false;a.backfillEnd=undefined
 }
 let saving=new Set()
 async function persist(a){if(saving.has(a.address))return;saving.add(a.address);try{await archive.save(a.address,[...a.fills.values()])}catch{}finally{saving.delete(a.address)}}
 // Page backwards from the oldest known fill until the API runs out or the 10,000-fill window is full.
 async function backfill(a,signal,gen){
  for(let i=0;i<2&&a.backfillEnd!==undefined&&a.fills.size<cap();i++){
   const raw=await query({type:'userFillsByTime',user:a.address,startTime:0,endTime:a.backfillEnd,aggregateByTime:false},120,signal,'history');if(gen!==epoch)return
   const before=a.fills.size
   for(const x of raw){const f=normalizeWalletFill(a,x);if(f)a.fills.set(f.key,f)}
   const oldest=Math.min(...raw.map(x=>Number(x.time)).filter(Number.isFinite))
   if(raw.length<2000){a.backfillEnd=undefined;a.partial=false;a.complete=true}
   else if(a.fills.size===before||!(oldest<a.backfillEnd)){a.backfillEnd=undefined}
   else a.backfillEnd=oldest
   trim(a);publish();if(archive)void persist(a)
  }
  if(a.backfillEnd!==undefined&&a.fills.size>=cap()){a.backfillEnd=undefined}
 }
 function run(manual=false){
  if(!master||paused||manual&&now()<cooldownUntil)return false
  if(running)return running
  clearTimeout(timer)
  const job=poll(manual).finally(()=>{if(running===job)running=null})
  running=job
  return job
 }
 async function poll(manual){
  if(startupAt!==null&&now()-startupAt<15000&&deferHistory()){schedule(250);return}
  startupAt=null
  const gen=epoch,signal=controller.signal
  try{
   if(!catalogAt||now()-catalogAt>=discoveryMs){
    try{
     const owner=master,found=await discoverAccounts(owner,async()=>walletAccounts(owner,await query({type:'subAccounts',user:owner},20,signal)))
     if(gen!==epoch)return
     const next=new Map()
     for(const a of found){const prior=accounts.get(a.address);next.set(a.address,prior?{...prior,...a,fills:new Map([...prior.fills].map(([k,f])=>[k,{...f,name:a.name}]))}:{...a,fills:new Map(),at:0,retry:0,error:false,partial:false,backfillEnd:undefined,complete:false,archived:0,archiveLoaded:false})}
     accounts=next;events?.setAddresses([...accounts.keys()]);catalogAt=now();catalogError=false;publish()
    }catch(e){if(gen!==epoch)return;if(e.message==='budget_wait')throw e;catalogError=true;catalogAt=now()-discoveryMs+pollMs;publish()}
   }
   const due=[...accounts.values()].filter(a=>now()>=a.retry&&(manual||!a.at||now()-a.at>=syncInterval(a))).sort((a,b)=>a.at-b.at)
   for(const a of due){
    if(gen!==epoch)return
    const t=now(),q=a.at?{type:'userFillsByTime',user:a.address,startTime:Math.max(0,a.at-60000),endTime:t,aggregateByTime:false}:{type:'userFills',user:a.address,aggregateByTime:false}
    try{
     if(archive&&!a.archiveLoaded){
      try{for(const f of await archive.load(a.address)??[]){if(f&&f.account===a.address&&typeof f.key==='string'&&Number.isSafeInteger(f.time)){a.fills.set(f.key,f);a.archived++}}}catch{}
      a.archiveLoaded=true;if(gen!==epoch)return
     }
     const raw=await query(q,120,signal,a.at?'history':'chart');if(gen!==epoch)return
     for(const x of raw){const f=normalizeWalletFill(a,x);if(f&&f.time<=(q.type==='userFills'?now():t)+5000)a.fills.set(f.key,f)}
     if(!q.startTime&&raw.length>=2000){a.partial=true;a.complete=false;a.backfillEnd=Math.min(...raw.map(x=>Number(x.time)).filter(Number.isFinite))}
     else if(!q.startTime&&raw.length<2000){a.partial=false;a.complete=true;a.backfillEnd=undefined}
     trim(a);a.at=t;a.error=false;a.retry=0;publish();if(archive)void persist(a)
    }catch(e){if(gen!==epoch)return;if(e.message==='budget_wait')throw e;a.error=true;a.retry=now()+pollMs;publish();if(e.message==='rate_limited')throw e}
   }
   for(const a of accounts.values())if(a.backfillEnd!==undefined){try{await backfill(a,signal,gen)}catch(e){if(gen!==epoch)return;if(e.message==='budget_wait'||e.message==='rate_limited')throw e;a.error=true;a.retry=now()+pollMs;publish()}}
   schedule([...accounts.values()].some(a=>a.backfillEnd!==undefined)?400:Math.min(pollMs,5000))
   return gen===epoch&&!catalogError&&!!catalogAt&&[...accounts.values()].every(a=>a.at&&!a.error&&a.retry<=now())
  }catch(e){if(gen===epoch)schedule(Math.max(50,e.retryMs??5000));return false}
  finally{if(gen!==epoch&&master)schedule(0)}
 }
 function setWallet(next){
  next=address(next);if(next===master)return
  ++epoch;clearTimeout(timer);controller?.abort();master=next;startupAt=next?now():null;accounts=new Map();catalogAt=0;catalogError=false
  if(master)accounts.set(master,{address:master,name:null,fills:new Map(),at:0,retry:0,error:false,partial:false,backfillEnd:undefined,complete:false,archived:0,archiveLoaded:false})
  events?.setAddresses(master&&!paused?[master]:[]);publish()
  if(master&&!paused){controller=new AbortController();schedule(startDelay)}
 }
 return {refreshView:()=>run(true),pause(){if(paused)return;paused=true;++epoch;clearTimeout(timer);controller?.abort();events?.setAddresses([])},resume(){if(!paused)return;paused=false;if(!master)return;controller=new AbortController();catalogAt=0;for(const a of accounts.values())a.retry=0;events?.setAddresses([...accounts.keys()]);publish();schedule(0)},setWallet,close:()=>setWallet(null),get active(){return !!master},get version(){return version},fills:coin=>byCoin.get(coin)??[],markets:()=>[...byCoin].map(([coin,fills])=>({coin,count:fills.length,latest:fills.at(-1)?.time??0})).sort((a,b)=>b.latest-a.latest||a.coin.localeCompare(b.coin)),total:()=>[...accounts.values()].reduce((n,a)=>n+a.fills.size,0),all:()=>[...accounts.values()].flatMap(a=>[...a.fills.values()]),coverage:()=>[...accounts.values()].map(a=>({address:a.address,name:a.name,count:a.fills.size,from:a.fills.size?Math.min(...[...a.fills.values()].map(f=>f.time)):null,complete:a.complete,partial:a.partial,archived:a.archived,loading:a.backfillEnd!==undefined,syncedAt:a.at||null,error:a.error})),oldestFill:address=>{const a=accounts.get(address);return a?.fills.size?Math.min(...[...a.fills.values()].map(f=>f.time)):null},status:()=>({accounts:accounts.size,ready:[...accounts.values()].filter(a=>a.at&&!a.error).length,discoveryPending:!!master&&!catalogAt,catalogError,partial:[...accounts.values()].some(a=>a.partial),errors:[...accounts.values()].filter(a=>a.error).length})}
}

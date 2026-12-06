// Page-local, identity-scoped coalescing. No position or balance data persisted.
export function createAccountDiscovery({now=Date.now,ttl=300000}={}){
 let key=null,entry=null
 return {reset(){key=null;entry=null},read(address,read){
  if(key!==address){key=address;entry=null}
  if(entry?.retryAt>now())return Promise.reject(Object.assign(Error(entry.error),{retryMs:entry.retryAt-now()}))
  if(entry&&(entry.pending||entry.retryAt==null&&now()-entry.at<ttl))return entry.job
  const current={pending:true,at:0,job:null};entry=current
  current.job=Promise.resolve().then(read).then(value=>{current.at=now();current.pending=false;return value},error=>{if(entry===current){if(['budget_wait','rate_limited'].includes(error?.message)&&Number.isFinite(error.retryMs)&&error.retryMs>0){current.pending=false;current.error=error.message;current.retryAt=now()+error.retryMs}else entry=null}throw error})
  return current.job
 }}
}
export async function inBatches(items,width,fn){
 for(let i=0;i<items.length;i+=width){
  const results=await Promise.allSettled(items.slice(i,i+width).map(fn))
  const failed=results.find(r=>r.status==='rejected');if(failed)throw failed.reason
 }
}


// A short, tab-local hint from a previously verified discovery. The caller
// must first validate the server wallet session; this is never an authority
// for trading or a replacement for fresh position snapshots.
export function createAccountScopeHint({storage=null,now=Date.now,ttl=60000}={}){
 const key='charts.wallet.scope-hint.v1',valid=x=>typeof x==='string'&&/^0x[0-9a-f]{40}$/.test(x)
 const normalize=(owner,rows)=>{
  if(!valid(owner)||!Array.isArray(rows)||rows.length>100||rows[0]?.address!==owner||rows[0]?.name!==null)return null
  const addresses=new Set(),out=[]
  for(const a of rows){
   if(!valid(a?.address)||addresses.has(a.address)||a.address!==owner&&typeof a.name!=='string')return null
   addresses.add(a.address);out.push({address:a.address,name:a.address===owner?null:a.name.slice(0,100)})
  }
  return out
 }
 return {read(owner,scope){
  if(!scope)return null
  try{const v=JSON.parse(storage?.getItem(key)||'null'),age=now()-v?.at
   return v?.owner===owner&&v.scope===scope&&Number.isFinite(age)&&age>=0&&age<ttl?normalize(owner,v.rows):null
  }catch{return null}
 },write(owner,scope,rows){
  if(!scope)return
  const validRows=normalize(owner,rows);if(!validRows)return
  try{storage?.setItem(key,JSON.stringify({owner,scope,at:now(),rows:validRows}))}catch{}
 },clear(){try{storage?.removeItem(key)}catch{}}}
}
export async function accountScopeDigest(binding){
 if(typeof binding!=='string'||!binding)return null
 try{const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(binding));return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{return null}
}

// Page-local, identity-scoped coalescing. No wallet data persisted.
export function createAccountDiscovery({now=Date.now,ttl=300000}={}){
 let key=null,entry=null
 return {reset(){key=null;entry=null},read(address,read){
  if(key!==address){key=address;entry=null}
  if(entry&&(entry.pending||now()-entry.at<ttl))return entry.job
  const current={pending:true,at:0,job:null};entry=current
  current.job=Promise.resolve().then(read).then(value=>{current.at=now();current.pending=false;return value},error=>{if(entry===current)entry=null;throw error})
  return current.job
 }}
}
export async function inBatches(items,width,fn){
 for(let i=0;i<items.length;i+=width){
  const results=await Promise.allSettled(items.slice(i,i+width).map(fn))
  const failed=results.find(r=>r.status==='rejected');if(failed)throw failed.reason
 }
}

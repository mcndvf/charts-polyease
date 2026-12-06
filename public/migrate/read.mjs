// Retry only read-only migration/session requests. Never replay a write,
// authentication failure, or an upstream rate-limit response.
export async function migrationRead(request,{retry=false,delay=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 for(let attempt=0;;attempt++){
  try{
   const r=await request()
   let data
   try{data=await r.json()}catch(e){if(r.ok)throw e}
   if(!r.ok)throw Object.assign(Error(data?.error??'migration_failed'),{status:r.status,currentRevision:data?.currentRevision})
   return data
  }catch(e){
   if(!retry||attempt||!(e instanceof TypeError||e?.name==='TimeoutError'||[408,502,503,504].includes(e?.status)))throw e
   await delay(500)
  }
 }
}

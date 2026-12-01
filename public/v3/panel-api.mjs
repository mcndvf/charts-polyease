// Only simultaneous GETs for the same validated binding and route share work.
// Mutations never share, and reads started after a mutation cannot join old work.
export function createPanelApi({readSession,fetcher=fetch}){
 const pending=new Map()
 let generation=0
 return async function api(route,body){
  const write=body!==undefined
  if(write)generation++
  const binding=await readSession()
  const key=JSON.stringify([binding,route,generation])
  const request=async()=>{
   const headers={'x-charts-session':binding},options={headers,cache:'no-store'}
   if(write){options.method='POST';headers['Content-Type']='application/json';options.body=JSON.stringify(body)}
   const response=await fetcher('/account/api/'+route,options),data=await response.json()
   if(!response.ok)throw Error(data.error??String(response.status))
   return data
  }
  if(write){try{return await request()}finally{generation++}}
  const prior=pending.get(key)
  if(prior)return structuredClone(await prior)
  const job=Promise.resolve().then(request).finally(()=>{if(pending.get(key)===job)pending.delete(key)})
  pending.set(key,job)
  return job
 }
}

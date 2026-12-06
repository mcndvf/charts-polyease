// One in-flight session read per document, including independently bundled
// entry points. No completed session, cookie, binding or private response is
// persisted in storage. A later read always revalidates at the server.
import {createSessionSnapshotReader} from './v3/session-reader.mjs'
const key=Symbol.for('charts.page-session.v1')
function createState(){return {read:createSessionSnapshotReader((...args)=>globalThis.fetch(...args),'sign_in_required'),anonymousUntil:0}}
function state(){
 if(!globalThis[key]){
  globalThis[key]=createState()
  if(typeof window!=='undefined'){
   window.addEventListener('charts:acquisition-session',invalidatePageSession)
   window.addEventListener('focus',invalidatePageSession)
   window.addEventListener('pageshow',e=>{if(e.persisted)invalidatePageSession()})
  }
 }
 return globalThis[key]
}
export function invalidatePageSession(){globalThis[key]=createState()}
export async function readPageSession(){
 const current=state();let session
 if(current.anonymousUntil>Date.now())throw Object.assign(Error('sign_in_required'),{status:401})
 try{session=await current.read()}catch(error){if(error.status===401&&current===globalThis[key]&&typeof performance!=='undefined'&&performance.now()<10000)current.anonymousUntil=Date.now()+2000;if(error.status!==401&&error.message==='sign_in_required')error.message='session_unavailable';throw error}
 if(current!==globalThis[key])throw Object.assign(Error('session_changed'),{status:401})
 return session
}

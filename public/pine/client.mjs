const timeoutMs = 5_000
export const fileBytes = 512 * 1024

export const localPineOrigin=()=>typeof location!=='undefined'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)
export function runInWorker(input, createWorker = () => new Worker(['resin-history','resin-observed'].includes(input.mode)?'/account/pine-resin-runner.js':localPineOrigin()?'/pine/runner.js':'/account/pine-mit-runner.js', { type: 'module' })) {
  return new Promise(resolve => {
    let worker
    let channel
    let timer
    let parse = 'not confirmed'

    function finish(result) {
      clearTimeout(timer)
      worker?.terminate()
      channel?.port1.close()
      channel?.port2.close()
      resolve(result)
    }

    function unavailable() {
      finish({ parse, execution: 'unavailable', error: 'The isolated Pine Worker could not complete.' })
    }

    try {
      worker = createWorker()
      channel = new MessageChannel()
      worker.onerror = unavailable
      channel.port1.onmessageerror = unavailable
      channel.port1.onmessage = ({ data }) => {
        if (data.type === 'parsed') parse = 'passed'
        if (data.type === 'result') finish(data.result)
      }
      timer = setTimeout(() => finish({
        parse, execution: 'timed out', error: 'The Worker was terminated at the five-second deadline.',
      }), timeoutMs)
      worker.postMessage(input, [channel.port2])
    } catch {
      unavailable()
    }
  })
}

// Retained session: one worker and one isolated guest per live script.
// Each operation retains the existing outer five-second deadline.
export function createResinStreamClient(createWorker=()=>new Worker('/account/pine-resin-runner.js',{type:'module'})){
 let worker,channel,pending=null,closed=false,started=false
 let failure=null
 const close=(reason='Retained Pine stream stopped',code)=>{
  if(closed)return
  closed=true;failure=Object.assign(Error(reason),{code})
  if(pending){const p=pending;pending=null;clearTimeout(p.timer);p.reject(failure)}
  worker?.terminate();channel?.port1.close();channel?.port2.close()
 }
 function request(send,expected){
  if(closed||pending)return Promise.reject(failure??Error('Retained Pine stream unavailable or busy'))
  return new Promise((resolve,reject)=>{
   pending={resolve,reject,expected,timer:setTimeout(()=>close('Retained Pine Worker deadline exceeded'),timeoutMs)}
   try{send()}catch(e){close(e.message)}
  })
 }
 return {close,get closed(){return closed},start(input){
  if(started||closed)return Promise.reject(Error('Retained Pine stream already started or closed'))
  started=true
  try{
   worker=createWorker();channel=new MessageChannel()
   worker.onerror=()=>close('Retained Pine Worker failed','PINE_TRANSPORT_LOST')
   channel.port1.onmessageerror=()=>close('Invalid retained Pine message')
   channel.port1.onmessage=({data})=>{
    if(!pending){close('Unexpected retained Pine response');return}
    if(data?.type==='stream-error'){close(data.error);return}
    if(data?.type!==pending.expected){close('Unexpected retained Pine response');return}
    const p=pending;pending=null;clearTimeout(p.timer);p.resolve(data)
   }
   return request(()=>worker.postMessage({...input,mode:'resin-stream-open'},[channel.port2]),'stream-open')
  }catch(e){close(e.message);return Promise.reject(e)}
 },push(updates){return request(()=>channel.port1.postMessage({type:'push',updates}),'stream-result')}}
}

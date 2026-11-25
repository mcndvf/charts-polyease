import {PAPER_KEY,readPaper,saveFill} from './paper.mjs'
// Explicit local adapter; no network, credentials, broker order placement or
// automatic fills. Keep the existing manual ledger and its exact semantics.
export function createPaperBroker({storage,locks,now=Date.now}={}){
 if(!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw Error('Local storage required')
 const capabilities=Object.freeze({mode:'paper',manualFill:true,liveOrders:false,accountRead:true,orderManagement:false})
 return Object.freeze({
  capabilities,
  getAccount:()=>readPaper(storage),
  async recordManualFill(input){
   if(typeof locks?.request!=='function')throw Error('Web Locks required for manual fills')
   return locks.request(PAPER_KEY,()=>saveFill(storage,{...input,time:now()}))
  },
  async placeOrder(){throw Error('Live and automatic order placement is disabled')},
  async cancelOrder(){throw Error('Order management is disabled')}
 })
}

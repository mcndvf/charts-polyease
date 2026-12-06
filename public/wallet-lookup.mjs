// Look up any Hyperliquid wallet from its public address, without connecting a wallet.
// Open positions (main and HIP-3 venues) open the existing position-research charts;
// otherwise the markets of its recent fills do. Nothing is stored or sent elsewhere.
import {rankedPositionMarkets,positionResearchLink,MAX_RESEARCH_PANES} from './wallet-research/position-layout.mjs'
const DAY=86400000,MAX_DEXES=12
export function parseWalletInput(value){
 const m=/0x[0-9a-fA-F]{40}(?![0-9a-fA-F])/.exec(String(value??'').trim())
 return m?m[0].toLowerCase():null
}
const num=v=>{const n=Number(v);return Number.isFinite(n)?n:NaN}
export function positionsFromStates(states){
 const out=[]
 for(const s of states)for(const a of Array.isArray(s?.assetPositions)?s.assetPositions:[]){
  const p=a?.position;if(!p||typeof p.coin!=='string')continue
  out.push({coin:p.coin,size:num(p.szi),notional:Math.abs(num(p.positionValue))})
 }
 return out
}
export function marketsFromFills(fills){
 const totals=new Map()
 for(const f of Array.isArray(fills)?fills:[]){
  const c=f?.coin;if(typeof c!=='string'||c.startsWith('@')||c.includes('/'))continue
  const v=Math.abs(num(f.px)*num(f.sz));if(!Number.isFinite(v))continue
  totals.set(c,(totals.get(c)??0)+v)
 }
 return [...totals].sort((a,b)=>b[1]-a[1]).map(([c])=>c).slice(0,MAX_RESEARCH_PANES)
}
export async function lookupWallet(address,read,now=Date.now()){
 if(!/^0x[0-9a-f]{40}$/.test(address??''))throw Error('invalid_address')
 const dexes=await read({type:'perpDexs'}).catch(()=>null)
 const names=['',...(Array.isArray(dexes)?dexes:[]).map(d=>d?.name).filter(n=>typeof n==='string'&&/^[a-z0-9]{1,16}$/i.test(n))].slice(0,MAX_DEXES)
 const states=await Promise.all(names.map(dex=>read({type:'clearinghouseState',user:address,...(dex?{dex}:{})}).catch(()=>null)))
 if(!states[0])throw Error('unavailable')
 const positions=rankedPositionMarkets(positionsFromStates(states))
 if(positions.length)return {kind:'positions',markets:positions,link:positionResearchLink(address,positions)}
 const fills=await read({type:'userFillsByTime',user:address,startTime:now-7*DAY,endTime:now,aggregateByTime:true})
 const recent=marketsFromFills(fills)
 if(recent.length)return {kind:'fills',markets:recent,link:positionResearchLink(address,recent)}
 return {kind:'empty',markets:[],link:null}
}
// Small form: input + button + status line. `text(key)` comes from first-visit-copy.
export function mountWalletLookup(host,{text,read,navigate=url=>location.assign(url),track=()=>{},compact=false,detailURL=null}){
 const form=document.createElement('form');form.className='wallet-lookup'+(compact?' compact':'');form.noValidate=true
 const label=document.createElement('label');label.className='wallet-lookup-label';label.textContent=text('lookup')
 const row=document.createElement('div');row.className='wallet-lookup-row'
 const input=document.createElement('input');input.type='text';input.inputMode='text';input.autocomplete='off';input.spellcheck=false;input.placeholder=text('placeholder');input.setAttribute('aria-label',text('lookup'))
 const id='wallet-lookup-'+Math.random().toString(36).slice(2,8);input.id=id;label.htmlFor=id
 const go=document.createElement('button');go.type='submit';go.className='primary';go.textContent=text('go')
 const status=document.createElement('p');status.className='wallet-lookup-status muted';status.setAttribute('role','status');status.textContent=text('hint')
 row.append(input,go);form.append(label,row,status);host.append(form)
 let busy=false
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return
  const address=parseWalletInput(input.value)
  if(!address){status.textContent=text('invalid');input.focus();return}
  if(detailURL){track('lookup_submit');navigate(detailURL(address));return}
  busy=true;go.disabled=true;status.textContent=text('loading');track('lookup_submit')
  try{
   const r=await lookupWallet(address,read)
   track('lookup_'+r.kind)
   if(r.link){navigate(r.link);return}
   status.textContent=text('empty')
  }catch{track('lookup_failed');status.textContent=text('failed')}
  finally{busy=false;go.disabled=false}
 }
 return form
}

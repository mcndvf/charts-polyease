// Only exchange identity may select an image. Ticker text is never an image lookup key.
const preferenceKey='charts.asset-icons.enabled'
import {nativeIcons,dexIcons,spotIcons,spotMarketTokens} from './asset-icon-registry.mjs'
import {officialPerpIcons,officialSpotIcons,officialSpotMarketTokens,officialSpotTokenIndex} from './asset-icon-official.mjs'
// The Binance icon map is large and only needed for Binance markets: load it on first use.
let binanceIcons=null,binanceJob=null
export function loadBinanceIcons(){return binanceJob??=import('./asset-icon-binance.mjs').then(m=>{binanceIcons=m.binanceIcons;return binanceIcons},e=>{binanceJob=null;throw e})}
const own=(map,key)=>typeof key==='string'&&Object.hasOwn(map,key)?map[key]:null
const valid=identity=>identity?.venue==='hyperliquid'&&(!identity.network||identity.network==='mainnet')
const isSpotRoute=coin=>typeof coin==='string'&&(/^@\d+$/.test(coin)||coin==='PURR/USDC')
function spotToken(identity){
 const {coin,tokenId,tokenIndex}=identity
 if(isSpotRoute(coin)){
  const known=own(officialSpotMarketTokens,coin)||own(spotMarketTokens,coin)
  if(known&&tokenId&&known!==tokenId)return null
  return tokenId||known
 }
 if(Number.isSafeInteger(tokenIndex)&&tokenIndex>=0){
  const row=own(officialSpotTokenIndex,String(tokenIndex))
  if(row&&row[0]===coin&&(!tokenId||tokenId===row[1]))return row[1]
 }
 return null
}
function validPerp({coin,dex,ticker}){
 return typeof coin==='string'&&typeof ticker==='string'&&(dex===''?coin===ticker:typeof dex==='string'&&dex.length>0&&coin===dex+':'+ticker)
}
// Existing licensed/community assets remain available as fallback.
export function iconAsset(identity){
 if(!valid(identity))return null
 const {coin,source,dex}=identity
 if(source==='perp'&&validPerp(identity))return own(dex===''?nativeIcons:dexIcons,coin)
 if(source==='spot')return own(spotIcons,spotToken(identity))
 return null
}
export function officialIconFile(identity){
 if(identity?.venue==='binance'&&identity.network==='mainnet'){
  const kind=identity.source==='binance-spot'?'SPOT':identity.source==='binance-usdm'?'USDM':null
  return kind&&binanceIcons&&typeof identity.coin==='string'&&identity.coin.startsWith('BINANCE:'+kind+':')?own(binanceIcons,identity.coin):null
 }
 if(!valid(identity))return null
 if(identity.source==='perp'&&validPerp(identity))return own(officialPerpIcons,identity.coin)
 if(identity.source==='spot')return own(officialSpotIcons,spotToken(identity))
 return null
}
export function iconFiles(identity){
 const official=officialIconFile(identity),fallback=iconAsset(identity)
 return [...new Set([official,fallback?fallback+'.svg':null].filter(Boolean))]
}
export function iconIdentity(entry){
 if(!entry||typeof entry.coin!=='string')return null
 if(entry.coin.startsWith('BINANCE:'))return {venue:'binance',network:'mainnet',source:entry.source,coin:entry.coin,ticker:entry.ticker}
 return {venue:'hyperliquid',network:'mainnet',source:entry.source==='spot'?'spot':'perp',coin:entry.coin,dex:entry.dex??'',ticker:entry.ticker,tokenId:entry.tokenId,tokenIndex:entry.tokenIndex}
}
export function assetIconsEnabled(){try{return localStorage.getItem(preferenceKey)!=='0'}catch{return true}}
export function setAssetIconsEnabled(enabled){try{localStorage.setItem(preferenceKey,enabled?'1':'0')}catch{};document.documentElement.classList.toggle('asset-icons-off',!enabled);document.dispatchEvent(new Event('asset-icons-change'))}
let styled=false
function style(){
 if(styled||typeof document==='undefined')return;styled=true
 const el=document.createElement('style');el.textContent=`.asset-icon{display:inline-grid;place-items:center;flex:none;width:var(--asset-icon-size,18px);height:var(--asset-icon-size,18px);min-width:var(--asset-icon-size,18px);border-radius:50%;overflow:hidden;background:var(--panel,#293140);border:1px solid var(--line,#555);color:var(--text,#ddd);font:600 calc(var(--asset-icon-size,18px)*.34)/1 system-ui,sans-serif;vertical-align:middle;box-sizing:border-box}.asset-icon img{width:100%;height:100%;object-fit:contain;display:block}.asset-icons-off .asset-icon{display:none!important}.asset-icon-label{display:inline-flex;align-items:center;gap:5px;min-width:0}.asset-icon-label>span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`;document.head.append(el)
 document.documentElement.classList.toggle('asset-icons-off',!assetIconsEnabled())
 window.addEventListener('storage',e=>{if(e.key===preferenceKey)document.documentElement.classList.toggle('asset-icons-off',!assetIconsEnabled())})
}
export function createAssetIcon(entry,size=18,{label='',lazy=true}={}){
 style();const el=document.createElement('span');el.className='asset-icon';el.style.setProperty('--asset-icon-size',size+'px');el.setAttribute('aria-hidden','true')
 const identity=iconIdentity(entry),files=iconFiles(identity)
 const placeholder=()=>{el.textContent=initials(entry?.ticker||entry?.coin||label)}
 const show=i=>{
  const file=files[i];if(!file){placeholder();return}
  const img=document.createElement('img');img.width=size;img.height=size;img.alt='';img.decoding='async';img.loading=lazy?'lazy':'eager';img.referrerPolicy='no-referrer'
  img.onerror=()=>{img.remove();show(i+1)}
  img.src='/assets/asset-icons/'+file+'?v=1';el.append(img)
 }
 show(0)
 if(identity?.venue==='binance'&&!binanceIcons)void loadBinanceIcons().then(()=>{const next=iconFiles(identity);if(!next.length||el.querySelector('img'))return;files.splice(0,files.length,...next);el.textContent='';show(0)}).catch(()=>{})
 return el
}
export function initials(value){const clean=String(value??'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();return (clean.split(/\s+/).length>1?clean.split(/\s+/).slice(0,2).map(x=>x[0]).join(''):clean.slice(0,2)).toUpperCase()||'·'}
export function iconLabel(entry,label,size=18,options={}){const wrap=document.createElement('span');wrap.className='asset-icon-label';const text=document.createElement('span');text.textContent=label;wrap.append(createAssetIcon(entry,size,{label,...options}),text);return wrap}
export function mountAssetIconToggle(container,text='Asset icons'){style();const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=assetIconsEnabled();input.onchange=()=>setAssetIconsEnabled(input.checked);label.className='asset-icon-toggle';label.append(input,document.createTextNode(' '+text));container.append(label);document.addEventListener('asset-icons-change',()=>input.checked=assetIconsEnabled());return label}

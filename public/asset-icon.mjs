// Only exchange identity may select an image. Ticker text is never an image lookup key.
const preferenceKey='charts.asset-icons.enabled'
import {nativeIcons,dexIcons,spotIcons,spotMarketTokens} from './asset-icon-registry.mjs'
const own=(map,key)=>typeof key==='string'&&Object.hasOwn(map,key)?map[key]:null
export function iconAsset(identity){
 if(!identity||identity.venue!=='hyperliquid'||(identity.network&&identity.network!=='mainnet'))return null
 const {coin,source,dex,ticker,tokenId}=identity
 if(source==='perp'&&dex===''&&coin===ticker)return own(nativeIcons,coin)
 if(source==='perp'&&dex==='xyz'&&coin==='xyz:'+ticker)return own(dexIcons,coin)
 if(source==='spot'&&/^@\d+$/.test(coin)){const known=own(spotMarketTokens,coin);if(known&&tokenId&&known!==tokenId)return null;return own(spotIcons,tokenId||known)}
 return null
}
export function iconIdentity(entry){
 if(!entry||typeof entry.coin!=='string')return null
 return {venue:'hyperliquid',network:'mainnet',source:entry.source==='spot'?'spot':'perp',coin:entry.coin,dex:entry.dex??'',ticker:entry.ticker,tokenId:entry.tokenId}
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
 const asset=iconAsset(iconIdentity(entry))
 if(asset){const img=document.createElement('img');img.src='/assets/asset-icons/'+asset+'.svg?v=1';img.width=size;img.height=size;img.alt='';img.decoding='async';img.loading=lazy?'lazy':'eager';img.onerror=()=>{img.remove();el.textContent=initials(entry?.ticker||entry?.coin||label)};el.append(img)}
 else el.textContent=initials(entry?.ticker||entry?.coin||label)
 return el
}
export function initials(value){const clean=String(value??'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();return (clean.split(/\s+/).length>1?clean.split(/\s+/).slice(0,2).map(x=>x[0]).join(''):clean.slice(0,2)).toUpperCase()||'·'}
export function iconLabel(entry,label,size=18,options={}){const wrap=document.createElement('span');wrap.className='asset-icon-label';const text=document.createElement('span');text.textContent=label;wrap.append(createAssetIcon(entry,size,{label,...options}),text);return wrap}
export function mountAssetIconToggle(container,text='Asset icons'){style();const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=assetIconsEnabled();input.onchange=()=>setAssetIconsEnabled(input.checked);label.className='asset-icon-toggle';label.append(input,document.createTextNode(' '+text));container.append(label);document.addEventListener('asset-icons-change',()=>input.checked=assetIconsEnabled());return label}

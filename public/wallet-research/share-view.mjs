import {isLocale} from '../i18n/locales.mjs'

const periods=['day','week','month','allTime'],curves=['pnl','equity']
export function walletShareView(search){
 const params=new URLSearchParams(search)
 const choice=(key,values)=>params.getAll(key).length===1&&values.includes(params.get(key))?params.get(key):null
 return {period:choice('period',periods),curve:choice('curve',curves)}
}

// Localized wallet detail documents have static metadata for unfurlers.
// Interactive readers open the same wallet in the view selected by the sender.
export function interactiveSharePath(pathname,search){
 const match=/^\/([^/]+)\/wallet-research\/(0x[a-f0-9]{40})\/$/.exec(pathname)
 const params=new URLSearchParams(search)
 if(!match||!isLocale(match[1])||params.getAll('share').length!==1||params.get('share')!=='wallet')return null
 const next=new URLSearchParams({'app-lang':match[1],share:'wallet'})
 const {period,curve}=walletShareView(params)
 if(period)next.set('period',period)
 if(curve)next.set('curve',curve)
 return '/wallet-research/'+match[2]+'/?'+next
}

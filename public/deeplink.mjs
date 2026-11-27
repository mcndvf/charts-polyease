// Deep links from alerts / trades into the chart workspace. Pure; shared by browser and node.
export const DEEPLINK_PERIODS=['1m','3m','5m','15m','30m','1h','2h','4h','8h','12h','1d','3d','1w','1M']
export const DEEPLINK_REFS=['alert','trade']
export const DEEPLINK_VIEWS=['trigger','live']
const COIN=/^[A-Za-z0-9_:.\-]{1,40}$/
const ID=/^[A-Za-z0-9_:.\-]{1,96}$/

// "HYPERLIQUID:PERP:BTC:USD:TRADE" -> "BTC"; plain coins pass through
export function coinFromIdentity(identity){
  if(typeof identity!=='string')return null
  if(/^BINANCE:(SPOT|PERP):[\p{L}\p{N}]{2,30}:TRADE$/u.test(identity))return identity.slice(0,-6).replace('BINANCE:PERP:','BINANCE:USDM:')
  if(/^BINANCE:(SPOT|USDM):[\p{L}\p{N}]{2,30}$/u.test(identity))return identity
  const parts=identity.split(':')
  const coin=parts.length>=3&&parts[0].toUpperCase()==='HYPERLIQUID'?parts[2]:identity
  return COIN.test(coin)?coin:null
}

export function buildDeepLink({coin,period,t,ref,id,view,base='/'}={}){
  const q=new URLSearchParams()
  const c=coinFromIdentity(coin)
  if(c)q.set('coin',c)
  if(DEEPLINK_PERIODS.includes(period))q.set('period',period)
  if(Number.isFinite(t)&&t>0)q.set('t',String(Math.trunc(t)))
  if(DEEPLINK_REFS.includes(ref))q.set('ref',ref)
  if(typeof id==='string'&&ID.test(id))q.set('id',id)
  if(DEEPLINK_VIEWS.includes(view))q.set('view',view)
  const s=q.toString()
  return s?`${base}?${s}`:base
}

export function parseDeepLink(search){
  const q=new URLSearchParams(typeof search==='string'?search:'')
  const coin=q.has('coin')?coinFromIdentity(q.get('coin')):null
  const period=DEEPLINK_PERIODS.includes(q.get('period'))?q.get('period'):null
  const raw=q.get('t'),tn=raw&&/^\d{1,15}$/.test(raw)?Number(raw):null
  const t=tn&&tn>=1e11&&tn<=4e12?tn:null
  const ref=DEEPLINK_REFS.includes(q.get('ref'))?q.get('ref'):null
  const id=q.get('id')&&ID.test(q.get('id'))?q.get('id'):null
  const view=DEEPLINK_VIEWS.includes(q.get('view'))?q.get('view'):(t?'trigger':null)
  if(!coin&&!period&&!t)return null
  return {coin,period,t,ref,id,view}
}

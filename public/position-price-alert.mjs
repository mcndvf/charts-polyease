// A position-derived draft, not an order or an automatically enabled alert.
import {isPerpTradeCoin} from './hl-exchange.mjs'
const validCoin=coin=>typeof coin==='string'&&/^[A-Za-z0-9._:-]{1,30}$/.test(coin)&&!coin.startsWith('BINANCE:')&&isPerpTradeCoin(coin)
export function buildPositionPriceAlertDraft({coin,direction,price}={}){
 if(!validCoin(coin)||!['above','below'].includes(direction)||!Number.isFinite(price)||price<=0)return null
 return '/v3/#'+new URLSearchParams({template:'position-price',market:coin,period:'1m',direction,price:String(price)})
}
export function parsePositionPriceAlertDraft(search){
 const q=new URLSearchParams(search)
 if(q.get('template')!=='position-price'||q.get('period')!=='1m'||!validCoin(q.get('market'))||!['above','below'].includes(q.get('direction'))||['template','market','period','direction','price'].some(k=>q.getAll(k).length!==1))return null
 const value=Number(q.get('price'))
 if(!Number.isFinite(value)||value<=0)return null
 return {coin:q.get('market'),expression:{op:q.get('direction')==='above'?'gte':'lte',left:{kind:'close',period:'1m'},right:{kind:'constant',value}}}
}

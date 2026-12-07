import {isSpotMarket} from '../market.mjs'
// Local, bounded preview. Never map a different venue or spot symbol to a native perpetual.
export function previewWatchlist(raw,nativeCoins,catalog=[]){
 if(typeof raw!=='string'||raw.length>65536||!Array.isArray(nativeCoins))throw Error('invalid_watchlist');
 const known=new Set(nativeCoins),rows=raw.replace(/^\uFEFF/,'').split(/\r?\n/).flatMap(line=>line.split(',')).map(x=>x.trim()).filter(Boolean);
 if(rows.length>1000)throw Error('watchlist_too_large');
 const mapped=[],unsupported=[],duplicates=[],seen=new Set();
 for(let i=0;i<rows.length;i++){
  const input=rows[i],symbol=/^"[^"]*"$/.test(input)?input.slice(1,-1):input;
  if(i===0&&/^(symbol|ticker|market)$/i.test(symbol))continue;
  const m=/^HYPERLIQUID:([A-Za-z0-9._-]+)USD\.P$/.exec(symbol);
  const exactPair=catalog.filter(e=>e.label===symbol&&known.has(e.coin));
  const canonical=/^HYPERLIQUID:SPOT:(.+):TRADE$/.exec(symbol)?.[1];
  const coin=m?.[1]??canonical??(exactPair.length===1?exactPair[0].coin:symbol);
  if(!known.has(coin)||canonical!==undefined&&!isSpotMarket(coin)){unsupported.push({input,reason:'not_verified_native_perpetual'});continue}
  if(seen.has(coin)){duplicates.push({input,coin});continue}
  seen.add(coin);mapped.push({input,coin});
 }
 return {mapped,unsupported,duplicates,canApply:mapped.length>0&&mapped.length<=16,limit:16};
}

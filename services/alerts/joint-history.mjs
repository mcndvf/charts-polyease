import {parseMarketFile} from '../../public/markets/engine.mjs';
import {decode} from '../../public/chain/engine.mjs';
import {loadArchive} from '../../public/archive/engine.mjs';
// The portfolio identity is currently Hyperliquid USD perpetual, never
// relabel another venue or quote as that market.
export async function buildJointBundle(store,seriesKeys,chains,archives,t=Date.now()){
 if(!Array.isArray(seriesKeys)||seriesKeys.length<2||seriesKeys.length>8||new Set(seriesKeys).size!==seriesKeys.length||!Number.isSafeInteger(t)||t>Date.now()||!Array.isArray(chains)||chains.length>24||!Array.isArray(archives)||archives.length>24)throw Error('Invalid local input selection');
 const assets=[],historyInputs=[];
 for(const key of seriesKeys){
  const receipt=store.asOf(key,t);
  if(!receipt)throw Error('Selected history not available at cutoff');
  const p=await parseMarketFile(receipt.raw,t),m=p.market;
  if(m.venue!=='Hyperliquid'||m.currency!=='USD'||m.type!=='CRYPTO_PERP'||m.priceType!=='TRADE'||m.session!=='24x7 UTC'||m.adjustment!=='none')throw Error('Joint engine requires explicit Hyperliquid USD perpetual trade identity');
  if(p.rows.length>5000||assets.some(a=>a.coin===m.symbol)||assets.length&&assets[0].period!==p.period)throw Error('Use distinct symbols, one period and at most 5000 bars per asset');
  if(p.rows.some(r=>r.closeTime!==r.timestamp+p.interval-1||r.closeTime>=t))throw Error('Invalid elapsed source bar');
  assets.push({coin:m.symbol,period:p.period,rows:p.rows});
  historyInputs.push({series:key,digest:receipt.digest,availableFromMs:receipt.captured,retrievedAt:receipt.retrieved,raw:receipt.raw});
 }
 for(const raw of chains){const x=await decode(JSON.parse(raw));if(x.payload.captured_at_ms>t)throw Error('Future chain snapshot')}
 for(const raw of archives){const x=await loadArchive(JSON.parse(raw));if(x.payload.end_ms>t)throw Error('Future archive segment')}
 const bundle=JSON.stringify({prices:JSON.stringify({assets,capturedAt:t}),chains,archives,historyInputs,builtAt:t});
 if(Buffer.byteLength(bundle)>32e6)throw Error('Combined bundle exceeds 32 MB');
 return bundle;
}

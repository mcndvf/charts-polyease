import test from 'node:test'
import assert from 'node:assert/strict'
import {readSpotCatalog,describeMarket} from '../public/market-catalog.mjs'
import {iconAsset,iconIdentity,initials,officialIconFile,iconFiles} from '../public/asset-icon.mjs'

test('same ticker in another dex or venue never borrows native artwork',()=>{
 assert.equal(iconAsset(iconIdentity(describeMarket('BTC'))),'btc')
 assert.equal(iconAsset(iconIdentity(describeMarket('xyz:BTC'))),null)
 assert.equal(iconAsset({venue:'other',source:'perp',coin:'BTC',ticker:'BTC',dex:''}),null)
 assert.equal(iconAsset({venue:'hyperliquid',source:'perp',coin:'abc:BTC',ticker:'BTC',dex:''}),null)
})
test('spot reuse needs exchange routing ID and verified token ID',()=>{
 const raw=[{universe:[{name:'@142',tokens:[1,2]}],tokens:[{index:1,name:'UBTC',fullName:'Unit Bitcoin',tokenId:'0x8f254b963e8468305d409b33aa137c67'},{index:2,name:'USDC',fullName:'USD Coin'}]},[{coin:'@142',dayNtlVlm:'100'}]]
 const entry=readSpotCatalog(raw)[0]
 assert.equal(iconAsset(iconIdentity(entry)),'btc')
 assert.equal(iconAsset(iconIdentity({...entry,tokenId:'0x00000000000000000000000000000000'})),null)
 assert.equal(iconAsset(iconIdentity({...entry,coin:'BTC/USDC'})),null)
})
test('unknown symbols have neutral initials and icon resolution has no network dependency',()=>{
 assert.equal(iconAsset(iconIdentity(describeMarket('UNKNOWN'))),null)
 assert.equal(initials('UNKNOWN'),'UN')
 assert.equal(initials('New Asset'),'NA')
})

test('expanded registry preserves market namespaces and rejects ambiguous token aliases',()=>{
 assert.equal(iconAsset(iconIdentity(describeMarket('AVAX'))),'avax')
 assert.equal(iconAsset(iconIdentity(describeMarket('xyz:NVDA'))),'stock-nvidia')
 assert.equal(iconAsset(iconIdentity(describeMarket('NVDA'))),null)
 assert.equal(iconAsset(iconIdentity(describeMarket('abc:NVDA'))),null)
 assert.equal(iconAsset(iconIdentity(describeMarket('MOVE'))),null)
 assert.equal(iconAsset(iconIdentity(describeMarket('LAYER'))),null)
 assert.equal(iconAsset(iconIdentity(describeMarket('SOPH'))),null)
 assert.equal(iconAsset(iconIdentity(describeMarket('constructor'))),null)
 assert.equal(iconAsset({venue:'hyperliquid',network:'testnet',source:'perp',coin:'AVAX',ticker:'AVAX',dex:''}),null)
})

test('known spot routing ID resolves in read-only views without metadata, and conflicting token ID fails closed',()=>{
 assert.equal(iconAsset(iconIdentity(describeMarket('@142'))),'btc')
 assert.equal(iconAsset(iconIdentity({...describeMarket('@142'),tokenId:'0x00000000000000000000000000000000'})),null)
})

test('official files precede community assets and never borrow another market identity',()=>{
 const get=coin=>officialIconFile(iconIdentity(describeMarket(coin)))
 assert.match(get('HYPE'),/^hl-[a-f0-9]{24}\.svg$/)
 assert.match(get('kPEPE'),/^hl-[a-f0-9]{24}\.(svg|webp)$/)
 assert.ok(get('xyz:NVDA'))
 assert.equal(get('xyz:BTC'),null)
 assert.equal(get('abc:BTC'),null)
 assert.equal(get('xyz:SOXS'),null)
 assert.equal(get('@142'),get('BTC'))
 assert.equal(get('@107'),get('HYPE'))
 assert.notEqual(get('@129'),get('@243'))
 assert.ok(get('@188'))
 assert.equal(get('@20'),null)
 assert.ok(get('PURR/USDC'))
 assert.equal(officialIconFile(iconIdentity({...describeMarket('@142'),tokenId:'0x00000000000000000000000000000000'})),null)
 assert.deepEqual(iconFiles(iconIdentity(describeMarket('BTC'))),[get('BTC'),'btc.svg'])
})
test('wallet spot icons require an exact index and raw name',()=>{
 const entry={coin:'MON',source:'spot',ticker:'MON',tokenIndex:164}
 assert.equal(officialIconFile(iconIdentity(entry)),officialIconFile(iconIdentity(describeMarket('@129'))))
 assert.equal(officialIconFile(iconIdentity({...entry,tokenIndex:383})),null)
 assert.equal(officialIconFile(iconIdentity({...entry,tokenIndex:undefined})),null)
 assert.deepEqual(iconFiles(iconIdentity({coin:'USDC',source:'spot',ticker:'USDC',tokenIndex:0})),['usdc.svg'])
})

test('Binance artwork is keyed by verified exact market identity, never another venue or ticker',async()=>{
 const {binanceIcons}=await import('../public/asset-icon-binance.mjs')
 const {loadBinanceIcons}=await import('../public/asset-icon.mjs');await loadBinanceIcons()
 const spot=iconIdentity(describeMarket('BINANCE:SPOT:BTCUSDT')),perp=iconIdentity(describeMarket('BINANCE:USDM:BTCUSDT'))
 assert.equal(spot.venue,'binance');assert.match(officialIconFile(spot),/^bn-[a-f0-9]{24}\.webp$/)
 assert.match(officialIconFile(perp),/^bn-[a-f0-9]{24}\.webp$/)
 assert.equal(officialIconFile({...spot,source:'binance-usdm'}),null)
 assert.equal(officialIconFile({...spot,venue:'hyperliquid'}),null)
 assert.equal(officialIconFile({...spot,network:'testnet'}),null)
 assert.equal(officialIconFile(iconIdentity(describeMarket('BINANCE:SPOT:NOTREALUSDT'))),null)
 assert.equal(officialIconFile(iconIdentity(describeMarket('BINANCE:USDM:BTCDOMUSDT'))),null)
 assert.match(officialIconFile(iconIdentity(describeMarket('BINANCE:USDM:1000SHIBUSDT'))),/^bn-[a-f0-9]{24}\.webp$/)
 assert.ok(Object.keys(binanceIcons).length>1800)
 const {stat}=await import('node:fs/promises')
 for(const file of new Set(Object.values(binanceIcons)))assert.ok((await stat(new URL('../public/assets/asset-icons/'+file,import.meta.url))).size>0)
})

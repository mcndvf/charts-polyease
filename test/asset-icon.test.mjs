import test from 'node:test'
import assert from 'node:assert/strict'
import {readSpotCatalog,describeMarket} from '../public/market-catalog.mjs'
import {iconAsset,iconIdentity,initials} from '../public/asset-icon.mjs'

test('same ticker in another dex or venue never borrows native artwork',()=>{
 assert.equal(iconAsset(iconIdentity(describeMarket('BTC'))),'btc')
 assert.equal(iconAsset(iconIdentity(describeMarket('xyz:BTC'))),null)
 assert.equal(iconAsset({venue:'other',source:'perp',coin:'BTC',ticker:'BTC',dex:''}),null)
 assert.equal(iconAsset({venue:'hyperliquid',source:'perp',coin:'abc:BTC',ticker:'BTC',dex:''}),null)
})
test('spot reuse needs exchange routing ID and verified token ID',()=>{
 const raw=[{universe:[{name:'@1',tokens:[1,2]}],tokens:[{index:1,name:'UBTC',fullName:'Unit Bitcoin',tokenId:'0x8f254b963e8468305d409b33aa137c67'},{index:2,name:'USDC',fullName:'USD Coin'}]},[{coin:'@1',dayNtlVlm:'100'}]]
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

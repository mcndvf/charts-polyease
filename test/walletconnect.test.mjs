import test from 'node:test'
import assert from 'node:assert/strict'
import {walletConnectOptions,mobileWalletLinks,metaMaskPairingLink} from '../services/accounts/wallet.mjs'
const id='1'.repeat(32),origin='https://chats.polyease.app'
test('PolyEase WalletConnect transport adapted to Charts identity-only capabilities',()=>{
 const opts=walletConnectOptions(id,[137],origin)
 assert.equal(opts.projectId,id);assert.equal(opts.showQrModal,false);assert.deepEqual(opts.chains,[137]);assert.equal(opts.metadata.url,origin);assert.equal(opts.metadata.name,'PolyEase Charts')
 assert.deepEqual(opts.methods,['personal_sign']);assert.ok(opts.optionalMethods.includes('eth_signTypedData_v4'));for(const methods of [opts.methods,opts.optionalMethods]){assert.ok(methods.includes('personal_sign'));assert.ok(!methods.some(x=>/sendTransaction|signTransaction|switchEthereumChain|addEthereumChain/.test(x)))}
 assert.throws(()=>walletConnectOptions('',[137],origin));assert.throws(()=>walletConnectOptions(id,[],origin))
})
test('mobile wallet deep links target Chats and do not pass URL query tokens',()=>{
 const list=mobileWalletLinks(origin+'/account/?token=private#notifications');assert.equal(list.length,3);assert.equal(list[0].url,'https://metamask.app.link/dapp/chats.polyease.app/account/');assert.equal(new URL(list[1].url).searchParams.get('cb_url'),origin+'/account/');assert.equal(new URL(list[2].url).searchParams.get('url'),origin+'/account/');assert.ok(!list.some(x=>x.url.includes('private')));assert.throws(()=>mobileWalletLinks('javascript:alert(1)'))
})

test('MetaMask pairing uses native wallet scheme and preserves the exact WalletConnect URI',()=>{
 const uri='wc:fixture@2?relay-protocol=irn&symKey=test';const link=new URL(metaMaskPairingLink(uri))
 assert.equal(link.protocol,'metamask:');assert.equal(link.host,'wc');assert.equal(link.searchParams.get('uri'),uri)
 assert.throws(()=>metaMaskPairingLink('https://example.com/'))
})

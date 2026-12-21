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

test('phone wallet links preserve only the explicit public order continuation',()=>{
 const order=origin+'/?coin=BTC&period=5m&t=1760000000000&ref=trade&view=live&wallet_open=0x'+'a'.repeat(40)+'&side=short'
 const links=mobileWalletLinks(origin+'/?session=secret',order)
 assert.equal(new URL(links[1].url).searchParams.get('cb_url'),order)
 assert.equal(new URL(links[2].url).searchParams.get('url'),order)
 assert.equal(new URL(mobileWalletLinks(origin,order+'&token=secret')[1].url).searchParams.get('cb_url'),origin+'/')
 assert.equal(new URL(mobileWalletLinks(origin,order.replace(origin,'https://example.org'))[1].url).searchParams.get('cb_url'),origin+'/')
})

test('patched WalletConnect bundle and Reown Zod schemas remain compatible',async()=>{
 const {EthereumProvider,toDataURL}=await import('../public/walletconnect.bundle.mjs')
 const {W3mFrameSchema,W3mFrameConstants}=await import('@reown/appkit-wallet')
 const {CdpClient}=await import('@coinbase/cdp-sdk')
 assert.equal(typeof EthereumProvider.init,'function')
 assert.equal(typeof toDataURL,'function')
 assert.equal(typeof CdpClient,'function')
 const event={type:W3mFrameConstants.APP_SWITCH_NETWORK,payload:{chainId:137}}
 assert.equal(W3mFrameSchema.appEvent.safeParse(event).success,true)
 assert.equal(W3mFrameSchema.appEvent.safeParse({...event,payload:{chainId:[]}}).success,false)
 assert.equal(W3mFrameSchema.frameEvent.safeParse(null).success,false)
})

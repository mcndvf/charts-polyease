// Circle's documented self-submitted Arbitrum -> HyperCore CCTP route.
// https://developers.circle.com/cctp/howtos/transfer-usdc-from-arbitrum-to-hypercore
// https://developers.circle.com/cctp/references/hypercore-contract-addresses
export const ARBITRUM='0xa4b1'
export const USDC='0xaf88d065e77c8cc2239327c5edb3a432268e5831'
export const EXTENSION='0xa95d9c1f655341597c94393fddc30cf3c08e4fce'
export const FORWARDER='0xb21d281dedb17ae5b501f6aa8256fe38c4e45757'
const ADDRESS=/^0x[0-9a-f]{40}$/i
export const validAddress=x=>typeof x==='string'&&ADDRESS.test(x)&&!/^0x0{40}$/i.test(x)
export const sameAddress=(a,b)=>validAddress(a)&&validAddress(b)&&a.toLowerCase()===b.toLowerCase()
export function units(value){
 const s=String(value)
 if(!/^\d{1,12}(?:\.\d{1,6})?$/.test(s))throw Error('invalid_amount')
 const [whole,frac='']=s.split('.')
 return BigInt(whole)*1000000n+BigInt(frac.padEnd(6,'0'))
}
export function displayUnits(value){
 const n=BigInt(value);return String(n/1000000n)+(n%1000000n?'.'+String(n%1000000n).padStart(6,'0').replace(/0+$/,''):'')
}
export function quoteDeposit(rows,amount){
 const row=Array.isArray(rows)&&rows.find(x=>x.finalityThreshold===1000)
 // Arbitrum fast transfer currently has zero protocol fee. Fail closed if the
 // fee model changes instead of accidentally using incorrect units.
 if(!row||row.minimumFee!==0||!Number.isSafeInteger(row.forwardFee?.high)||row.forwardFee.high<0)throw Error('fee_unavailable')
 const fee=BigInt(row.forwardFee.high)
 if(amount<=fee)throw Error('below_fee')
 return {fee,net:amount-fee}
}
export function forwardHook(address){
 if(!validAddress(address))throw Error('invalid_address')
 return '0x637463702d666f7277617264'.padEnd(50,'0')+'0000000000000018'+address.slice(2).toLowerCase()+'00000000'
}
const fields=(names,types)=>names.map((name,i)=>({name,type:types[i]}))
const authFields=fields(['amount','authValidAfter','authValidBefore','authNonce','v','r','s'],['uint256','uint256','uint256','bytes32','uint8','bytes32','bytes32'])
const burnFields=fields(['amount','destinationDomain','mintRecipient','destinationCaller','maxFee','minFinalityThreshold','hookData'],['uint256','uint32','bytes32','bytes32','uint256','uint32','bytes'])
export const depositABI=[{name:'batchDepositForBurnWithAuth',type:'function',stateMutability:'nonpayable',inputs:[{name:'_receiveWithAuthorizationData',type:'tuple',components:authFields},{name:'_depositForBurnData',type:'tuple',components:burnFields}],outputs:[]}]
export function makeDepositAuthorization(address,amount,nonce,now=Date.now()){
 if(!validAddress(address)||amount<=0n||!/^0x[0-9a-f]{64}$/i.test(nonce))throw Error('invalid_deposit')
 const after=BigInt(Math.floor(now/1000)-60),before=BigInt(Math.floor(now/1000)+600)
 return {domain:{name:'USD Coin',version:'2',chainId:42161,verifyingContract:USDC},primaryType:'ReceiveWithAuthorization',types:{EIP712Domain:fields(['name','version','chainId','verifyingContract'],['string','string','uint256','address']),ReceiveWithAuthorization:fields(['from','to','value','validAfter','validBefore','nonce'],['address','address','uint256','uint256','uint256','bytes32'])},message:{from:address,to:EXTENSION,value:amount.toString(),validAfter:after.toString(),validBefore:before.toString(),nonce}}
}
export function depositArgs(auth,signature,fee){
 if(!/^0x[0-9a-f]{130}$/i.test(signature))throw Error('invalid_signature')
 let v=parseInt(signature.slice(130),16);if(v===0||v===1)v+=27;if(v!==27&&v!==28)throw Error('invalid_signature')
 const m=auth.message,amount=BigInt(m.value),recipient='0x'+FORWARDER.slice(2).padStart(64,'0')
 if(fee<0n||fee>=amount)throw Error('invalid_fee')
 return [{amount,authValidAfter:BigInt(m.validAfter),authValidBefore:BigInt(m.validBefore),authNonce:m.nonce,v,r:signature.slice(0,66),s:'0x'+signature.slice(66,130)},{amount,destinationDomain:19,mintRecipient:recipient,destinationCaller:recipient,maxFee:fee,minFinalityThreshold:1000,hookData:forwardHook(m.from)}]
}
export function withdrawalParams({address,amount,source}){
 if(!validAddress(address)||units(amount)<2000000n||!['','spot'].includes(source))throw Error('invalid_withdrawal')
 return {token:'USDC',amount:displayUnits(units(amount)),sourceDex:source,destinationRecipient:address,addressEncoding:'hex',destinationChainId:3,gasLimit:200000,data:'0x'}
}
const readNumber=x=>{if(typeof x!=='string'||!/^\d{1,12}(?:\.\d+)?$/.test(x))return null;const [w,f='']=x.split('.');return BigInt(w)*1000000n+BigInt(f.slice(0,6).padEnd(6,'0'))}
export function withdrawalBalances(mode,perp,spot){
 const p=readNumber(perp?.withdrawable)
 const b=Array.isArray(spot?.balances)?spot.balances.filter(x=>x.coin==='USDC'&&Number(x.token??0)===0):null
 const total=b?.length===0?0n:b?.length===1?readNumber(b[0].total):null
 const hold=b?.length===0?0n:b?.length===1?readNumber(b[0].hold):null
 const available=spot?.tokenToAvailableAfterMaintenance?.filter(x=>Array.isArray(x)&&x[0]===0)
 const shared=mode==='unifiedAccount'||mode==='portfolioMargin'||mode==='default'&&Array.isArray(available)
 if(shared)return [{source:'spot',available:available?.length===1?readNumber(available[0][1]):null}]
 if(!['disabled','default','dexAbstraction'].includes(mode))throw Error('mode_unavailable')
 return [{source:'',available:p},{source:'spot',available:total===null||hold===null?null:(total>hold?total-hold:0n)}]
}
export async function assertWallet(provider,address,check){
 if(!check()||!sameAddress((await provider.request({method:'eth_accounts'}))?.[0],address)||!check())throw Error('wallet_changed')
}
export async function ensureArbitrum(provider,address,check){
 await assertWallet(provider,address,check)
 if(Number(await provider.request({method:'eth_chainId'}))!==42161){
  await provider.request({method:'wallet_switchEthereumChain',params:[{chainId:ARBITRUM}]})
 }
 await assertWallet(provider,address,check)
 if(Number(await provider.request({method:'eth_chainId'}))!==42161)throw Error('wrong_chain')
}
export async function arbitrumBalance(provider,address){
 const data='0x70a08231'+address.slice(2).padStart(64,'0')
 const raw=await provider.request({method:'eth_call',params:[{to:USDC,data},'latest']})
 if(!/^0x[0-9a-f]{64}$/i.test(raw))throw Error('balance_unavailable')
 return BigInt(raw)
}

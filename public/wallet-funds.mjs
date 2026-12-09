import {installModalPolicy,modalCloseButton} from './modal-policy.mjs'
import {fundsText as t} from './wallet-funds-entry.mjs'
import {providerWallet} from './exchange-session.mjs'
import {infoFetch,DIRECT_INFO} from './market-transport.mjs'
import {ARBITRUM,USDC,EXTENSION,validAddress,units,displayUnits,quoteDeposit,makeDepositAuthorization,depositArgs,depositABI,withdrawalParams,withdrawalBalances,assertWallet,ensureArbitrum,arbitrumBalance,sameAddress} from './wallet-funds-core.mjs'
const url='https://iris-api.circle.com/v2/burn/USDC/fees/3/19?forward=true&hyperCoreDeposit=true'
export async function readWithdrawalInfo(body){
 const r=await infoFetch(DIRECT_INFO,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000),cache:'no-store'},fetch,{priority:true,module:'trade'})
 if(!r.ok)throw Error('balance_unavailable');return r.json()
}
const getFees=async()=>{const r=await fetch(url,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('fee_unavailable');return r.json()}
const loadSdk=()=>import('./exchange.bundle.mjs')
// Reading a public balance must not require a wallet permission prompt or chain switch.
const readDepositBalance=address=>arbitrumBalance({request:async ({method,params})=>{
 const r=await fetch('https://arb1.arbitrum.io/rpc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(10000)})
 if(!r.ok)throw Error('balance_unavailable');const result=await r.json();if(result.error)throw Error('balance_unavailable');return result.result
}},address).catch(()=>{throw Error('balance_unavailable')})
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
const button=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b}
const money=n=>n===null?'—':displayUnits(n)+' USDC'
const errText=e=>{
 const key=e?.message
 if(e?.code===4001||e?.code==='ACTION_REJECTED')return t('已取消钱包签名。','Wallet request cancelled.','已取消錢包簽名。')
 const map={
 wallet_changed:t('钱包已切换，请关闭后重新打开。','Wallet changed. Close and reopen.','錢包已切換，請關閉後重新開啟。'),
 wrong_chain:t('请切换至 Arbitrum One 网络。','Switch to Arbitrum One.','請切換至 Arbitrum One 網絡。'),
 wallet_timeout:t('钱包未响应，请在钱包 App 中确认连接后重试。','Wallet did not respond. Check your wallet app and retry.','錢包未回應，請在錢包 App 中確認連接後重試。'),
 wallet_unavailable:t('请连接当前登录的钱包。','Connect the wallet you signed in with.','請連接目前登入的錢包。'),
 balance_unavailable:t('无法读取余额，请重试。','Balance unavailable. Please retry.','無法讀取餘額，請重試。'),
 fee_unavailable:t('无法获取有效费用，请重试。','Fee quote unavailable. Please retry.','無法取得有效費用，請重試。'),
 mode_unavailable:t('无法确认账户模式，请重试。','Account mode unavailable. Please retry.','無法確認帳戶模式，請重試。'),
 invalid_amount:t('请输入有效金额（最多六位小数）。','Enter a valid amount (up to six decimals).','請輸入有效金額（最多六位小數）。'),
 insufficient:t('金额超过可用余额。','Amount exceeds available balance.','金額超過可用餘額。'),
 below_fee:t('金额不足以覆盖费用。','Amount must exceed the fee.','金額不足以支付費用。')
 }
 return map[key]??t('操作未确认，请在钱包或交易记录中核对后再试。','Operation not confirmed. Check your wallet or transaction history before retrying.','操作未確認，請在錢包或交易記錄中核對後再試。')
}
export async function openFunds(kind,{session,getProvider,isCurrent,readInfo=readWithdrawalInfo,refresh=()=>{},feeQuote=getFees,readDeposit=readDepositBalance,sdk=loadSdk}={}){
 if(!['deposit','withdraw'].includes(kind)||!validAddress(session?.address)||!session.binding||typeof isCurrent!=='function'||!isCurrent())return
 if(document.getElementById('wallet-funds-dialog')?.open)return
 const address=session.address.toLowerCase(),deposit=kind==='deposit'
 const d=el('dialog','wallet-funds-dialog');d.id='wallet-funds-dialog';d.setAttribute('aria-labelledby','wallet-funds-title')
 const title=el('strong','',deposit?t('充值 USDC','Deposit USDC'):t('提现 USDC','Withdraw USDC','提現 USDC'));title.id='wallet-funds-title'
 const head=el('div','modal-head');head.append(title,modalCloseButton(d,t('关闭','Close','關閉')))
 const body=el('div','wallet-funds-body')
 const detail=(label,value)=>{const r=el('div','wallet-funds-detail');r.append(el('span','',label),el('strong','',value));return r}
 body.append(detail(t('币种','Asset','幣種'),'USDC'),detail(t('网络','Network','網絡'),'Arbitrum One'),detail(deposit?t('到账账户','Receiving account','到帳帳戶'):t('提现地址','Withdrawal address','提現地址'),address))
 const source=el('select');source.id='funds-source';source.setAttribute('aria-label',t('资金来源','Funding source','資金來源'))
 const sourceLabel=el('label','wallet-funds-label',t('资金来源','Funding source','資金來源'));sourceLabel.htmlFor=source.id
 if(!deposit)body.append(sourceLabel,source)
 const available=el('span','', '—'),balanceRow=el('div','wallet-funds-detail');balanceRow.append(el('span','',deposit?t('钱包余额','Wallet balance','錢包餘額'):t('可提现余额','Withdrawable balance','可提現餘額')),available)
 const amount=el('input');amount.id='funds-amount';amount.type='text';amount.inputMode='decimal';amount.autocomplete='off';amount.placeholder='0.00';amount.maxLength=19
 const amountLabel=el('label','wallet-funds-label',t('金额','Amount','金額'));amountLabel.htmlFor=amount.id
 const max=button('MAX','wallet-funds-max',()=>{if(balance!==null){const n=balance;amount.value=displayUnits(n);paint()}})
 const inputRow=el('div','wallet-funds-input');inputRow.append(amount,el('span','','USDC'),max)
 const validation=el('p','wallet-funds-status');validation.setAttribute('aria-live','polite')
 const fee=el('strong','','—'),feeRow=el('div','wallet-funds-detail');feeRow.append(el('span','',t('费用','Fee','費用')),fee)
 const net=el('strong','','—'),netRow=el('div','wallet-funds-detail');netRow.append(el('span','',t('预计到账','Estimated received','預計到帳')),net)
 const note=el('p','wallet-funds-note',deposit?t('使用 Arbitrum 原生 USDC，通过 Circle CCTP 充值到自己的 Hyperliquid 账户。需要少量 ETH 支付链上 Gas。新账户首次转出另需 1 USDC 激活费。','Native USDC on Arbitrum via Circle CCTP. ETH is needed for gas. A new HyperCore account has a 1 USDC activation fee on its first outbound action.','使用 Arbitrum 原生 USDC，透過 Circle CCTP 充值至自己的 Hyperliquid 帳戶。需少量 ETH 支付 Gas。新帳戶首次轉出另需 1 USDC 啟用費。'):t('通过 Circle CCTP 提现到当前钱包的 Arbitrum 网络。跨链及 HyperCore 费用由协议扣除，首次转出还可能扣除 1 USDC 激活费。实际到账以链上结果为准。','Withdraw to your current wallet on Arbitrum via Circle CCTP. Protocol and forwarding fees apply; first outbound action may include a 1 USDC activation fee. Actual receipt is determined on-chain.','透過 Circle CCTP 提現至目前錢包的 Arbitrum 網絡。跨鏈及 HyperCore 費用由協議扣除，首次轉出可能另扣 1 USDC 啟用費。實際到帳以鏈上結果為準。'))
 const status=el('p','wallet-funds-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite')
 const receipt=el('a','wallet-funds-receipt');receipt.hidden=true;receipt.target='_blank';receipt.rel='noopener noreferrer'
 const submit=button('', 'primary wallet-funds-submit',()=>void act())
 body.append(balanceRow,amountLabel,inputRow,validation,feeRow,netRow,note,status,receipt,submit);d.append(head,body);document.body.append(d)
 let balance=null,provider=null,fees=null,rows=[],busy=false,done=false,uncertain=false
 const check=()=>d.open&&isCurrent()
 const get=async()=>{const p=await getProvider(session);if(!p)throw Error('wallet_unavailable');await assertWallet(p,address,check);return p}
 function paint(){
  let v=null;try{v=units(amount.value)}catch{}
  const q=deposit&&fees&&v!==null?(()=>{try{return quoteDeposit(fees,v)}catch{return null}})():null
  validation.textContent=amount.value&&!done&&!uncertain?(v===null?t('请输入有效金额（最多六位小数）。','Enter a valid amount (up to six decimals).') :v<2000000n?t('本页最低金额为 2 USDC。','Minimum on this form: 2 USDC.'):balance!==null&&v>balance?t('金额超过可用余额。','Amount exceeds available balance.'):'') :t('最低 2 USDC','Minimum 2 USDC')
  available.textContent=money(balance)
  fee.textContent=deposit?(fees?money(BigInt(fees.find(x=>x.finalityThreshold===1000).forwardFee.high))+' + ETH Gas':'—'):t('协议费用，以实际扣除为准','Protocol fees, actual deduction applies','協議費用，以實際扣除為準')
  net.textContent=deposit?q?money(q.net):'—':t('扣除协议费用后到账','After protocol fees','扣除協議費用後到帳')
  max.disabled=busy||balance===null||done||uncertain;amount.disabled=busy||done||uncertain;source.disabled=busy||done||uncertain
  submit.textContent=done?t('关闭','Close','關閉'):uncertain?t('关闭并核对交易记录','Close and check transaction history','關閉並核對交易記錄'):busy?t('处理中…','Processing…','處理中…'):balance===null?t('重新读取余额','Retry balance','重新讀取餘額'):deposit?t('确认充值','Confirm deposit'):t('确认提现','Confirm withdrawal','確認提現')
  submit.disabled=busy||(!done&&!uncertain&&balance!==null&&(v===null||v>balance||v<2000000n||deposit&&!q))
  d.toggleAttribute('data-modal-busy',busy)
 }
 async function readWithdrawal(){
  const [mode,perp,spot]=await Promise.all([readInfo({type:'userAbstraction',user:address}),readInfo({type:'clearinghouseState',user:address}),readInfo({type:'spotClearinghouseState',user:address})])
  if(!check())throw Error('wallet_changed')
  rows=withdrawalBalances(mode,perp,spot)
  const previous=source.value;source.replaceChildren(...rows.map(r=>{const o=el('option','',r.source==='spot'?t('现货 / 统一账户','Spot / unified account','現貨 / 統一帳戶'):t('永续账户','Perpetual account','永續帳戶'));o.value=r.source;return o}))
  source.value=rows.some(r=>r.source===previous&&r.available!==null&&r.available>0)?previous:(rows.find(r=>r.available>0)?.source??rows[0].source)
  setSource()
 }
 function setSource(){const n=rows.find(r=>r.source===source.value)?.available;balance=n===null||n===undefined?null:BigInt(n)}
 source.onchange=()=>{setSource();amount.value='';paint()};amount.oninput=paint
 async function act(){
  if(busy)return;if(done||uncertain){d.close();return}
  busy=true;status.textContent='';paint();let submitted=false
  try{
   if(!check())throw Error('wallet_changed')
   if(balance===null){
    if(deposit){const [b,f]=await Promise.all([readDeposit(address),feeQuote()]);if(!check())throw Error('wallet_changed');quoteDeposit(f,1000000000000000000n);balance=b;fees=f;if(b<2000000n)status.textContent=t('当前 Arbitrum USDC 余额不足 2 USDC，无法充值。','Arbitrum USDC balance is below the 2 USDC minimum.','目前 Arbitrum USDC 餘額不足 2 USDC，無法充值。')}
    else await readWithdrawal()
    if(balance===null)throw Error('balance_unavailable')
    return
   }
   const raw=amount.value,v=units(raw);if(v<2000000n||v>balance)throw Error('insufficient')
   provider=await get();await ensureArbitrum(provider,address,check)
   const s=await sdk()
   if(deposit){
    const [fresh,f]=await Promise.all([arbitrumBalance(provider,address),feeQuote()]);const q=quoteDeposit(f,v),old=quoteDeposit(fees,v)
    balance=fresh;fees=f
    if(v>fresh)throw Error('insufficient')
    if(q.fee!==old.fee){status.textContent=t('费用已更新，请重新确认。','Fee updated. Confirm again.','費用已更新，請重新確認。');return}
    await assertWallet(provider,address,check)
    const nonce='0x'+Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
    const auth=makeDepositAuthorization(address,v,nonce)
    const sig=await provider.request({method:'eth_signTypedData_v4',params:[address,JSON.stringify(auth)]})
    await assertWallet(provider,address,check)
    if(Number(await provider.request({method:'eth_chainId'}))!==42161)throw Error('wrong_chain')
    const data=s.encodeFunctionData({abi:depositABI,functionName:'batchDepositForBurnWithAuth',args:depositArgs(auth,sig,q.fee)})
    const tx={from:address,to:EXTENSION,data,value:'0x0'}
    await provider.request({method:'eth_estimateGas',params:[tx]})
    await assertWallet(provider,address,check)
    if(Number(await provider.request({method:'eth_chainId'}))!==42161)throw Error('wrong_chain')
    submitted=true
    const hash=await provider.request({method:'eth_sendTransaction',params:[tx]})
    if(!/^0x[0-9a-f]{64}$/i.test(hash))throw Error('invalid_hash')
    receipt.href='https://arbiscan.io/tx/'+hash;receipt.textContent=t('查看链上交易','View transaction','查看鏈上交易');receipt.hidden=false
    status.textContent=t('充值交易已提交，等待跨链到账。','Deposit submitted. Awaiting cross-chain credit.','充值交易已提交，等待跨鏈到帳。')
   }else{
    const selected=source.value;await readWithdrawal()
    if(source.value!==selected||balance===null||v>balance)throw Error('insufficient')
    await assertWallet(provider,address,check)
    const wallet=providerWallet(provider,address),sign=wallet.signTypedData
    wallet.signTypedData=async params=>{await assertWallet(provider,address,check);const signature=await sign(params);await assertWallet(provider,address,check);submitted=true;return signature}
    const client=new s.ExchangeClient({transport:new s.HttpTransport(),wallet})
    const result=await client.sendToEvmWithData(withdrawalParams({address,amount:raw,source:selected}))
    if(result?.status!=='ok')throw Error('withdrawal_unconfirmed')
    status.textContent=t('提现请求已提交，等待跨链到账。','Withdrawal submitted. Awaiting cross-chain delivery.','提現請求已提交，等待跨鏈到帳。')
   }
   done=true;try{refresh()}catch{}
  }catch(e){
   if(submitted&&e?.code!==4001)uncertain=true
   status.textContent=errText(e)
  }finally{busy=false;paint()}
 }
 installModalPolicy(d,{canCancel:()=>!busy});d.addEventListener('close',()=>d.remove(),{once:true})
 d.showModal();paint()
 void act()
}

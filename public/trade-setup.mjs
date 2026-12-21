import {DEFAULT_AGENT_TTL,EXTENDED_AGENT_TTL,CHATS_AGENT_NAME} from './exchange-session.mjs'
import {referralState,bindReferral,REFERRAL_URL} from './hl-referral.mjs'
import {gt} from './wallet-growth.mjs'
import {builderUsable} from './hl-exchange.mjs'
import {installModalPolicy,modalCloseButton} from './modal-policy.mjs'
const same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase()

export function verifiedAgentExpiry(rows,{agent,expiresAt,name=CHATS_AGENT_NAME},now=Date.now()){
 return Array.isArray(rows)&&rows.some(r=>r?.name===name&&same(r.address,agent)&&Number.isSafeInteger(r.validUntil)&&r.validUntil>now&&r.validUntil<=expiresAt&&r.validUntil>=expiresAt-1000)
}
export function tradeAgentVerifier({api,signer,active}){
 const check=async()=>{if(!active()||!same((await signer.provider.request({method:'eth_accounts'}))?.[0],signer.address)||!active())throw Error('wallet_account_changed')}
 return async expected=>{
  for(let i=0;i<3;i++){
   await check()
   const rows=await api({type:'extraAgents',user:signer.address},true,true)
   await check()
   if(verifiedAgentExpiry(rows,expected))return true
   if(i<2)await new Promise(r=>setTimeout(r,650))
  }
  return false
 }
}
export async function readTradeFeeState({api,address,builder,readReferral=referralState}){
 const referral=Promise.resolve().then(()=>readReferral(address)).catch(()=> 'unknown')
 let fee='disabled'
 if(builder)try{
  const [equity,max]=await Promise.all([api({type:'clearinghouseState',user:builder.b},true,true),api({type:'maxBuilderFee',user:address,builder:builder.b},true,true)])
  if(!Number.isFinite(Number(equity?.marginSummary?.accountValue))||typeof max!=='number'||!Number.isFinite(max)||max<0)throw Error('fee_state_unavailable')
  const state=builderUsable({builderEquity:Number(equity?.marginSummary?.accountValue),approvedMax:max,builder})
  fee=!state.use?'unavailable':state.needsApproval?'approval':'approved'
 }catch{fee='unknown'}
 return {fee,referral:await referral}
}
// Both exchange actions remain independent. Only the user's explicit selections
// are executed. The current owner is checked before and after each signature.
export async function applyFeeSetup({session,signer,builder,maxFeeRate,api,active,approveFee,claimReferral,readReferral=referralState,bind=bindReferral,onStatus=()=>{}}){
 const ensure=async()=>{if(!active()||!same((await signer.provider.request({method:'eth_accounts'}))?.[0],signer.address)||!active())throw Error('wallet_account_changed')}
 await ensure()
 const result={fee:'skipped',referral:'skipped'}
 if(approveFee){
  if(!builder||maxFeeRate!==builder.f/1000+'%')throw Error('invalid_builder')
  const state=await readTradeFeeState({api,address:signer.address,builder,readReferral})
  await ensure()
  if(state.fee==='approved')result.fee='approved'
  else if(state.fee==='approval'){
   onStatus('fee')
   try{
    const response=await session.approveBuilder({builder,maxFeeRate})
    if(response?.status!=='ok')throw Error('builder_rejected')
    await ensure()
    const max=await api({type:'maxBuilderFee',user:signer.address,builder:builder.b},true,true)
    result.fee=typeof max==='number'&&Number.isFinite(max)&&max>=builder.f?'approved':'unconfirmed'
   }catch(e){await ensure();result.fee='unconfirmed'}
  }else result.fee=state.fee
 }
 if(claimReferral){
  await ensure()
  onStatus('referral')
  try{result.referral=await bind({provider:signer.provider,address:signer.address,active})}catch(e){await ensure();result.referral='unconfirmed'}
  await ensure()
 }
 return result
}
const h=(tag,props={},...children)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props)){if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(v!==false&&v!==null&&v!==undefined)e.setAttribute(k,v===true?'':v)}e.append(...children.filter(x=>x!==null&&x!==undefined));return e}
export async function openTradeSetup({t,signer,session,builder,maxFeeRate,api,active,confirm,onChange=()=>{}}){
 if(!active()||document.getElementById('trade-setup'))return
 const dialog=h('dialog',{id:'trade-setup',class:'hub-ask trade-setup','aria-label':t('交易授权')})
 const close=modalCloseButton(dialog,t('关闭弹窗')),status=h('p',{role:'status',class:'hub-note'})
 const agentStatus=h('p',{class:'hub-note'}),duration=h('select',{'aria-label':t('授权有效期')},h('option',{value:DEFAULT_AGENT_TTL},'8h'),h('option',{value:EXTENDED_AGENT_TTL},'24h'))
 const agent=h('button',{type:'button',class:'primary'},t('代理密钥授权'))
 const forget=h('button',{type:'button'},t('停止本页交易授权'))
 const manage=h('a',{href:'https://app.hyperliquid.xyz/API',target:'_blank',rel:'noopener noreferrer'},t('在 Hyperliquid 撤销交易授权'))
 const feeStatus=h('p',{class:'hub-note'}),refStatus=h('p',{class:'hub-note'})
 const fee=h('input',{type:'checkbox'}),ref=h('input',{type:'checkbox'})
 const apply=h('button',{type:'button',class:'primary'},t('确认所选授权'))
 const refresh=h('button',{type:'button'},t('刷新'))
 let busy=false,states={fee:'unknown',referral:'unknown'}
 const describe=x=>gt(({approved:'已确认',approval:'待授权',disabled:'未启用',unavailable:'暂不可用',unknown:'暂时无法核实，可重新检查。',eligible:'可尝试领取，最终以官方绑定结果为准。',bound:'已确认 CHATS 推荐关系',existing:'已有其他推荐人，不会覆盖。',inactive:'尚未激活，可通过官方邀请页开始。',uncertain:'需在官方页面确认资格。',ineligible:'此账户暂不支持绑定。',unconfirmed:'尚未确认',skipped:'跳过'})[x]??'尚未确认')
 const render=()=>{
  agentStatus.textContent=session.ready?t('有效期至')+' '+new Date(session.expiresAt).toLocaleString():t('未授权')
  if(session.agentAddress)agentStatus.textContent+=' · '+session.agentAddress
  feeStatus.textContent=describe(states.fee);refStatus.textContent=describe(states.referral)
  fee.disabled=busy||!active()||states.fee!=='approval';ref.disabled=busy||!active()||states.referral!=='eligible'
  if(states.fee!=='approval')fee.checked=false;if(states.referral!=='eligible')ref.checked=false
  apply.disabled=busy||!active()||!(fee.checked||ref.checked)
  agent.disabled=forget.disabled=duration.disabled=refresh.disabled=busy||!active()
  close.disabled=busy
 }
 const read=async()=>{states=await readTradeFeeState({api,address:signer.address,builder});render()}
 const run=async fn=>{if(busy||!active())return;busy=true;render();try{await fn()}catch(e){status.textContent=t('操作失败，请重试。')+' · '+String(e.message??'').slice(0,100)}finally{busy=false;render();onChange()}}
 fee.onchange=ref.onchange=()=>render()
 const check=async()=>{if(!active()||!same((await signer.provider.request({method:'eth_accounts'}))?.[0],signer.address)||!active())throw Error('wallet_account_changed')}
 agent.onclick=()=>void run(async()=>{
  await check();const ttlMs=Number(duration.value)
  status.textContent=t('请在钱包中确认交易授权。')
  const verify=tradeAgentVerifier({api,signer,active})
  await session.approveAgent({ttlMs,verify});await check();status.textContent=t('已确认')
 })
 forget.onclick=()=>void run(async()=>{
  if(await confirm(t('停止本页交易授权？交易所端授权仍需在 Hyperliquid 撤销。'))){session.forget();if(session.ready)throw Error('local_revoke_failed');status.textContent=t('本页交易授权已停止。')}
 })
 apply.onclick=()=>{const approveFee=fee.checked,claimReferral=ref.checked;void run(async()=>{
  const result=await applyFeeSetup({session,signer,builder,maxFeeRate,api,active,approveFee,claimReferral,onStatus:step=>{status.textContent=t(step==='fee'?'请在钱包中批准构建者费用上限…':'请在钱包中确认推荐关系签名。')}})
  await read();status.textContent=t('构建者费用授权')+' · '+describe(result.fee)+' / '+t('邀请码')+' CHATS · '+describe(result.referral)
 })}
 refresh.onclick=()=>void run(read)
 dialog.append(h('div',{class:'modal-head'},h('h3',{},t('交易授权')),close),h('p',{class:'hub-note trade-setup-address'},signer.address),
  h('section',{},h('h4',{},t('代理密钥授权')),agentStatus,h('label',{},t('授权有效期'),duration),h('p',{class:'hub-note'},t('默认 8 小时，可选 24 小时；密钥仅保存在页面内存中。刷新或关闭页面后需重新授权。')),h('div',{class:'hub-actions'},agent,forget),manage),
  h('section',{},h('h4',{},t('构建者费用授权')),h('label',{},fee,t('构建者费用上限')+' '+(maxFeeRate??'—')),feeStatus,builder?h('p',{class:'hub-note trade-setup-address'},builder.b):null,
   h('label',{},ref,t('邀请码')+' CHATS'),refStatus,h('p',{class:'hub-note'},t('邀请码 CHATS：确认后将 Chats 设为您的 Hyperliquid 推荐人，Chats 可获得官方推荐奖励。推荐关系不可随意更改；无需付款或交易授权。')),h('a',{href:REFERRAL_URL,target:'_blank',rel:'noopener noreferrer'},t('前往 Hyperliquid 官方邀请页')),h('p',{class:'hub-note'},t('费用授权与推荐关系独立选择，需分别签名；此页授权可跳过，下单仍走现有确认流程。')),h('div',{class:'hub-actions'},apply,refresh)),status)
 installModalPolicy(dialog,{canCancel:()=>!busy});dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();render();await run(read)
}

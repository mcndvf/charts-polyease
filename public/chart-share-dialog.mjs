import {renderShareOptions,chartShareFile,sharePayload,supportsFileShare,xIntent} from './chart-share.mjs'
import {freezePortfolioShare,portfolioShareCard,portfolioSharePalette,renderPortfolioCard} from './portfolio-share.mjs'
import {installModalPolicy,dismissModal} from './modal-policy.mjs'

// Web Intent accepts text, not binary attachments. Copy the actual PNG
// before opening X so the user only needs to paste in the native composer.
function copyChartImage(file){
 if(!navigator.clipboard?.write||typeof ClipboardItem!=='function')return Promise.reject(Error('clipboard_unavailable'))
 try{return navigator.clipboard.write([new ClipboardItem({'image/png':file})])}catch(e){return Promise.reject(e)}
}

export function createChartShareDialog({t:uiText,mobileWorkspace}){
 const $=id=>document.getElementById('chart-share-'+id)
 const d=$('dialog'),preview=$('preview'),input=$('text'),status=$('status')
 const save=$('save'),native=$('native'),copy=$('copy'),open=$('open'),confirm=$('confirm'),cancel=$('cancel'),instructions=$('instructions')
 const markers=$('markers'),amounts=$('amounts'),chartOptions=markers.closest('.chart-share-options')
 let shareObjectUrl=null,extraOptions=null,controls=[],pendingPortfolio=null
 const clearPreview=()=>{
  if(shareObjectUrl)URL.revokeObjectURL(shareObjectUrl)
  shareObjectUrl=null;preview.removeAttribute('src');save.removeAttribute('href');open.removeAttribute('href')
 }
 const clearOptions=()=>{
  for(const {el} of controls){el.checked=false;el.onchange=null}
  controls=[];extraOptions?.remove();extraOptions=null
 }
 const reset=()=>{
  pendingPortfolio=null;clearOptions();clearPreview();input.value='';input.oninput=null;input.readOnly=false
  for(const el of [confirm,native,copy,cancel])el.onclick=null
 }
 d.addEventListener('close',()=>{if(!d.open)reset()})

 function show(filename,options,render){
  controls=options
  const mobile=mobileWorkspace()
  let file=null,locked=false,generatedText=''
  const lock=value=>{locked=value;for(const {el,enabled} of controls)el.disabled=locked||!enabled}
  const fallback=message=>{
   instructions.hidden=true;confirm.hidden=true;cancel.hidden=false
   save.hidden=false;open.hidden=false;native.hidden=!mobile||!supportsFileShare(navigator,file)
   copy.hidden=!(navigator.clipboard?.write&&typeof ClipboardItem==='function')
   status.textContent=uiText(message)
  }
  const refresh=()=>{
   // Drop the previous file and intent before encoding. If an opt-out fails
   // to repaint, even a previously prepared private image must be unreachable.
   const previousDraft=file?input.value:null
   clearPreview();file=null
   input.value='';input.oninput=null;input.readOnly=false
   confirm.disabled=true;save.hidden=open.hidden=native.hidden=copy.hidden=instructions.hidden=true
   confirm.hidden=false;cancel.hidden=false
   try{
    const {canvas,text,blocked}=render(previousDraft)
    const next=chartShareFile(canvas,filename)
    shareObjectUrl=URL.createObjectURL(next);preview.src=shareObjectUrl
    input.value=generatedText=text
    if(blocked){input.readOnly=true;status.textContent=blocked;return}
    file=next;save.href=shareObjectUrl;save.download=file.name
    open.href=xIntent(text);input.oninput=()=>open.href=xIntent(input.value)
    confirm.disabled=false;instructions.hidden=false;status.textContent=''
    save.hidden=open.hidden=!mobile;native.hidden=!mobile||!supportsFileShare(navigator,file)
   }catch{status.textContent=uiText('生成分享图片失败，请重试。')}
  }
  for(const {el,initial,onChange} of controls){el.checked=initial===true;el.onchange=()=>{onChange?.();refresh()}}
  lock(false);refresh()
  native.onclick=()=>{
   const current=shareObjectUrl
   if(!file)return
   try{navigator.share(sharePayload(file,input.value)).then(()=>{if(d.open&&shareObjectUrl===current)d.close()}).catch(e=>{if(d.open&&shareObjectUrl===current&&e.name!=='AbortError')fallback('无法打开系统分享，请保存图片后发布。')})}catch{fallback('无法打开系统分享，请保存图片后发布。')}
  }
  copy.onclick=async()=>{if(!file)return;const current=shareObjectUrl;try{await copyChartImage(file);if(d.open&&shareObjectUrl===current)status.textContent=uiText('图片已复制，请在 X 发帖框粘贴。')}catch{if(d.open&&shareObjectUrl===current)status.textContent=uiText('复制失败，请保存图片后上传。')}}
  cancel.onclick=()=>dismissModal(d)
  confirm.onclick=()=>{
   if(!file)return
   confirm.disabled=true;lock(true)
   const current=shareObjectUrl,draft=input.value
   copyChartImage(file).then(()=>{
    if(!d.open||shareObjectUrl!==current)return
    let tab
    try{tab=window.open('about:blank','_blank');if(tab){tab.opener=null;tab.location.replace(xIntent(draft));d.close();return}}catch{tab?.close()}
    lock(false);fallback('图片已复制，请点击打开 X 后粘贴。')
   },()=>{if(d.open&&shareObjectUrl===current){lock(false);fallback('复制失败，请保存图片后上传。')}})
  }
  d.querySelector('button[value=cancel]').onclick=e=>{e.preventDefault();dismissModal(d)}
  if(!d.open){installModalPolicy(d);d.showModal()}
  // Never overwrite a user's edited, already shareable amount-only draft.
  return ()=>{if(!d.open||locked||file&&input.value!==generatedText)return false;lock(false);refresh();return true}
 }

 function showChartShare(base,overlays,filename,text,colors){
  reset();chartOptions.hidden=!overlays
  const labels={buy:uiText('买入'),sell:uiText('卖出'),tradeValue:uiText('成交金额'),notional:uiText('持仓名义'),pnl:uiText('未实现盈亏')}
  const options=[{el:markers,enabled:!!overlays?.markers.length},{el:amounts,enabled:!!(overlays?.markers.length||overlays?.position)}]
  show(filename,options,previousDraft=>({
   canvas:overlays?renderShareOptions(base,overlays,{markers:markers.checked,amounts:amounts.checked,palette:colors,labels}):base.canvas,
   text:previousDraft??text
  }))
 }

 showChartShare.portfolio=inputSnapshot=>{
  reset();chartOptions.hidden=true
  let snapshot=freezePortfolioShare(inputSnapshot)
  const palette=portfolioSharePalette(),owner=inputSnapshot.owner
  const locale=document.documentElement.lang||'en'
  extraOptions=document.createElement('div');extraOptions.className='chart-share-options'
  chartOptions.after(extraOptions)
  function option(key,label,enabled,group=extraOptions){
   const el=document.createElement('input'),wrap=document.createElement('label')
   el.type='checkbox';el.dataset.portfolioShare=key;wrap.append(el,label);group.append(wrap)
   return {el,enabled,wrap}
  }
  let measure=snapshot.measure
  const metricGroup=document.createElement('div');metricGroup.className='chart-share-options';metricGroup.style.cssText='flex-basis:100%;margin:0';metricGroup.setAttribute('role','radiogroup');metricGroup.setAttribute('aria-label',uiText('图表'));extraOptions.append(metricGroup)
  const selectors=['pnl','equity','roi'].map(key=>{
   const entry=option('metric-'+key,key==='roi'?'ROI':uiText(key==='pnl'?'净盈亏':'权益'),true,metricGroup)
   entry.el.type='radio';entry.el.name='portfolio-share-metric';entry.el.value=key
   entry.initial=key===measure
   entry.onChange=()=>{if(entry.el.checked)measure=key}
   return entry
  })
  const amount=option('amount',uiText('显示金额')+' · '+uiText('净盈亏'),snapshot.pnl!==null)
  const equity=option('equity',uiText('显示金额')+' · '+uiText('权益'),snapshot.equity!==null)
  const address=option('address',uiText('钱包')+' (0x…)',!!snapshot.address)
  const repaint=show('CHATS-portfolio-'+snapshot.period+'.png',[...selectors,amount,equity,address],()=>{
   amount.wrap.style.display=measure==='pnl'?'':'none';equity.wrap.style.display=measure==='equity'?'':'none'
   const card=portfolioShareCard(snapshot,{measure,amount:amount.el.checked,equity:equity.el.checked,address:address.el.checked},uiText,locale)
   const syncing=measure==='roi'&&snapshot.roi===null&&snapshot.ledgerPending
   const hidden=measure==='pnl'&&!amount.el.checked||measure==='equity'&&!equity.el.checked
   const blocked=card.shareable?null:hidden?(locale.startsWith('zh')?'勾选对应的“显示金额”后即可分享此曲线。':'Enable the corresponding amount to share this curve.'):syncing?(locale.startsWith('zh')?'资金流水同步中，收益率就绪后将自动更新分享预览。':'Cash flows syncing. The share preview updates when ROI is ready.'):(measure==='roi'?'ROI':uiText(measure==='pnl'?'净盈亏':'权益'))+' · '+uiText('Unavailable')
   return {canvas:renderPortfolioCard(card,palette),text:card.text,blocked}
  })
  if(snapshot.roi===null)pendingPortfolio=next=>{
   if(!d.open||!owner||next?.owner!==owner||next.period!==snapshot.period||next.scope!==snapshot.scope||next.address!==snapshot.address||!Number.isFinite(next.roi))return
   const previous=snapshot
   snapshot=freezePortfolioShare(next)
   amount.enabled=snapshot.pnl!==null;equity.enabled=snapshot.equity!==null
   if(!repaint()){snapshot=previous;amount.enabled=snapshot.pnl!==null;equity.enabled=snapshot.equity!==null;return}
   pendingPortfolio=null
  }
 }
 showChartShare.updatePortfolio=next=>pendingPortfolio?.(next)
 return showChartShare
}

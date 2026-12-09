import {renderShareOptions,chartShareFile,sharePayload,supportsFileShare,xIntent} from './chart-share.mjs'
import {freezePortfolioShare,portfolioShareCard,portfolioSharePalette,renderPortfolioCard} from './portfolio-share.mjs'
import {tradePnlCard,renderTradePnlCard} from './trade-pnl-share.mjs?v=trade-pnl-visual-20261209'
import {installModalPolicy,dismissModal} from './modal-policy.mjs'

function copyChartImage(file){
 if(!navigator.clipboard?.write||typeof ClipboardItem!=='function')return Promise.reject(Error('clipboard_unavailable'))
 try{return navigator.clipboard.write([new ClipboardItem({'image/png':file})])}catch(e){return Promise.reject(e)}
}

export function createChartShareDialog({t:uiText,mobileWorkspace}){
 const $=id=>document.getElementById('chart-share-'+id)
 const d=$('dialog'),preview=$('preview'),input=$('text'),status=$('status')
 const save=$('save'),native=$('native'),copy=$('copy'),open=$('open'),link=$('link'),linkValue=$('link-value'),cancel=$('cancel'),instructions=$('instructions')
 const markers=$('markers'),amounts=$('amounts'),chartOptions=markers.closest('.chart-share-options')
 let shareObjectUrl=null,extraOptions=null,controls=[],pendingPortfolio=null
 const clearPreview=()=>{
  if(shareObjectUrl)URL.revokeObjectURL(shareObjectUrl)
  shareObjectUrl=null;preview.removeAttribute('src');save.removeAttribute('href');open.removeAttribute('href')
  linkValue.value='';linkValue.hidden=true
 }
 const clearOptions=()=>{
  for(const {el} of controls){el.checked=false;el.onchange=null}
  controls=[];extraOptions?.remove();extraOptions=null
 }
 const reset=()=>{
  pendingPortfolio=null;clearOptions();clearPreview();input.value='';input.oninput=null;input.readOnly=false
  for(const el of [link,native,copy,cancel])el.onclick=null
 }
 d.addEventListener('close',()=>{if(!d.open)reset()})

 function show(filename,options,render){
  controls=options
  let file=null,url='',generatedText='',shareFile=false
  const isCurrent=current=>d.open&&shareObjectUrl===current
  const refresh=()=>{
   // Revoke the old image before repainting a privacy option, even if encoding fails.
   const previous=file?input.value:null
   clearPreview();file=null;url=''
   input.value='';input.oninput=null;input.readOnly=true
   copy.disabled=link.disabled=true
   save.hidden=open.hidden=native.hidden=instructions.hidden=true
   try{
    const result=render()
    const next=chartShareFile(result.canvas,filename)
    shareObjectUrl=URL.createObjectURL(next);preview.src=shareObjectUrl
    // Retain user edits when the generated caption is unchanged, or when an
    // intact generated block can be replaced without retaining opted-out data.
    input.value=previous===null||result.blocked?result.text:
     result.text===generatedText?previous:
     generatedText&&previous.includes(generatedText)?previous.replace(generatedText,()=>result.text):result.text
    generatedText=result.text
    if(result.blocked){status.textContent=result.blocked;return}
    file=next;url=result.url
    save.href=shareObjectUrl;save.download=file.name
    open.href=xIntent(input.value);input.oninput=()=>open.href=xIntent(input.value)
    input.readOnly=false;copy.disabled=false;link.disabled=!url
    save.hidden=open.hidden=instructions.hidden=false
    shareFile=supportsFileShare(navigator,file)
    native.hidden=typeof navigator.share!=='function'
    native.textContent=uiText(shareFile?'系统分享':'分享文字和链接')
    instructions.textContent=uiText(mobileWorkspace()?'复制图片后，长按发帖框粘贴，或添加已保存的图片。':'复制图片后，在发帖框按 ⌘V（Mac）或 Ctrl+V 粘贴，或添加已保存的图片。')
    status.textContent=''
   }catch{status.textContent=uiText('生成分享图片失败，请重试。')}
  }
  for(const {el,enabled,initial,onChange} of controls){
   el.disabled=!enabled;el.checked=enabled&&initial===true
   el.onchange=()=>{onChange?.();refresh()}
  }
  refresh()
  native.onclick=async()=>{
   if(!file)return
   const current=shareObjectUrl
   const payload=shareFile?sharePayload(file,input.value):{text:input.value}
   if(!shareFile&&url&&!input.value.includes(url))payload.url=url
   try{await navigator.share(payload);if(isCurrent(current))d.close()}
   catch(e){if(isCurrent(current)&&e.name!=='AbortError')status.textContent=uiText('无法打开系统分享，请保存图片后发布。')}
  }
  copy.onclick=async()=>{
   if(!file)return
   const current=shareObjectUrl
   status.textContent=''
   try{await copyChartImage(file);if(isCurrent(current))status.textContent=uiText('已复制')}
   catch{if(isCurrent(current))status.textContent=uiText('复制失败，请保存图片后上传。')}
  }
  link.onclick=async()=>{
   if(!file||!url)return
   const current=shareObjectUrl
   status.textContent=''
   try{await navigator.clipboard.writeText(url);if(isCurrent(current))status.textContent=uiText('已复制')}
   catch{if(isCurrent(current)){
    linkValue.value=url;linkValue.hidden=false;linkValue.focus();linkValue.select()
    status.textContent=uiText('请手动复制选中的链接。')
   }}
  }
  cancel.onclick=()=>dismissModal(d)
  d.querySelector('button[value=cancel]').onclick=e=>{e.preventDefault();dismissModal(d)}
  if(!d.open){installModalPolicy(d);d.showModal()}
  // Never overwrite a user's edited, already shareable amount-only draft.
  return ()=>{
   if(!d.open||file&&input.value!==generatedText)return false
   for(const {el,enabled} of controls)el.disabled=!enabled
   refresh();return true
  }
 }

 function showChartShare(base,overlays,filename,text,colors,{url,markers:showMarkers=false}={}){
  reset();chartOptions.hidden=!overlays
  const labels={buy:uiText('买入'),sell:uiText('卖出'),tradeValue:uiText('成交金额'),notional:uiText('持仓名义'),pnl:uiText('未实现盈亏')}
  const options=[{el:markers,enabled:!!overlays?.markers.length,initial:showMarkers},{el:amounts,enabled:!!(overlays?.markers.length||overlays?.position)}]
  show(filename,options,()=>({
   canvas:overlays?renderShareOptions(base,overlays,{markers:markers.checked,amounts:amounts.checked,palette:colors,labels}):base.canvas,
   text,url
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
   const blocked=card.shareable?null:syncing?uiText('同步中'):(measure==='roi'?'ROI':uiText(measure==='pnl'?'净盈亏':'权益'))+' · '+uiText('Unavailable')
   return {canvas:renderPortfolioCard(card,palette),text:card.text,url:card.url,blocked}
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
 showChartShare.tradePnl=snapshot=>{
  if(!snapshot)return
  reset();chartOptions.hidden=true
  extraOptions=document.createElement('div');extraOptions.className='chart-share-options';chartOptions.after(extraOptions)
  const option=(key,label,enabled,initial=false)=>{
   const el=document.createElement('input'),wrap=document.createElement('label')
   el.type='checkbox';el.dataset.tradePnlShare=key;wrap.append(el,label);extraOptions.append(wrap)
   return {el,enabled,initial}
  }
  // Clicking a net-PNL share is itself a deliberate choice of the amount.
  // Keep account identity and position size private unless explicitly enabled.
  const amount=option('amount',uiText('显示金额'),true,snapshot.roe===null)
  const address=option('address',uiText('钱包')+' (0x…)',!!snapshot.address)
  const size=option('size',uiText(snapshot.kind==='fill'?'数量':'持仓数量'),Number.isFinite(snapshot.size))
  const palette=portfolioSharePalette(),locale=document.documentElement.lang||'en'
  show('CHATS-trade-pnl.png',[amount,address,size],()=>{
   const card=tradePnlCard(snapshot,{amount:amount.el.checked,address:address.el.checked,size:size.el.checked},uiText,locale)
   return {canvas:renderTradePnlCard(card,palette),text:card.text,url:card.url,blocked:card.shareable?null:uiText('显示金额')}
  })
 }
 showChartShare.updatePortfolio=next=>pendingPortfolio?.(next)
 return showChartShare
}

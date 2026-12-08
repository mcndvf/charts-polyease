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
 let shareObjectUrl=null,extraOptions=null,controls=[]
 const clearPreview=()=>{
  if(shareObjectUrl)URL.revokeObjectURL(shareObjectUrl)
  shareObjectUrl=null;preview.removeAttribute('src');save.removeAttribute('href');open.removeAttribute('href')
 }
 const clearOptions=()=>{
  for(const {el} of controls){el.checked=false;el.onchange=null}
  controls=[];extraOptions?.remove();extraOptions=null
 }
 const reset=()=>{
  clearOptions();clearPreview();input.value='';input.oninput=null
  for(const el of [confirm,native,copy,cancel])el.onclick=null
 }
 d.addEventListener('close',()=>{if(!d.open)reset()})

 function show(filename,options,render){
  controls=options
  const mobile=mobileWorkspace()
  let file=null
  const lock=locked=>{for(const {el,enabled} of controls)el.disabled=locked||!enabled}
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
   input.value='';input.oninput=null
   confirm.disabled=true;save.hidden=open.hidden=native.hidden=copy.hidden=instructions.hidden=true
   confirm.hidden=false;cancel.hidden=false
   try{
    const {canvas,text,blocked}=render(previousDraft)
    const next=chartShareFile(canvas,filename)
    shareObjectUrl=URL.createObjectURL(next);preview.src=shareObjectUrl
    input.value=text
    if(blocked){status.textContent=blocked;return}
    file=next;save.href=shareObjectUrl;save.download=file.name
    open.href=xIntent(text);input.oninput=()=>open.href=xIntent(input.value)
    confirm.disabled=false;instructions.hidden=false;status.textContent=''
    save.hidden=open.hidden=!mobile;native.hidden=!mobile||!supportsFileShare(navigator,file)
   }catch{status.textContent=uiText('生成分享图片失败，请重试。')}
  }
  for(const {el} of controls){el.checked=false;el.onchange=refresh}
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
  const snapshot=freezePortfolioShare(inputSnapshot),palette=portfolioSharePalette()
  const locale=document.documentElement.lang||'en'
  extraOptions=document.createElement('div');extraOptions.className='chart-share-options'
  chartOptions.after(extraOptions)
  function option(key,label,enabled){
   const el=document.createElement('input'),wrap=document.createElement('label')
   el.type='checkbox';el.dataset.portfolioShare=key;wrap.append(el,label);extraOptions.append(wrap)
   return {el,enabled}
  }
  const amount=option('amount',uiText('显示金额')+' · '+uiText('净盈亏'),snapshot.pnl!==null)
  const equity=option('equity',uiText('权益'),snapshot.equity!==null)
  const address=option('address',uiText('钱包')+' (0x…)',!!snapshot.address)
  show('CHATS-portfolio-'+snapshot.period+'.png',[amount,equity,address],()=>{
   const card=portfolioShareCard(snapshot,{amount:amount.el.checked,equity:equity.el.checked,address:address.el.checked},uiText,locale)
   const unavailable='ROI · '+uiText('Unavailable')
   const blocked=card.shareable?null:snapshot.pnl===null?unavailable:unavailable+' · '+(locale.startsWith('zh')?'勾选“'+uiText('显示金额')+'”即可分享净盈亏，或同步完成后重新打开分享。':'Select “'+uiText('显示金额')+'” to share net P&L, or reopen after the return has synced.')
   return {canvas:renderPortfolioCard(card,palette),text:card.text,blocked}
  })
 }
 return showChartShare
}

import {renderShareOptions,chartShareFile,sharePayload,supportsFileShare,xIntent} from './chart-share.mjs'
import {installModalPolicy,dismissModal} from './modal-policy.mjs'
// Sharing is user initiated. The OS chooses the installed app; a web intent
// cannot attach a local PNG, so non-supporting browsers get a real file.

// Web Intent accepts text, not binary attachments. Copy the actual PNG
// before opening X so the user only needs to paste in the native composer.
function copyChartImage(file){
 if(!navigator.clipboard?.write||typeof ClipboardItem!=='function')return Promise.reject(Error('clipboard_unavailable'))
 try{return navigator.clipboard.write([new ClipboardItem({'image/png':file})])}catch(e){return Promise.reject(e)}
}
export function createChartShareDialog({t:uiText,mobileWorkspace}){
 let shareObjectUrl=null
 const $=id=>document.getElementById(id)
 function showChartShare(base,overlays,filename,text,colors){
 const d=$('chart-share-dialog'),preview=$('chart-share-preview'),input=$('chart-share-text'),status=$('chart-share-status')
 const save=$('chart-share-save'),native=$('chart-share-native'),copy=$('chart-share-copy'),open=$('chart-share-open'),confirm=$('chart-share-confirm'),cancel=$('chart-share-cancel'),instructions=$('chart-share-instructions')
 const markers=$('chart-share-markers'),amounts=$('chart-share-amounts'),mobile=mobileWorkspace()
 let file=null
 const labels={buy:uiText('买入'),sell:uiText('卖出'),tradeValue:uiText('成交金额'),notional:uiText('持仓名义'),pnl:uiText('未实现盈亏')}
 const setFile=()=>{
  const canvas=overlays?renderShareOptions(base,overlays,{markers:markers.checked,amounts:amounts.checked,palette:colors,labels}):base.canvas
  const next=chartShareFile(canvas,filename),url=URL.createObjectURL(next)
  if(shareObjectUrl)URL.revokeObjectURL(shareObjectUrl)
  file=next;shareObjectUrl=url;preview.src=url;save.href=url;save.download=file.name
  native.hidden=!mobile||!supportsFileShare(navigator,file)
 }
 const fallback=message=>{
  instructions.hidden=true;confirm.hidden=true;cancel.hidden=false
  save.hidden=false;open.hidden=false;native.hidden=!mobile||!supportsFileShare(navigator,file)
  copy.hidden=!(navigator.clipboard?.write&&typeof ClipboardItem==='function')
  status.textContent=uiText(message)
 }
 const initial=()=>{
  instructions.hidden=false;confirm.hidden=false;cancel.hidden=false;confirm.disabled=false
  save.hidden=!mobile;open.hidden=!mobile;copy.hidden=true
  status.textContent=''
 }
 markers.checked=amounts.checked=false
 markers.closest('.chart-share-options').hidden=!overlays
 markers.disabled=!overlays?.markers.length;amounts.disabled=!overlays?.markers.length&&!overlays?.position
 input.value=text;open.href=xIntent(text);input.oninput=()=>open.href=xIntent(input.value)
 initial();setFile()
 markers.onchange=amounts.onchange=()=>{
  try{setFile();initial()}catch{markers.checked=amounts.checked=false;try{setFile()}catch{file=null;confirm.disabled=true;native.hidden=save.hidden=copy.hidden=open.hidden=true}status.textContent=uiText('生成分享图片失败，请重试。')}
 }
 native.onclick=()=>{
  const current=shareObjectUrl
  if(!file)return
  try{navigator.share(sharePayload(file,input.value)).then(()=>{if(d.open&&shareObjectUrl===current)d.close()}).catch(e=>{if(d.open&&shareObjectUrl===current&&e.name!=='AbortError')fallback('无法打开系统分享，请保存图片后发布。')})}catch{fallback('无法打开系统分享，请保存图片后发布。')}
 }
 copy.onclick=async()=>{const current=shareObjectUrl;try{await copyChartImage(file);if(d.open&&shareObjectUrl===current)status.textContent=uiText('图片已复制，请在 X 发帖框粘贴。')}catch{if(d.open&&shareObjectUrl===current)status.textContent=uiText('复制失败，请保存图片后上传。')}}
 cancel.onclick=()=>dismissModal(d)
 confirm.onclick=()=>{
  if(!file)return
  confirm.disabled=true;markers.disabled=amounts.disabled=true
  const current=shareObjectUrl,draft=input.value
  const unlock=()=>{markers.disabled=!overlays?.markers.length;amounts.disabled=!overlays?.markers.length&&!overlays?.position}
  copyChartImage(file).then(()=>{
   if(!d.open||shareObjectUrl!==current)return
   let tab
   try{tab=window.open('about:blank','_blank');if(tab){tab.opener=null;tab.location.replace(xIntent(draft));d.close();return}}catch{tab?.close()}
   unlock();fallback('图片已复制，请点击打开 X 后粘贴。')
  },()=>{if(d.open&&shareObjectUrl===current){unlock();fallback('复制失败，请保存图片后上传。')}})
 }
 d.querySelector('button[value=cancel]').onclick=e=>{e.preventDefault();dismissModal(d)};if(!d.open){installModalPolicy(d);d.showModal()}
}
$('chart-share-dialog').addEventListener('close',()=>{
 if(shareObjectUrl){URL.revokeObjectURL(shareObjectUrl);shareObjectUrl=null}
 $('chart-share-preview').removeAttribute('src');$('chart-share-save').removeAttribute('href')
 for(const id of ['chart-share-markers','chart-share-amounts']){$(id).checked=false;$(id).onchange=null}
 for(const id of ['chart-share-confirm','chart-share-native','chart-share-copy','chart-share-cancel'])$(id).onclick=null
})
 return showChartShare
}

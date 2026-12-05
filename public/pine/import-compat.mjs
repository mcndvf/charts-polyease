import {installModalPolicy,modalHeading,dismissModal} from '../modal-policy.mjs'
import {searchMarkets} from '../market-catalog.mjs'
// Shared source preparation, with explicit confirmation at the UI boundary.
import {preparePineSource} from '../migrate/pine.mjs'
import {migrationCandidates,migrationProvider} from '../migrate/core.mjs'
import {market} from '../market.mjs'
import {pineText,pineSourceProblem,suggestPineMode,pineDeclaration} from './ux.mjs'
import {probePineCompatibility} from './client.mjs'
import {resolveLocalPineLibraries} from './dependencies.mjs'
import {pineUsage,usageError} from '../indicator-usage.mjs'
export {preparePineSource}
const l=(en,zh,tw=zh)=>pineText(zh,tw,en)
export function compatibilityRepair(original,prepared,mode,selected){
 return original!==prepared.source||mode!==selected||prepared.appliedInputs?.length>0
}
export function repairUsage(setting,event,error){
 pineUsage(setting,'repair_'+event,{...(event==='failure'?{error:usageError(error,error?.pineExecution,error?.pineStage)}:{})})
}
// A changed target is a cancelled editor operation, never a failed script.
export function requirePineChartContext(current){
 if(!current())throw Object.assign(Error(pineText('图表已切换，本次 Pine 执行已取消，请在目标图表重新打开脚本。','圖表已切換，本次 Pine 執行已取消，請在目標圖表重新開啟程式。','Chart changed. This Pine run was cancelled; reopen the script on the target chart.')),{cancelled:true})
}
// The standard dependency parser can reject a script before its worker
// starts. Retry only that exact capability failure, using the same historical
// Resin path as a standard worker rejection. Never retry a data/feed failure.
export async function recoverStandardContextFailure(setting,error,{execute,confirm,checkCurrent=()=>{},cancelled=e=>!!e?.cancelled}){
 if(!['indicator','strategy'].includes(setting.mode)||error?.message!=='Unsupported or invalid Pine subset syntax'||setting.source.length>65536)throw error
 if(setting.auto&&!await confirm())throw error
 checkCurrent()
 const previous={mode:setting.mode,auto:setting.auto}
 setting.mode='resin-history';delete setting.auto
 let passed=false
 try{
  const execution=await execute()
  checkCurrent()
  if(execution?.result?.execution!=='passed')throw error
  passed=true;return execution
 }catch(e){if(cancelled(e))throw e;throw error}
 finally{if(!passed){setting.mode=previous.mode;if(previous.auto!==undefined)setting.auto=previous.auto}}
}
export function verifyPreparedResult(result){
 if(result.execution!=='passed')throw Object.assign(Error(result.error??result.execution),{pineExecution:result.execution,pineStage:result.stage})
 return result
}
export async function prepareImportedPine(original,{catalog=[],nativeSymbols=[],inputValues,choose,mode,autoMode=false,libraries=[],probe=probePineCompatibility}={}){
 const opts={catalog,nativeSymbols,inputValues}
 let result=preparePineSource(original,opts)
 if(result.unresolved.length){
  if(!choose)throw Error('Missing verified market context: '+result.unresolved.join(', '))
  const selected=await choose(result.unresolved,catalog)
  if(!selected)throw Object.assign(Error('Pine mapping cancelled'),{cancelled:true})
  result=preparePineSource(original,{...opts,selections:selected})
  if(result.unresolved.length)throw Error('Missing verified market context: '+result.unresolved.join(', '))
 }
 const inferred=suggestPineMode(result.source)
 let selected=mode??inferred
 // The script's own declaration decides indicator versus strategy; a mode
 // picked for the other kind is corrected instead of rejected.
 const declaration=pineDeclaration(result.source)
 if(declaration==='strategy'&&['indicator','alert-replay'].includes(selected))selected='strategy'
 else if(declaration==='indicator'&&['strategy','advanced-strategy'].includes(selected))selected='indicator'
 if(autoMode&&['indicator','strategy','resin-history'].includes(selected)){
  const packs=resolveLocalPineLibraries(result.source,libraries)
  const recommendation=await probe(result.source,{libraries:packs}).catch(()=>null)
  selected=recommendation?.recommended??(result.source.length>16384?'resin-history':inferred)
 }else if(['indicator','strategy'].includes(selected)){
  // A chosen standard mode is only a starting point: when the standard engine
  // cannot run the script and Resin can, run it in Resin (never the reverse).
  const packs=resolveLocalPineLibraries(result.source,libraries)
  const recommendation=await probe(result.source,{libraries:packs}).catch(()=>null)
  if(recommendation?.recommended==='resin-history'||!recommendation?.recommended&&result.source.length>16384)selected='resin-history'
 }
 const problem=pineSourceProblem(result.source,selected)
 if(problem)throw Object.assign(Error(problem.message),{category:problem.kind,preflight:problem.reason,pineStage:'preflight'})
 return {...result,mode:selected,repaired:compatibilityRepair(original,result,mode,selected)}
}
// Actual candidate data only; no fabricated venue, product, or source.
export function confirmPineMarkets(symbols,catalog,{failed=[],retry}={}){
 if(typeof document==='undefined')return Promise.resolve(null)
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog'),form=document.createElement('form')
  dialog.className='pine-mapping-dialog';dialog.style.cssText='max-width:min(680px,94vw);max-height:88vh;overflow:auto'
  form.method='dialog'
  const text=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e}
  form.append(modalHeading(dialog,text('h3',l('Confirm Pine market mappings','确认 Pine 市场映射','確認 Pine 市場映射')),l('Close','关闭弹窗','關閉彈窗')),text('p',l('Choose a verified market for each reference. Different venues or products may change the calculation. Nothing is substituted automatically.','请逐项选择已验证市场。不同交易所或产品可能改变计算结果，不会自动替换。','請逐項選擇已驗證市場。不同交易所或產品可能改變計算結果，不會自動替換。')))
  if(!catalog.length)form.append(text('p',l('No compatible market in the available data. Load the required market data before running.','现有数据没有可用的兼容市场，请先加载所需行情。','現有資料沒有可用的相容市場，請先載入所需行情。')))
  const fields=[]
  for(const symbol of symbols){
   const row=text('div',''),search=document.createElement('input'),select=document.createElement('select'),label=text('label',symbol+' ')
   search.type='search';search.placeholder=l('Search verified markets','搜索已验证市场','搜尋已驗證市場');search.setAttribute('aria-label',symbol+' '+search.placeholder)
   select.setAttribute('aria-label',symbol)
   const candidates=()=>{const q=search.value.trim().toUpperCase(),ids=q?searchMarkets(catalog,{query:q}).slice(0,30).map(e=>e.coin):migrationCandidates(symbol,catalog);select.replaceChildren(new Option(l('Choose a market','选择市场','選擇市場'),''),...ids.map(c=>new Option(market(c).id,c)));update()}
   search.oninput=candidates;select.onchange=()=>update();label.append(select);row.append(label,search)
   const provider=migrationProvider(symbol)
   if(provider)row.append(text('p',l('This provider requires available compatible Pine data. Choose only a supported replacement.','此数据源需要可用的兼容 Pine 行情，请仅选择受支持的替代市场。','此資料來源需要可用的相容 Pine 行情，請僅選擇受支援的替代市場。')))
   fields.push([symbol,select,candidates]);form.append(row)
  }
  const cancel=text('button',l('Cancel','取消')),apply=text('button',l('Confirm mappings','确认映射','確認映射'));cancel.value='cancel';apply.value='confirm';cancel.type='button';cancel.onclick=()=>dismissModal(dialog);apply.type='submit';apply.className='primary'
  function update(){apply.disabled=fields.some(([,s])=>!s.value)}
  if(failed.length){form.append(text('p',l('Market catalog unavailable: ','部分市场目录不可用：')+failed.join(', ')));if(retry){const b=text('button',l('Reload catalog','重新加载目录','重新載入目錄'));b.type='button';b.onclick=async()=>{b.disabled=true;try{const next=await retry();catalog.splice(0,catalog.length,...next);for(const [, ,refresh] of fields)refresh()}catch(e){form.append(text('p',e.message))}finally{b.disabled=false}};form.append(b)}}
  const actions=text('div','');actions.className='dialogActions';actions.append(cancel,apply);form.append(actions);dialog.append(form);document.body.append(dialog)
  for(const [, ,refresh] of fields)refresh();update()
  dialog.addEventListener('close',()=>{const result=dialog.returnValue==='confirm'?Object.fromEntries(fields.map(([s,v])=>[s,v.value])):null;dialog.remove();resolve(result)},{once:true});installModalPolicy(dialog);dialog.showModal()
 })
}
// Laboratory data is user-supplied. Only identities explicitly present in
// the uploaded dataset may be selected; no live catalog or fake contexts.
export function datasetPineCatalog(dataset){
 const d=typeof dataset==='string'?JSON.parse(dataset):dataset
 const nativeSymbols=[],catalog=[]
 for(const row of [d,...(Array.isArray(d.contexts)?d.contexts:[])]){
  if(typeof row?.symbol!=='string')continue
  const id=row.symbol;nativeSymbols.push(id)
  let coin=null
  const bn=/^BINANCE:(SPOT|PERP):([\p{L}\p{N}]+):TRADE$/u.exec(id),hl=/^HYPERLIQUID:PERP:(.+):USD:TRADE$/.exec(id),spot=/^HYPERLIQUID:SPOT:(.+):TRADE$/.exec(id)
  if(bn)coin='BINANCE:'+(bn[1]==='PERP'?'USDM':'SPOT')+':'+bn[2]
  else if(hl)coin=hl[1]
  else if(spot)coin=spot[1]
  if(coin&&market(coin).id===id&&!catalog.some(e=>e.coin===coin))catalog.push({coin})
 }
 return {catalog,nativeSymbols}
}

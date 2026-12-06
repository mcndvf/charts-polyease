import {mountIANavigation,mountSectionLinks} from '../ia-navigation.mjs'
import {pineUsage,usageError,failureDiagnostic} from '../indicator-usage.mjs'
import {t as uiText,tr as uiFormat,initLocaleUI,confirmUI} from '../i18n/runtime.mjs';
initLocaleUI();
pineUsage(null,'open');
import {pineText as text,pineModeLabel,pineModeHelp,pineExamples,pineErrorHelp,pineReportSummary,pineSourceProblem,suggestPineMode,MIT_PINE_MODES} from './ux.mjs';
import {convertLegacyPine} from './legacy-convert.mjs'
import {normalizePastedPine} from './paste-normalize.mjs'
import {prepareImportedPine,confirmPineMarkets,datasetPineCatalog,repairUsage} from './import-compat.mjs'
import { runInWorker, fileBytes, localPineOrigin, probePineCompatibility } from './client.mjs'
import { fixtureScript, verifyFixture, extendedFixtureScript, verifyExtended } from './verification.mjs'

const byId = id => document.getElementById(id)
const editor = byId('source')
const status = byId('status')
const output = byId('output')
const download = byId('download')
let lastReport
const copy={
 back:['返回圖表','Back to charts'],eyebrow:['自訂指標與策略','Custom indicators & strategies'],title:['Pine 腳本實驗室','Pine script lab'],
 intro:['Pine 是一種編寫圖表指標、交易條件和策略的語言。無需程式設計經驗，先運行一個範例，再嘗試自己的腳本。','Pine is a language for chart indicators, trading conditions and strategies. No coding experience needed: try an example first, then your own script.'],
 step1:['選一個範例或貼上腳本','Choose an example or paste a script'],step2:['使用範例行情，點擊運行','Use sample prices and run'],step3:['查看數值、模擬成交或提醒結果','Read values, simulated trades or alert results'],
 chartTip:['想把指標直接放到 BTC 等即時圖表上？返回主圖表，連接行情後點擊 Pine，不需要上傳行情檔案。','Want an indicator on your live BTC or other chart? Return to charts, connect market data and open Pine. No file upload needed.'],openChart:['前往主圖表','Open charts'],
 choose:['1 · 選擇腳本','1 · Choose a script'],chooseHelp:['點擊範例會填入可以運行的程式碼。已有 TradingView 腳本？複製有使用權的完整 Pine 源碼，貼到下方。','Choose an example to load runnable code. Already have a TradingView script? Paste the complete Pine source you have permission to use.'],
 source:['腳本程式碼（可編輯）','Script code (editable)'],mode:['你想做什麼？','What do you want to do?'],data:['2 · 行情與運行','2 · Data and run'],sampleData:['使用範例行情（推薦首次試用）','Use sample prices (recommended for your first run)'],ownData:['匯入自己的歷史行情','Import your own historical prices'],
 synthetic:['範例是 8 根虛構 K 線，僅用於學習，並非真實市場。','The example contains eight synthetic candles for learning, not real market prices.'],upload:['選擇歷史行情 JSON 檔案','Choose a historical price JSON file'],format:['檔案最多 512 KiB，需包含價格和時間；可參考：','File limit: 512 KiB, with prices and timestamps. See:'],template:['下載資料格式範例','Download a data-format example'],run:['運行腳本','Run script'],
 results:['3 · 查看結果','3 · Read the results'],empty:['運行之後，這裡會顯示實際計算結果。你可以修改腳本，再運行一次。','Your calculated results appear here. Edit the code and run again to experiment.'],error:['查看原始錯誤','View original error'],technical:['進階：計算證據與相容性詳情','Advanced: calculation evidence and compatibility'],parse:['腳本解析','Script parsing'],execution:['腳本執行','Script execution'],numerical:['數值驗證','Numerical verification'],alerts:['提醒事件','Alert events'],fills:['策略成交','Strategy fills'],verify:['驗證 SMA / RSI 範例','Verify SMA / RSI example'],verifyExtended:['驗證 10 種指標','Verify 10 indicators'],verifyHelp:['使用固定範例驗證數值，不會修改編輯器，也不表示你的任意腳本已通過驗證。','Verify values on fixed examples without changing your editor. This does not verify arbitrary scripts.'],download:['下載完整結果 JSON','Download full results JSON'],
 faq:['常見問題','Frequently asked questions'],faq1:['我不會寫程式，可以用嗎？','Can I use this without coding?'],answer1:['可以。先選均線或 RSI 範例運行；程式碼裡的數字是計算週期，可以試著改變數字，比較結果。主圖表還有無需程式碼的內建指標庫。','Yes. Run a moving average or RSI example. Change the number in the code to experiment with its lookback. The main chart also has built-in indicators that require no code.'],
 faq2:['如何匯入已有 TradingView 腳本？','How do I import a TradingView script?'],answer2:['在有權查看源碼的 Pine 編輯器中複製完整程式碼（含版本宣告），貼到這裡並選擇對應運行方式。若要疊加在行情圖上，請在主圖表 Pine 編輯器中使用。不是所有腳本都相容。','Copy the full source, including its version declaration, from a Pine editor where you have permission to access it. Paste it here and choose the matching mode. To overlay it on prices, use Pine in the main chart. Not every script is compatible.'],
 faq3:['策略和提醒會自動下單或發 Telegram 嗎？','Will strategies place orders or alerts send Telegram messages?'],answer3:['不會。本頁只計算歷史資料和模擬結果；歷史提醒不會發訊息。實際背景提醒需要在智慧掃描中建立並啟用支援的規則，綁定 Telegram。','No. This page calculates historical and simulated results only; historical alerts send no messages. For background alerts, create and enable a supported rule in Smart scanner and link Telegram.'],monitor:['前往背景提醒','Open background alerts'],
 faq4:['為什麼有些腳本運行失敗？','Why do some scripts fail?'],answer4:['可能是程式碼不完整、運行方式錯誤、缺少所需行情或語法尚未支援。查看錯誤詳情，按提示修正。複雜腳本可嘗試 Resin 歷史模式，但不能保證相容。','The source may be incomplete, the mode may be wrong, required data may be missing or syntax may be unsupported. Check the error details. Try Resin historical mode for complex scripts, without a guarantee of compatibility.'],
 limits:['技術範圍和限制','Technical scope and limits'],limitText:['支援有界 Pine v5/v6 腳本、策略模擬和歷史提醒。單組最多 2,000 根 K 線，總輸入 512 KiB，隔離計算 5 秒截止。不同模式支援範圍不同，不宣稱與 TradingView 完全一致。歷史資料檔案和源碼在瀏覽器內計算。','Bounded Pine v5/v6 scripts, strategy simulation and historical alerts. Up to 2,000 candles per dataset, 512 KiB total input and a five-second isolated execution deadline. Mode-specific limits apply; full TradingView compatibility is not claimed. Files and code are calculated in the browser.']
}
for(const n of document.querySelectorAll('[data-copy]')){const v=copy[n.dataset.copy];if(v)n.textContent=text(n.textContent,...v)}
const themeButton=byId('pine-theme')
function theme(){let light=false;try{light=JSON.parse(localStorage.getItem('charts-v1')??'null')?.theme==='light'}catch{};document.body.classList.toggle('light',light);document.documentElement.dataset.researchTheme=light?'light':'dark';themeButton.textContent=light?'☾':'☀';themeButton.title=light?text('切换至深色模式','切換至深色模式','Switch to dark mode'):text('切换至浅色模式','切換至淺色模式','Switch to light mode');themeButton.setAttribute('aria-label',themeButton.title)}
themeButton.onclick=()=>{try{const v=JSON.parse(localStorage.getItem('charts-v1')??'null')??{};v.theme=document.body.classList.contains('light')?'dark':'light';localStorage.setItem('charts-v1',JSON.stringify(v));theme()}catch{}}
theme();window.addEventListener('storage',e=>{if(e.key==='charts-v1')theme()})
const libNotice=document.createElement('a');libNotice.href='/pine/library-registry/index.json';libNotice.target='_blank';libNotice.rel='noopener';libNotice.textContent=text('内置 Pine 库、源码与许可','內建 Pine 函式庫、源碼與授權','Built-in Pine libraries, source and licenses');byId('pine-engine-note').after(libNotice);
if(localPineOrigin()){const p=document.createElement('p'),a=document.createElement('a');p.className='pine-help';a.href='/pine/PineTS-LICENSE';a.textContent='AGPL-3.0-only';p.append('PineTS · ',a);byId('pine-engine-note').after(p)}

const mode=byId('mode'),examples=pineExamples(),sampleButtons=[]
const overview=byId('pine-result-overview'),errorDetails=byId('pine-error'),errorText=byId('pine-error-text')
let loadedSource='',running=false,convertedSource=false
const importedInputs=document.createElement('textarea');importedInputs.rows=2;importedInputs.placeholder='{"Length":20}';const inputLabel=document.createElement('label');inputLabel.textContent=text('导入参数（JSON，可空）','匯入參數（JSON，可空）','Imported input values (JSON, optional)');inputLabel.append(importedInputs);editor.after(inputLabel)
function applyMode(){editor.maxLength=65536;byId('pine-mode-help').textContent=pineModeHelp(mode.value)}
for(const opt of mode.options)opt.textContent=pineModeLabel(opt.value)
let modeChosen=false,analyzeTimer=0,analyzed=''
mode.onchange=()=>{modeChosen=true;applyMode();analyze(true)}
// Editor suggestion only; the selected engine never falls back at run time.
function analyze(now=false){
 clearTimeout(analyzeTimer)
 analyzeTimer=setTimeout(async()=>{
  let code=editor.value;if(!code.trim()||code===loadedSource)return
  const pasted=normalizePastedPine(code);if(pasted){convertedSource=true;editor.value=code=pasted.source;status.textContent=text('已自动修复复制造成的问题（缩进、隐藏字符、中文引号、代码上方的说明文字或旧 study 声明），请核对后再运行。','已自動修復複製造成的問題（縮排、隱藏字元、中文引號、程式碼上方的說明文字或舊 study 宣告），請核對後再運行。','Fixed copy problems (indentation, hidden characters, typographic quotes, text above the code or an old study declaration); review before running.')}
  const legacy=convertLegacyPine(code);if(legacy){convertedSource=true;editor.value=code=legacy.source;status.textContent=text('已自动把 Pine v'+legacy.from+' 转换为 v5，请核对后再运行。','已自動把 Pine v'+legacy.from+' 轉換為 v5，請核對後再運行。','Converted from Pine v'+legacy.from+' to v5 automatically; review before running.')}
  if(!modeChosen&&MIT_PINE_MODES.includes(mode.value)){const s=suggestPineMode(code);if(s!==mode.value){mode.value=s;applyMode()}}
  const problem=pineSourceProblem(code,mode.value)
  if(problem){status.textContent=problem.message;return}
  if(!['indicator','strategy'].includes(mode.value)||analyzed===code)return
  analyzed=code
  const probe=await probePineCompatibility(code).catch(()=>null)
  if(editor.value!==code||probe?.recommended!=='resin-history'||!['indicator','strategy'].includes(mode.value))return
  if(!modeChosen){mode.value='resin-history';applyMode();status.textContent=text('已根据脚本内容改用“复杂脚本与绘图（Resin）”：普通指标模式不支持其中的部分语法。','已根據腳本內容改用「複雜腳本與繪圖（Resin）」：一般指標模式不支援其中的部分語法。','Switched to the complex script (Resin) mode: standard indicator mode does not support some of this syntax.')}
  else status.textContent=text('“普通指标”模式不支持此脚本中的部分语法，建议改用“复杂脚本与绘图（Resin）”。','「一般指標」模式不支援此腳本中的部分語法，建議改用「複雜腳本與繪圖（Resin）」。','Standard indicator mode does not support some of this syntax; the complex script (Resin) mode is recommended.')
 },now?0:700)
}
async function loadExample(e){if(editor.value!==loadedSource&&editor.value.trim()&&!await confirmUI(text('替换当前编辑的脚本？','取代目前編輯的腳本？','Replace your current edited script?')))return;convertedSource=false;importedInputs.value='';editor.value=loadedSource=e.source;mode.value=e.mode;modeChosen=false;applyMode();for(const b of sampleButtons)b.setAttribute('aria-pressed',String(b.dataset.example===e.id))}
for(const e of examples){const b=document.createElement('button'),title=document.createElement('strong'),desc=document.createElement('span');b.type='button';b.className='pine-example';b.dataset.example=e.id;title.textContent=e.label;desc.textContent=e.description;b.append(title,desc);b.onclick=()=>loadExample(e);sampleButtons.push(b);byId('pine-examples').append(b)}
loadExample(examples[0]);editor.addEventListener('input',()=>{for(const b of sampleButtons)b.setAttribute('aria-pressed','false');analyze()})
function selectedData(){return document.querySelector('input[name=pine-data]:checked').value}
function updateData(){const file=selectedData()==='file';byId('pine-upload').hidden=!file;byId('dataset').required=file;byId('pine-data-hint').hidden=file}
for(const radio of document.querySelectorAll('input[name=pine-data]'))radio.onchange=updateData
updateData()

async function run(fixture) {
  if(running)return
  running=true
  clearTimeout(analyzeTimer)
  const useSample=!!fixture||selectedData()==='sample'
  let source=fixture==='extended'?extendedFixtureScript:fixture?fixtureScript:editor.value,runMode=fixture?'indicator':mode.value
  let usageSetting={source,mode:runMode},repaired=false,diagnosticStage='data',switchedMode=''
  if(!fixture){pineUsage(usageSetting,'import',{once:true});pineUsage(usageSetting,'attempt')}
  byId('submit').disabled = true
  byId('verify').disabled = true
  byId('verify-extended').disabled = true
  status.textContent = uiText('Running…')
  output.hidden = true
  errorDetails.hidden=true;errorDetails.open=false;overview.replaceChildren();lastReport=null
  download.hidden = true
  byId('parse').textContent = uiText('Not run')
  byId('execution').textContent = uiText('Not run')
  byId('numerical').textContent = uiText('Not run')
  byId('fills').textContent=uiText('Unverified')
  byId('alerts').textContent=uiText('Unverified')
  try {
    let dataset
    if (useSample) {
      const response = await fetch('/pine/fixture.json')
      if (!response.ok) throw new Error(uiText('Could not load the local fixture.'))
      dataset = await response.text()
    } else {
      const file = byId('dataset').files[0]
      if (!file || file.size > fileBytes) throw new Error(uiText('Choose a local OHLCV JSON file up to 512 KiB.'))
      try {
        dataset = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await file.arrayBuffer())
      } catch {
        throw new Error(uiText('The OHLCV file must be UTF-8 JSON.'))
      }
    }

    if(!fixture){
      diagnosticStage='preflight'
      const identities=datasetPineCatalog(dataset),inputValues=importedInputs.value.trim()?JSON.parse(importedInputs.value):undefined
      const prepared=await prepareImportedPine(source,{...identities,inputValues,mode:runMode,autoMode:!modeChosen&&source!==loadedSource,libraries:JSON.parse(dataset).libraries??[],choose:(symbols,catalog)=>confirmPineMarkets(symbols,catalog)})
      repaired=convertedSource||prepared.repaired
      switchedMode=prepared.mode!==runMode?text('已根据脚本内容改用“'+pineModeLabel(prepared.mode)+'”运行。','已根據腳本內容改用「'+pineModeLabel(prepared.mode)+'」運行。','Switched to “'+pineModeLabel(prepared.mode)+'” based on the script content.'):''
      source=prepared.source;runMode=prepared.mode;editor.value=source;mode.value=runMode;applyMode();importedInputs.value='';usageSetting={source,mode:runMode}
      if(repaired)repairUsage(usageSetting,'attempt')
    }
    diagnosticStage='run'
    const result = await runInWorker({ source, dataset, mode: runMode, ...(runMode==='resin-history'?{historicalLookahead:true}:{}) })
    byId('parse').textContent = uiText(result.parse)
    byId('execution').textContent = uiText(result.execution)
    const checks = fixture && result.execution === 'passed' ? (fixture==='extended'?verifyExtended:verifyFixture)(dataset, result.plots) : []
    if (checks.length) {
      byId('numerical').textContent = checks.map(check =>
        uiFormat`${check.name} ${uiText(check.passed ? 'passed' : 'failed')} (${check.bars} bars, ${check.mismatches} mismatches)`).join(' · ')
    } else if (!fixture) {
      byId('numerical').textContent = uiText('Unverified for this script')
    }
    lastReport = { ...result, numerical: checks.length ? checks : 'unverified', alerts: result.alertReplay?(result.observedReplay?'recorded updates only; no delivery':'historical replay only; no delivery'):'unverified', strategyFills: result.compatibility==='execution_only'?'execution only; independent fills unverified':'unverified' }
    if(!fixture){if(repaired)repairUsage(usageSetting,result.execution==='passed'?'success':'failure',Object.assign(Error(result.error??result.execution),{pineExecution:result.execution,pineStage:result.stage}));if(result.execution==='passed'){convertedSource=false;pineUsage(usageSetting,'success');pineUsage(usageSetting,'use',{once:true})}else pineUsage(usageSetting,'failure',{error:usageError(result.error,result.execution,result.stage),diagnostic:failureDiagnostic(result.error,{execution:result.execution,stage:result.stage??'run',surface:'lab'})})}
    if (result.execution === 'passed') {
      const declaredType=/^HYPERLIQUID:(SPOT|PERP):/.exec(result.data.symbol)?.[1];
      const lines = [
        ...(declaredType?[uiText('Market type')+': '+uiText(declaredType==='SPOT'?'Spot':'Perpetuals')]:[]),
        uiFormat`Dataset: ${result.data.datasetId} · ${result.data.source}`,
        uiFormat`Symbol: ${result.data.symbol} · Pine timeframe: ${result.data.timeframe} · ${result.data.rows} bars`,
        `SHA-256: ${result.data.sha256}`,
      ]
      if(result.alertReplay){byId('alerts').textContent=result.alertReplay.events.length+(result.observedReplay?' recorded update events; no delivery':uiText(' historical events; no delivery'));lines.push('',JSON.stringify(result.alertReplay,null,2))}
      if(result.observedReplay)lines.push('', 'Recorded update trace (not live delivery):', JSON.stringify(result.observedReplay,null,2))
      if(result.builtinLibraries?.length)lines.push('',text('内置库','內建函式庫','Built-in libraries')+': '+result.builtinLibraries.map(l=>l.id).join(', '))
      if(result.engine)lines.push('Engine: '+result.engine, ...((result.limitations??[]).map(x=>'• '+x)))
      if(result.visuals)lines.push('', 'Raw visual metadata (not rendered):',JSON.stringify(result.visuals,null,2))
      if(result.strategy){byId('fills').textContent=result.compatibility==='resin_historical_execution_only'?uiText('Unverified'):result.compatibility==='execution_only'?uiText('Advanced execution only; accounting reconciled; fill parity unverified'):uiText(localPineOrigin()?'PineTS simulated fills; external parity unverified':'独立市价策略模拟成交；外部等价未验证');lines.push('',JSON.stringify(result.strategy,null,2));}
      if(result.drawings?.length||result.fills?.length)lines.push('',JSON.stringify({drawings:result.drawings??[],fills:result.fills??[]},null,2))
      if (!result.plots.length) lines.push('', uiText('No numeric plots.'))
      for (const { title, points } of result.plots) {
        lines.push('', uiFormat`${title} (last ${Math.min(points.length, 10)} of ${points.length} points)`)
        for (const { timestamp, value } of points.slice(-10)) {
          lines.push(`${timestamp === null ? '—' : new Date(timestamp).toISOString()}  ${value ?? 'na'}`)
        }
      }
      output.textContent = lines.join('\n')
      output.hidden = false
      download.hidden = false
    }
    overview.replaceChildren(pineReportSummary(result))
    if(result.execution==='passed'){
      const sourceLabel=document.createElement('p');sourceLabel.className='pine-help';sourceLabel.textContent=useSample?text('本次使用虚构示例行情，不代表真实市场。','本次使用虛構範例行情，不代表真實市場。','This run used synthetic sample prices, not real market data.'):text('本次使用你导入的历史行情文件。','本次使用你匯入的歷史行情檔案。','This run used your imported historical price file.');overview.prepend(sourceLabel)
      status.textContent=(switchedMode?switchedMode+' ':'')+text('运行完成，请查看下方结果。','運行完成，請查看下方結果。','Run complete. See the results below.')
    }else{status.textContent=pineErrorHelp(result.error,result.execution,result.stage);errorText.textContent=result.error??result.execution;errorDetails.hidden=false}
    if(!fixture)byId('results').scrollIntoView({block:'start',behavior:'smooth'})
  } catch (error) {
    if(!fixture&&!error.cancelled){pineUsage(usageSetting,'failure',{error:error.category??usageError(error),diagnostic:failureDiagnostic(error,{execution:error.pineExecution,stage:error.pineStage??diagnosticStage,surface:'lab',category:error.category,preflight:error.preflight})});if(repaired)repairUsage(usageSetting,'failure',error)}
    status.textContent=pineErrorHelp(error.message);errorText.textContent=error.message;errorDetails.hidden=false;overview.replaceChildren(pineReportSummary({execution:'not run',error:error.message}))
  } finally {
    running=false
    byId('submit').disabled = false
    byId('verify').disabled = false
    byId('verify-extended').disabled = false
  }
}

byId('run').addEventListener('submit', event => {
  event.preventDefault()
  void run(false)
})
byId('verify').addEventListener('click', () => void run(true))
byId('verify-extended').addEventListener('click',()=>void run('extended'))
download.addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(lastReport, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'pine-results.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1_000)
})

mountIANavigation()
const intro=document.querySelector('.pine-intro'),heading=intro?.querySelector('h1')
if(heading){const fold=document.createElement('details'),summary=document.createElement('summary');summary.textContent=uiText('使用指南');fold.className='pine-intro-guide';fold.append(summary,...[...intro.children].filter(el=>el!==heading));intro.append(fold)}
mountSectionLinks(document.querySelector('main'),[[byId('run').querySelector('h2').textContent,byId('run')],[byId('submit').textContent,byId('submit')],[byId('results').textContent,byId('results')]])

import {baseLocale,translateEnglish} from './i18n/runtime.mjs'
// Parameter editor metadata is derived from the shared engine's accepted inputs.
// No UI-only changes to algorithm defaults, order, or numerical conventions.
import {indicatorDefinitions,indicatorParams,instanceIndicatorRows} from './indicators.mjs'
import {locale} from './i18n/runtime.mjs'
const tr=(a,b,c,lang=locale)=>baseLocale(lang)==='en'?translateEnglish(c,lang):lang==='zh-Hant'?b:a
const words={
 title:['参数设置','參數設定','Parameters'],reset:['恢复默认','恢復預設','Reset defaults'],defaults:['默认参数','預設參數','Defaults'],custom:['已自定义','已自訂','Customized'],standard:['默认','預設','Default'],fastPreset:['短周期','短週期','Shorter'],slowPreset:['长周期','長週期','Longer'],widePreset:['宽通道','寬通道','Wider bands'],addPeriod:['添加周期','新增週期','Add period'],removePeriod:['移除周期','移除週期','Remove period'],fixed:['此指标没有可调计算参数。','此指標沒有可調計算參數。','This indicator has no adjustable calculation parameters.'],empty:['不显示均量线，仅显示成交量。','不顯示均量線，僅顯示成交量。','Volume only, without moving averages.'],integer:['整数','整數','Integer'],decimal:['可用小数','可用小數','Decimal allowed'],invalid:['请输入允许范围内的数值。','請輸入允許範圍內的數值。','Enter a number within the allowed range.'],relation:['参数组合不符合该指标的计算规则。','參數組合不符合該指標的計算規則。','This parameter combination is not supported.'],order:['周期须按从小到大排列。','週期須按從小到大排列。','Periods must be strictly increasing.'],macd:['快线周期必须小于慢线周期。','快線週期必須小於慢線週期。','Fast period must be less than slow period.'],sar:['初始及递增加速因子不得超过最大因子。','初始及遞增加速因子不得超過最大因子。','Initial and step acceleration must not exceed the maximum.'],legacySma:['平滑权重不得超过周期 + 1。','平滑權重不得超過週期 + 1。','Smoothing weight must not exceed period + 1.'],previewWait:['参数有效后更新预览。','參數有效後更新預覽。','Preview updates when parameters are valid.'],duplicate:['复制为新实例','複製為新實例','Duplicate as new instance'],duplicateHint:['按当前表单配置另加一个实例，保留原实例。','按目前表單設定另加一個實例，保留原實例。','Adds a copy using this draft; keeps the original.'],previewLabel:['参数预览 · 模拟K线','參數預覽 · 模擬K線','Parameter preview · synthetic candles'],field:['参数','參數','Parameter'],previewError:['该组参数暂无预览输出。','該組參數暫無預覽輸出。','No preview output for these settings.'],more:['更多设置','更多設定','More settings'],help:['参数说明','參數說明','Parameter help'],preset:['常用预设','常用預設','Presets'],unknown:['按本实现的参数顺序与有效范围设置。','按本實作的參數順序與有效範圍設定。','Uses the parameter order and valid range of this implementation.'],range:['范围','範圍','Range'],inert:['保留的兼容参数；当前算法不使用此值。','保留的相容參數；目前演算法不使用此值。','Retained compatibility parameter; not used by the current calculation.']
}
export const parameterText=(key,lang=locale)=>tr(...words[key],lang)
// label and explanatory hint; parameters without documented semantic names are
// deliberately numbered instead of inventing a meaning from their default value.
const labels={
 period:['周期','週期','Period','参与计算的K线根数。','參與計算的K線根數。','Number of bars in the calculation.'],
 fast:['快线周期','快線週期','Fast period','较短的计算窗口，通常响应更快。','較短的計算視窗，通常響應更快。','Shorter calculation window, usually faster to respond.'],
 slow:['慢线周期','慢線週期','Slow period','较长的计算窗口，通常更平滑。','較長的計算視窗，通常更平滑。','Longer calculation window, usually smoother.'],
 signal:['信号周期','訊號週期','Signal period','信号线的平滑窗口。','訊號線的平滑視窗。','Smoothing window of the signal line.'],
 smooth:['平滑周期','平滑週期','Smoothing period','对中间结果进行平滑的窗口。','對中間結果進行平滑的視窗。','Window used to smooth intermediate values.'],
 factor:['倍数','倍數','Multiplier','控制所计算的距离或幅度。','控制所計算的距離或幅度。','Scales the calculated distance or magnitude.'],
 dev:['标准差倍数','標準差倍數','Standard deviation multiplier','越大则布林带越宽。','越大則布林帶越寬。','A larger value makes Bollinger bands wider.'],
 atr:['ATR周期','ATR週期','ATR period'],ma:['均线周期','均線週期','Average period'],lag:['滞后根数','落後根數','Lag (bars)'],k:['K平滑周期','K平滑週期','K smoothing period'],d:['D平滑周期','D平滑週期','D smoothing period'],alpha:['平滑系数 α','平滑係數 α','Smoothing alpha'],beta:['系数 β','係數 β','Beta'],gamma:['系数 γ','係數 γ','Gamma'],offset:['偏移比例','偏移比例','Offset ratio','控制ALMA加权窗口的中心位置。','控制ALMA加權視窗的中心位置。','Controls the center of the ALMA weighting window.'],sigma:['Sigma（宽度）','Sigma（寬度）','Sigma (width)','调整高斯权重的分布。','調整高斯權重的分布。','Adjusts the Gaussian weight distribution.'],initial:['初始加速因子 ×100','初始加速因子 ×100','Initial acceleration ×100'],step:['递增加速因子 ×100','遞增加速因子 ×100','Acceleration step ×100'],cap:['最大加速因子 ×100','最大加速因子 ×100','Maximum acceleration ×100'],weight:['平滑权重','平滑權重','Smoothing weight'],compat:['兼容参数（不生效）','相容參數（不生效）','Compatibility parameter (unused)'],di:['方向运动周期','方向運動週期','Directional movement period'],rating:['ADXR滞后设置','ADXR落後設定','ADXR lag setting'],conversion:['转换线周期','轉換線週期','Conversion period'],base:['基准线周期','基準線週期','Base period'],span:['云带B周期','雲帶B週期','Span B period'],displacement:['因果位移根数','因果位移根數','Causal displacement (bars)'],confidence:['置信水平','信賴水準','Confidence level'],threshold:['阈值','閾值','Threshold'],percent:['百分比','百分比','Percent'],quantile:['分位数','分位數','Quantile'],lookback:['回看窗口','回看視窗','Lookback'],forecast:['预测模型窗口','預測模型視窗','Forecast model window'],evaluation:['误差评估窗口','誤差評估視窗','Evaluation window'],cutoff:['截止周期','截止週期','Cutoff period'],minPeriod:['最小周期','最小週期','Minimum period'],maxPeriod:['最大周期','最大週期','Maximum period'],degree:['阶数','階數','Order'],count:['数量','數量','Count'],q:['过程噪声','過程雜訊','Process noise'],r:['测量噪声','量測雜訊','Measurement noise'],phase:['相位比','相位比','Phase ratio'],bandwidth:['带宽','頻寬','Bandwidth'],tolerance:['容差系数','容差係數','Tolerance factor'],lower:['下分位数','下分位數','Lower quantile'],upper:['上分位数','上分位數','Upper quantile'],train:['训练窗口','訓練視窗','Training window'],loss:['损失参数','損失參數','Loss parameter'],unused:['保留参数','保留參數','Reserved parameter']
}
const specs={}
function assign(names,keys){for(const n of names.split(' '))specs[n]=keys.split(' ')}
assign('MA SMA EMA RSI ATR WMA BIAS WR VOL','period')
assign('MACD PVO VW_MACD','fast slow signal')
assign('BOLL','period dev')
assign('STOCH KDJ','period k d')
assign('AO ADOSC APO KVO PPO VOSC AMAT RAVI VOL_RATIO','fast slow')
assign('BBI','period period period period')
assign('MTM PSY VR TRIX OBVM','period smooth')
assign('DMA','fast slow signal')
assign('DMI','di rating')
assign('ADX','di smooth')
assign('SAR','initial step cap')
assign('CR','period smooth smooth smooth smooth')
assign('EMV','period compat')
assign('SUPERTREND CHANDELIER VSTOP','atr factor')
assign('ATR_BANDS PMAX','period factor')
assign('ICHIMOKU','conversion base span displacement')
assign('KELTNER','ma atr factor')
assign('ULTOSC','period period period')
assign('ALMA','period offset sigma')
assign('KST','period period period period smooth smooth smooth smooth')
assign('PFE POSC RVI_VOL INERTIA DSS INVERSE_FISHER_RSI','period smooth')
assign('RMI ACF RETURN_ACF ATR_ACCEL TREND_SLOPE_CHANGE','period lag')
assign('PDIST','lag')
assign('SMI','period smooth smooth')
assign('TSI','slow fast')
assign('VIDYA','fast slow alpha')
assign('RMTA CORAL DSMA','period factor')
assign('HOLT','period gamma')
assign('GWMA','period sigma')
assign('TRIMMEAN WINSOR','period percent')
assign('VOV','period smooth')
assign('PMO','smooth smooth signal')
assign('MADH','period period')
assign('PVD','period period smooth')
assign('HWMA','alpha beta gamma')
assign('RVGI','period smooth')
assign('ABERR','ma atr')
assign('RGMA','period degree')
assign('JMA','period phase')
assign('KALMAN','q r')
assign('LAGUERRE LRSI','gamma')
assign('TVI PAGE_HINKLEY','threshold')
assign('APCHANNEL','alpha')
assign('ROOFING EBSW','cutoff smooth')
assign('NOTCH KAISER NW_KERNEL','period bandwidth')
assign('ONEEURO','cutoff beta smooth')
assign('APZ REGCHANNEL MAD_CHANNEL ASYM_CHANNEL VWAP_ROLL_BANDS FORECAST_INTERVAL WIDE_RANGE_BAR BREAKOUT_VOLUME VOLUME_BURST_RATE','period factor')
assign('PACF LJUNG_BOX VARIANCE_RATIO','period lag')
assign('ALAGUERRE WIENER','period smooth')
assign('BILATERAL','period bandwidth bandwidth')
assign('STMACD','period fast slow signal')
assign('ALLIGATOR','period displacement period displacement period displacement')
assign('GATOR','period period period')
assign('ELDER_IMPULSE','ma fast slow signal')
assign('QUANTILE_CHANNEL','period lower upper')
assign('TUKEY_MA REMA HUBER_MEAN HAAR_DENOISE','period factor')
assign('FIR_BANDPASS DOMINANT_PERIOD','period minPeriod maxPeriod')
assign('BBWP','period lookback')
assign('GARCH_VOL','period alpha beta')
assign('ATR_PERCENTILE','atr lookback')
assign('QQE','period smooth factor')
assign('RSI_ROCKET','smooth period')
assign('DYMI','period fast slow minPeriod maxPeriod')
assign('VFI','period threshold factor')
assign('AOBV','fast slow lookback')
assign('RETURN_VAR RETURN_ES TAIL_RATIO','period confidence')
assign('SAMPLE_ENTROPY','period tolerance')
assign('HIGUCHI_FD','period count')
assign('FRACTAL_CONFIRMED FRACTAL_BANDS','period')
assign('SMC','period lookback tolerance')
assign('DISTANCE_TO_SWING','period atr')
assign('TREND_CONSISTENCY MOMENTUM_DISPERSION','period period period')
assign('FORECAST_ERROR_Z','forecast evaluation')
assign('FORECAST_HUBER FORECAST_PSEUDOHUBER','forecast evaluation loss')
assign('FORECAST_PINBALL','forecast evaluation quantile')
assign('FORECAST_INTERVAL_COVERAGE','forecast evaluation factor')
assign('CUSUM_TREND','period threshold')
assign('MSTOCH','period cutoff smooth')
assign('KLINE_SMA','period weight')
const officialLabels={timePeriod:'period',fastPeriod:'fast',slowPeriod:'slow',signalPeriod:'signal',wmaPeriod:'ma',roc1Period:'period',roc2Period:'period',streakPeriod:'period',rankPeriod:'lookback',firstPeriod:'period',secondPeriod:'period',stopPeriod:'period',multiplier:'factor',percentile:'percent',percentUp:'percent',percentDn:'percent',bbPeriod:'period',nbDev:'dev',nbDevUp:'dev',nbDevDn:'dev',kcPeriod:'atr',factorWide:'factor',factorNormal:'factor',factorNarrow:'factor',fastKPeriod:'period',emaPeriod:'smooth',stdDevPeriod:'period',cyclePeriod:'period',channelPeriod:'period',averagePeriod:'smooth',vFactor:'factor',fastLimit:'factor',slowLimit:'factor',annualization:'factor',limitMove:'threshold',penetration:'factor',delta:'factor'}
const extraOfficial={maType:['均线类型','均線類型','MA type'],nbDevUp:['上轨标准差倍数','上軌標準差倍數','Upper deviation multiplier'],nbDevDn:['下轨标准差倍数','下軌標準差倍數','Lower deviation multiplier'],percentUp:['上轨百分比','上軌百分比','Upper percent'],percentDn:['下轨百分比','下軌百分比','Lower percent'],roc1Period:['ROC 1 周期','ROC 1 週期','ROC 1 period'],roc2Period:['ROC 2 周期','ROC 2 週期','ROC 2 period'],fastLimit:['快速响应上限','快速響應上限','Fast limit'],slowLimit:['慢速响应下限','慢速響應下限','Slow limit'],annualization:['年化系数','年化係數','Annualization'],penetration:['穿透比例','穿透比例','Penetration'],factorWide:['宽通道倍数','寬通道倍數','Wide factor'],factorNormal:['标准通道倍数','標準通道倍數','Normal factor'],factorNarrow:['窄通道倍数','窄通道倍數','Narrow factor']}
const maNames=['SMA','EMA','WMA','DEMA','TEMA','TRIMA','KAMA','MAMA','T3','HMA','DISABLED','DEFAULT','ZLEMA','RMA','VIDYA','ALMA','SSF']
const legacy=name=>name==='KLINE_SMA'?{params:[12,2],min:2,max:2}:indicatorDefinitions[name]
export function parameterSchema(name,params,lang=locale){
 const d=legacy(name);if(!d)return null
 const values=params??d.params
 const variable=d.min!==d.max
 const fields=values.map((value,i)=>{
  const official=d.paramNames?.[i],type=d.types?.[i]??(name==='BOLL'&&i===1?{min:1,max:10000,integer:false}:{min:1,max:name==='SAR'&&i===2?100:10000,integer:true})
  const key=specs[name]?.[i]??(variable?'period':officialLabels[official]??(name.startsWith('FORECAST_')&&d.params.length>=2?(i===0?'forecast':'evaluation'):d.params.length===1&&type.integer?'period':undefined))
  const word=labels[key],custom=extraOfficial[official],base=custom?tr(...custom,lang):word?tr(...word.slice(0,3),lang):official??parameterText('field',lang)
  const repeated=key&&((specs[name]??[]).filter(x=>x===key).length>1||variable)
  const label=base+(repeated||!key&&!official&&!custom?' '+(i+1):'')
  const hint=key==='compat'?parameterText('inert',lang):word?.length===6?tr(...word.slice(3),lang):parameterText('unknown',lang)
  return {index:i,value,label,hint,defaultValue:d.params[i],...type,choices:type.values?.map(v=>({value:v,label:official==='maType'?(maNames[v]??String(v))+' ('+v+')':String(v)}))}
 })
 return {name,defaults:[...d.params],min:d.min,max:d.max,variable,fields}
}
export function validateParameterDraft(name,values,lang=locale){
 const d=legacy(name);if(!d)return {valid:false,message:parameterText('relation',lang),errors:[]}
 const fields=parameterSchema(name,values,lang).fields
 const errors=fields.map((f,i)=>Number.isFinite(values[i])&&values[i]>=f.min&&values[i]<=f.max&&(!f.integer||Number.isInteger(values[i]))&&(!f.values||f.values.includes(values[i]))?'':parameterText('invalid',lang))
 if(errors.some(Boolean))return {valid:false,message:'',errors}
 try{
  if(name==='KLINE_SMA'){if(values.length!==2)throw Error();instanceIndicatorRows([],name,values,1)}
  else indicatorParams(name,values)
  return {valid:true,message:'',errors}
 }catch{
  const key=name==='MACD'&&values[0]>=values[1]?'macd':name==='SAR'?'sar':name==='KLINE_SMA'?'legacySma':d.ordered?'order':'relation'
  return {valid:false,message:parameterText(key,lang),errors}
 }
}
const presets={
 MA:[[7,25],[20,60,120,200]],SMA:[[7,25],[20,60,120,200]],EMA:[[7,25],[20,60,120,200]],RSI:[[6],[21]],MACD:[[8,21,5],[19,39,9]],BOLL:[[20,2.5],[30,2]],ATR:[[7],[21]],KDJ:[[5,3,3],[21,3,3]],ADX:[[7,7],[21,21]],STOCH:[[7,3,3],[21,3,3]],DONCHIAN:[[10],[55]],SUPERTREND:[[7,3],[20,3]],VOL:[[5,10],[20,50]]
}
export function parameterPresets(name,lang=locale){
 return (presets[name]??[]).filter(v=>validateParameterDraft(name,v,lang).valid).map((values,i)=>({values,label:parameterText(name==='BOLL'&&i===0?'widePreset':i===0?'fastPreset':'slowPreset',lang)}))
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
const btn=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b}
let counter=0
export function createParameterEditor(name,initial,{onChange=()=>{}}={}){
 const d=legacy(name);let values=[...(initial??d.params)],validation
 const root=el('section','ip-editor'),header=el('div','ip-head'),status=el('span','ip-status'),grid=el('div','ip-grid'),error=el('div','ip-error'),presetsBar=el('div','ip-presets'),defaults=el('div','ip-defaults')
 error.setAttribute('aria-live','polite')
 const reset=btn(parameterText('reset'),()=>set(d.params),'ip-reset')
 header.append(el('strong','',parameterText('title')),status,reset)
 root.append(header,defaults,presetsBar,grid,error)
 const defaultText=d.params.length?d.params.join(' / '):'—'
 defaults.textContent=parameterText('defaults')+': '+defaultText
 let controls=[],fieldErrors=[]
 function check(notify=true){
  validation=validateParameterDraft(name,values)
  status.textContent=parameterText(JSON.stringify(values)===JSON.stringify(d.params)?'standard':'custom')
  error.textContent=validation.message
  controls.forEach((input,i)=>{const e=validation.errors[i]??'';input.setAttribute('aria-invalid',String(!!e));fieldErrors[i].textContent=e})
  if(notify)onChange(validation.valid?[...values]:null,validation)
 }
 function set(next){values=[...next];paint()}
 function paint(){
  grid.replaceChildren();presetsBar.replaceChildren();controls=[];fieldErrors=[]
  const schema=parameterSchema(name,values)
  reset.hidden=d.max===0
  if(!d.max){defaults.hidden=true;presetsBar.hidden=true;grid.append(el('p','ip-hint',parameterText('fixed')));check();return}
  const available=parameterPresets(name)
  presetsBar.hidden=!available.length
  if(available.length){presetsBar.append(el('small','',parameterText('preset')));for(const p of available){const b=btn(p.label+' · '+p.values.join('/'),()=>set(p.values),'ip-preset');presetsBar.append(b)}}
  for(const f of schema.fields){
   const item=el('div','ip-field'),label=el('label','ip-label',f.label),id='indicator-param-'+(++counter),hint=el('small','ip-hint'),bad=el('small','ip-field-error')
   let input
   if(f.choices){input=el('select','ip-input');for(const c of f.choices)input.add(new Option(c.label,c.value));input.value=String(values[f.index])}
   else{input=el('input','ip-input');input.type='number';input.inputMode=f.integer?'numeric':'decimal';input.step=f.integer?'1':'any';input.min=String(f.min);input.max=String(f.max);input.value=Number.isFinite(values[f.index])?String(values[f.index]):''}
   input.id=id;input.dataset.paramIndex=String(f.index);label.htmlFor=id;input.setAttribute('aria-describedby',id+'-hint '+id+'-error');input.title=f.hint
   hint.id=id+'-hint';hint.textContent=f.hint+' '+parameterText('range')+': '+(f.choices?f.choices.map(c=>c.value).join(', '):f.min+'–'+f.max+' · '+parameterText(f.integer?'integer':'decimal'))+(f.defaultValue!==undefined?' · '+parameterText('standard')+' '+f.defaultValue:'')
   bad.id=id+'-error';input.oninput=()=>{values[f.index]=input.value.trim()===''?NaN:Number(input.value);check()}
   input.onchange=input.oninput;controls.push(input);fieldErrors.push(bad)
   item.append(label,input,hint,bad);grid.append(item)
  }
  if(schema.variable){
   if(!values.length)grid.append(el('p','ip-hint',parameterText('empty')))
   const actions=el('div','ip-variable')
   const plus=btn('+ '+parameterText('addPeriod'),()=>set([...values,d.params[values.length]??Math.min(10000,(values.at(-1)||10)*2)]))
   const minus=btn('− '+parameterText('removePeriod'),()=>set(values.slice(0,-1)))
   plus.dataset.paramAction='add';minus.dataset.paramAction='remove';plus.disabled=values.length>=d.max;minus.disabled=values.length<=d.min
   actions.append(plus,minus);grid.append(actions)
  }
  check()
 }
 paint()
 return {root,read:()=>validation.valid?[...values]:null,valid:()=>validation.valid,set}
}

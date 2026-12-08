import {baseLocale,translateEnglish} from './i18n/runtime.mjs'
import {indicatorDefinitions,calculateIndicator,indicatorFields} from './indicators.mjs'
import {indicatorNames} from './indicator-names.mjs'
import data from './indicator-guide-data.mjs'
import {locale} from './i18n/runtime.mjs'
import {vixIndicatorIds,isVixIndicator} from './vix-indicator-ids.mjs'
import {vixGuide} from './vix-indicator-guide.mjs'
const loc=(zh,en,lang=locale)=>baseLocale(lang)==='en'?translateEnglish(en,lang):lang==='zh-Hant'?(data.traditional[zh]??zh):zh
export const guideText=(key,lang=locale)=>loc(...data.ui[key],lang)
const englishLegacy={WMA:'Weighted Moving Average',BBI:'Bull and Bear Index',BIAS:'Bias Ratio',PSY:'Psychological Line (smoothed)',DMA:'Difference of Moving Averages',TRIX:'Triple Exponential Rate of Change',BRAR:'Buying/Selling Willingness (BRAR)',DMI:'Directional Movement Index',VR:'Volume Ratio',SAR:'Parabolic Stop and Reverse',PVT:'Price Volume Trend',CR:'Energy Ratio (CR)',EMV:'Ease of Movement',HMA:'Hull Moving Average',ICHIMOKU:'Ichimoku Cloud',KELTNER:'Keltner Channels',AO:'Awesome Oscillator',WR:'Williams Percent Range',MTM:'Momentum',STOCHRSI:'Stochastic Relative Strength Index'}
const guideCache=new Map()
const starter=['EMA','RSI','MACD','BOLL','VOL','ATR','SUPERTREND','ADX','MA','DONCHIAN','OBV','VWAP']
export const beginnerIndicators=Object.freeze(starter)
const legacyGroups={MA:'trend',EMA:'trend',WMA:'trend',HMA:'trend',BBI:'trend',SUPERTREND:'trend',SAR:'trend',DMI:'trend',ADX:'trend',ICHIMOKU:'levels',BOLL:'levels',DONCHIAN:'levels',KELTNER:'levels',ATR:'volatility',VOL:'volume',OBV:'volume',VWAP:'volume',AVP:'volume',PVT:'volume',EMV:'volume',VR:'volume',MFI:'volume'}
const categoryGroups={'Moving averages':'trend','Overlap Studies':'trend','Trend':'trend','Oscillators':'momentum','Momentum Indicators':'momentum','Volume and flow':'volume','Volume Indicators':'volume','Volatility':'volatility','Volatility Indicators':'volatility','Channels':'levels','Pattern Recognition':'patterns','Statistics':'statistics','Statistic Functions':'statistics','Price Transform':'statistics','Return statistics':'statistics','Cycle Indicators':'filters','Cycle and filters':'filters','Risk and performance':'risk','Forecasting':'forecast','Forecast quality':'forecast','Market microstructure':'micro'}
const overrides={ABANDS:'levels',CHANDELIER:'levels',PBANDS:'levels',MAENV:'levels',CKSP:'levels',VWMA:'volume',EVWMA:'volume',TWAP:'volume',FRACTAL_CONFIRMED:'levels',FVG_CONFIRMED:'levels',SMC:'levels',BOS_CONFIRMED:'levels',SWEEP_CONFIRMED:'levels',BREAKOUT_VOLUME:'levels',DISTANCE_TO_SWING:'levels',VSTOP:'levels',ADXVMA:'trend',CHOP:'volatility',SQZMOM:'volatility',DX:'trend',ER:'trend',VORTEX:'trend',PERCENTB:'levels',MAMA:'filters',SSF:'filters',SWAK_BUTTER:'filters',SWAK_GAUSS:'filters'}
const overlays=new Set('MA SMA EMA BOLL SAR BBI WMA DONCHIAN VWAP AVP HMA SUPERTREND ICHIMOKU KELTNER'.split(' '))
export function guideGroup(name){const d=indicatorDefinitions[name];return overrides[name]??legacyGroups[name]??categoryGroups[d?.category]??'momentum'}
export const guideGroups=Object.freeze(Object.keys(data.groups))
export function groupLabel(key,lang=locale){const g=data.groups[key];return g?loc(g[0],g[1],lang):key}
export function guideFor(name,lang=locale){
 if(isVixIndicator(name))return vixGuide(name,lang)
 if(name==='SMA')name='MA'
 const cacheKey=lang+':'+name;if(guideCache.has(cacheKey))return guideCache.get(cacheKey)
 const d=indicatorDefinitions[name];if(!d)return null
 const key=guideGroup(name),g=data.groups[key],s=data.specific[name],n=indicatorNames[name],zh=lang==='zh-Hant'?n?.[1]:n?.[0],english=s?.[0]??englishLegacy[name]??d.title,code=name==='MA'?'SMA':name
 const label=baseLocale(lang)==='en'?translateEnglish(english,lang):zh??english
 const level=starter.includes(name)?'beginner':['statistics','filters','risk','forecast','micro'].includes(key)?'expert':'advanced'
 const detail=name==='SMC'?loc('以已收盘K线确认摆动突破、缺口、订单块候选区及流动性扫掠。','Uses closed OHLCV candles to mark confirmed swing breaks, gaps, order-block candidates and liquidity sweeps.',lang):s?loc(s[1],s[2],lang):loc(g[2],g[3],lang)
 const how=name==='SMC'?loc('BOS/CHoCH 标于突破确认K线；虚线区域为失效区。参数为摆动确认根数、区域回看根数、等高低点容差（基点）。','BOS/CHoCH appear on the confirming candle; dashed zones are invalidated. Parameters: swing confirmation bars, zone lookback bars, equal-level tolerance in basis points.',lang):s?loc(s[3],s[4],lang):loc(g[4],g[5],lang)
 const caution=name==='SMC'?loc('仅为 OHLCV 价格行为约定，不证明机构订单或交易意图。','OHLCV price-action conventions only; no claim about institutional orders or intent.',lang):s?loc(s[5],s[6],lang):loc(g[6],g[7],lang)
 const keywords=[name,code,label,detail,how,caution,english,d.title,n?.[0],n?.[1],...g.slice(0,8),g[8],data.traditional[g[8]],...data.questions.filter(q=>q.slice(3).includes(name)).flatMap(q=>[q[1],q[2],data.traditional[q[1]]]),s?.[1],s?.[2],s?.[3],s?.[4]].filter(Boolean).join(' ').toLowerCase()
 const result=Object.freeze({name,code,label,english,group:key,level,detail,how,caution,specific:!!s,params:d.params,main:!!d.main||overlays.has(name),keywords,source:d.source??'PolyEase shared indicator'});guideCache.set(cacheKey,result);return result
}
export const guideNames=Object.freeze(Object.keys(indicatorDefinitions).filter(k=>k!=='SMA'))
export const centerGuideNames=Object.freeze([...guideNames,...vixIndicatorIds])
export function guideQuestions(lang=locale){return data.questions.map(([group,zh,en,...names])=>({group,label:loc(zh,en,lang),names}))}
export function guideSets(lang=locale){return data.sets.map(([id,zh,en,z,e,names])=>({id,label:loc(zh,en,lang),detail:loc(z,e,lang),names}))}
export function searchGuide(query='',group='all',{favorites=[],recent=[],preferred=[],lang=locale}={}){
 const raw=query.trim().toLowerCase(),q=raw.replace(/^(?:判断|判斷|寻找|尋找|分析|观察|觀察|怎么判断|怎麼判斷)\s*/,'').replace(/支撑阻力|支撐阻力/g,'支撑').replace(/趋势方向|趨勢方向/g,'趋势'),tokens=q.split(/\s+/).filter(Boolean)
 const pool=q?centerGuideNames:group==='start'?preferred.length?preferred:starter:group==='favorites'?favorites:group==='recent'?recent:centerGuideNames
 return [...new Set(pool)].map(n=>guideFor(n,lang)).filter(Boolean).filter(x=>(q||['start','all','favorites','recent'].includes(group)||x.group===group)&&tokens.every(t=>x.keywords.includes(t)))
 .sort((a,b)=>{if(!q)return preferred.length?((preferred.indexOf(a.name)<0?1000:preferred.indexOf(a.name))-(preferred.indexOf(b.name)<0?1000:preferred.indexOf(b.name))):0
 const rank=x=>x.code.toLowerCase()===q||x.name.toLowerCase()===q?0:x.label.toLowerCase()===q||x.english.toLowerCase()===q?1:x.code.toLowerCase().startsWith(q)?2:x.label.toLowerCase().includes(q)||x.english.toLowerCase().includes(q)?3:starter.includes(x.name)?4:5
 return rank(a)-rank(b)})
}
// Deterministic synthetic OHLCV for an actual computation preview. Never market evidence.
export const previewRows=Object.freeze(Array.from({length:240},(_,i)=>{
 const p=100+i*.11+8*Math.sin(i*.17)+3.7*Math.sin(i*.41),o=p+Math.sin(i*.7)*2,c=p+Math.cos(i*.53)*1.9,h=Math.max(o,c)+1.1+1.8*Math.abs(Math.sin(i*.91)),l=Math.min(o,c)-1.1-1.4*Math.abs(Math.cos(i*.81)),v=100+80*Math.abs(Math.sin(i*.27))+i%13*7
 return Object.freeze({timestamp:i*60000,open:o,high:h,low:l,close:c,volume:v,turnover:v*(o+c)/2})
}))
export function guidePreview(name,params){const d=indicatorDefinitions[name];const values=calculateIndicator(previewRows,name,params,60000);return {rows:previewRows,values:name==='SMC'?values.map(()=>({})):values,fields:indicatorFields(name,params),types:d.figureTypes??[]}}
export function currentReading(name,values){
 const a=values??{},v=Object.values(a).find(Number.isFinite)
 if(!Number.isFinite(v))return null
 if(name==='RSI')return v>70?loc('处于常用超买参考区间；不代表必然下跌。','Above the common overbought level; no guaranteed decline.'):v<30?loc('处于常用超卖参考区间；不代表必然上涨。','Below the common oversold level; no guaranteed rise.'):v>=50?loc('高于中线，上涨动量相对较强。','Above the midpoint; relatively stronger upward momentum.'):loc('低于中线，下跌动量相对较强。','Below the midpoint; relatively stronger downward momentum.')
 if(name==='ADX'){const z=a.adx??v;return z>=25?loc('达到常见较强趋势参考值；方向需另行判断。','At a common stronger-trend reference; direction must be checked separately.'):loc('低于常见较强趋势参考值。','Below a common stronger-trend reference.')}
 if(name==='ROC')return v>0?loc('当前价格高于比较窗口起点。','Price is higher than the comparison point.'):v<0?loc('当前价格低于比较窗口起点。','Price is lower than the comparison point.'):null
 return null
}

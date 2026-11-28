// Migration boundary only. Canonical IDs retain existing CHATS semantics.
// Name equivalence is not a claim of numerical parity with a different engine.
import {indicatorDefinitions,indicatorParams} from '../indicators.mjs'
import {DRAWING_TOOLS,validFrozenDrawingList} from '../workspace.mjs'
import {CHART_TYPES,DEFAULT_CHART,validChartSpec} from '../chart-types.mjs'
import {intervals} from '../market.mjs'
import {validCustomMinutes} from '../custom-period.mjs'
import {extraSteps} from '../drawing-shapes.mjs'
export const nameKey=s=>{const v=String(s??'').normalize('NFKC').trim().toLowerCase();return /^(?:[<>]=?|[≤≥])$/.test(v)?v:v.replace(/[^\p{L}\p{N}%]+/gu,'')}
const maps={indicator:new Map(),drawing:new Map(),chart:new Map(),operator:new Map(),kind:new Map(),shape:new Map(),scale:new Map(),placement:new Map()}
function add(type,id,names,status='exact'){
 for(const name of names.split('|'))if(name)maps[type].set(nameKey(name),{target:id,status})
}
for(const id of Object.keys(indicatorDefinitions))add('indicator',id,id)
for(const id of Object.keys(DRAWING_TOOLS))add('drawing',id,id)
for(const id of Object.keys(CHART_TYPES))add('chart',id,id)
// Explicit alias groups. Only unambiguous aliases of the native calculation
// are automatic. Differences in scaling, anchoring, displacement, or source
// are review-only, even when a familiar name appears.
const indicatorExact={
 MA:'SMA|Simple Moving Average|Moving Average (Simple)|Moving Average Simple',
 EMA:'Exponential Moving Average|Moving Average Exponential',
 WMA:'Weighted Moving Average|Moving Average Weighted',
 RSI:'Relative Strength Index|Relative Strength Index (RSI)',
 MACD:'Moving Average Convergence Divergence|Moving Average Convergence Divergence (MACD)|Moving average convergence divergence (MACD) indicator',
 ATR:'Average True Range|Average True Range (ATR)',
 BOLL:'BB|Bollinger Bands|Bollinger Bands (BB)',
 DONCHIAN:'DC|Donchian Channel|Donchian Channels|Donchian Channels (DC)',
 CCI:'Commodity Channel Index|Commodity Channel Index (CCI)',
 ROC:'Rate of Change|Rate of Change (ROC)|ROC %',
 STOCH:'Stochastic|Stochastic (STOCH)',
 AO:'Awesome Oscillator|Awesome Oscillator (AO)',
 ADL:'Accumulation/Distribution|Accumulation Distribution (ADL)|Accumulation Distribution Line',
 ADOSC:'Chaikin Oscillator', ALMA:'Arnaud Legoux Moving Average',
 AROON:'Aroon|Aroon Indicator',AROONOSC:'Aroon Oscillator',
 BOP:'Balance of Power|Balance of Power (BOP)',
 CMF:'Chaikin Money Flow|Chaikin Money Flow (CMF)',
 CKSP:'Chande Kroll Stop',CMO:'Chande Momentum Oscillator|Chande Momentum Oscillator (CMO)',
 CHOP:'Choppiness Index|Choppiness Index (CHOP)',
 CRSI:'Connors RSI|Connors RSI (CRSI)',COPPOCK:'Coppock Curve',
 DEMA:'Double EMA|Double Exponential Moving Average|Double Exponential Moving Average (EMA)|Moving Average Double',
 TEMA:'Triple EMA|Triple Exponential Moving Average|Moving Average Triple',
 EFI:"Elder's Force Index|Elder's Force Index (EFI)|Elder Force Index",
 FISHER:'Fisher Transform',
 MCGD:'McGinley Dynamic',NVI:'Negative Volume Index|Negative Volume Index (NVI)',PVI:'Positive Volume Index|Positive Volume Index (PVI)',
 PPO:'Percentage Price Oscillator|Percentage Price Oscillator (PPO)',
 PVO:'Percentage Volume Oscillator|Percentage Volume Oscillator (PVO)',
 PMO:'Price Momentum Oscillator|Price Momentum Oscillator (PMO)',
 TSI:'True Strength Index|True Strength Indicator',
 UI:'Ulcer Index',ULTOSC:'UO|Ultimate Oscillator|Ultimate Oscillator (UO)',
 VWMA:'Volume Weighted Moving Average|Volume-Weighted Moving Average (VWMA)',
 VORTEX:'Vortex Indicator',MEDPRICE:'Median Price',TYPPRICE:'Typical Price',AVGPRICE:'Average Price',
 AC:'Accelerator Oscillator|Accelerator Decelerator Oscillator',CVI:'Chaikin Volatility',
 HAMMA:'Moving Average Hamming|Hamming Moving Average',
 VOL:'Volume',ASI:'Accumulative Swing Index',LRSLOPE:'Linear Regression Slope',LSMA:'Least Squares Moving Average|Linear Regression Curve',VOSC:'Volume Oscillator',RMA:'Smoothed Moving Average|Wilder Moving Average'
}
for(const [id,aliases] of Object.entries(indicatorExact))add('indicator',id,aliases)
const indicatorReview={
 MA:'Moving Average|Moving Averages|MA Cross|Moving Average Ribbon|Moving Average Multiple|MovingAvg Cross|MovingAvg2Line Cross|Guppy Multiple Moving Average',
 ADX:'Average Directional Index|Average Directional Index (ADX)',
 ADR:'Average Daily Range (ADR) indicator|Average Daily Range',
 DMI:'Directional Movement|Directional Movement (DMI)',
 DPO:'Detrended Price Oscillator|Detrended Price Oscillator (DPO)',
 BBW:'Bollinger Bands Width|Bollinger BandWidth (BBW)|Bollinger BandWidth',
 PERCENTB:'Bollinger Bands %b (%b)|Bollinger Bands %B',
 EMV:'Ease of Movement|Ease of Movement (EOM)',
 KAMA:"Kaufman's Adaptive Moving Average (KAMA)|Kaufman Adaptive Moving Average|Moving Average Adaptive",
 HMA:'Hull Moving Average',ICHIMOKU:'Ichimoku Cloud',KELTNER:'Keltner Channels|Keltner Channels (KC)',
 KVO:'Klinger Oscillator',KST:'Know Sure Thing|Know Sure Thing (KST)',
 MASS:'Mass Index',MTM:'Momentum',MFI:'Money Flow|Money Flow (MFI)|Money Flow Index',
 OBV:'On Balance Volume|On Balance Volume (OBV)',
 SAR:'Parabolic SAR|Parabolic SAR (SAR)',
 PVT:'Price Volume Trend|Price Volume Trend (PVT)',
 RVGI:'Relative Vigor Index',RVI_VOL:'Relative Volatility Index',RVOL:'Relative Volume at Time',
 STOCHRSI:'Stochastic RSI|Stochastic RSI (STOCH RSI)',SMI:'Stochastic Momentum Index|Stochastic Momentum Index (SMI)',
 SUPERTREND:'Supertrend',TWAP:'Time Weighted Average Price',VWAP:'Volume Weighted Average Price|Volume Weighted Average Price (VWAP)',
 WR:'Williams %R|Williams %R (%R)',ALLIGATOR:'Williams Alligator',FRACTAL_CONFIRMED:'Williams fractal indicator|Williams Fractal',
 VSTOP:'Volatility Stop',CHANDELIER:'Chandelier Exit',
 STDDEV:'Standard Deviation',STDERR:'Standard Error',
 PIVOT_CLASSIC:'Pivot Points Standard',MEDIAN:'Median',
 ERI:'Bull Bear Power',TRIX:'TRIX',PERCENTRANK:'Percent Rank',DONCHIAN:'Price Channel',APO:'Price Oscillator',EMA:'EMA Cross',MAENV:'Envelope|Envelope (ENV)|Envelopes|Moving Average Channel',HV:'Historical Volatility|Volatility Close-to-Close',GKV:'Volatility O-H-L-C',REGCHANNEL:'Linear Regression|Linear Regression Channel|Standard Error Bands',TSI:'SMI Ergodic Indicator|SMI Ergodic Oscillator|SMI Ergodic Indicator/Oscillator',SPEARMAN_TREND:'Rank Correlation Index|Rank Correlation Index (RCI)'
}
for(const [id,aliases] of Object.entries(indicatorReview))for(const alias of aliases.split('|'))if(!Object.hasOwn(indicatorDefinitions,alias))add('indicator',id,alias,'confirm')
// Native display titles also provide discoverable candidates, but never
// auto-substitute a previously unknown human name or ambiguous title.
for(const [id,d] of Object.entries(indicatorDefinitions)){
 const k=nameKey(d.title);if(!maps.indicator.has(k))add('indicator',id,d.title,'confirm')
}
const patternAliases={CDLABANDONEDBABY:'Abandoned baby|Bearish Abandoned baby|Bullish Abandoned baby|Abandoned Baby Bearish|Abandoned Baby Bullish',CDLDARKCLOUDCOVER:'Dark cloud cover|Bearish Dark cloud cover',CDLDOJI:'Doji',CDLDOJISTAR:'Doji star|Bearish Doji star|Bullish Doji star',CDLTASUKIGAP:'Downside Tasuki gap|Bearish Downside Tasuki gap|Upside Tasuki gap',CDLDRAGONFLYDOJI:'Dragonfly Doji|Bullish Dragonfly Doji',CDLENGULFING:'Engulfing|Bearish Engulfing|Bullish Engulfing',CDLEVENINGDOJISTAR:'Evening Doji star|Bearish Evening Doji star',CDLEVENINGSTAR:'Evening star|Bearish Evening star',CDLRISEFALL3METHODS:'Falling three methods|Bearish Falling three methods|Rising three methods|Bullish Rising three methods',CDLGRAVESTONEDOJI:'Gravestone Doji|Bearish Gravestone Doji',CDLHAMMER:'Hammer|Bullish Hammer',CDLHANGINGMAN:'Hanging man|Bearish Hanging man',CDLHARAMI:'Harami|Bearish Harami|Bullish Harami',CDLHARAMICROSS:'Harami cross|Bearish Harami cross|Bullish Harami cross',CDLINVERTEDHAMMER:'Inverted hammer|Bullish Inverted hammer',CDLKICKING:'Kicking|Bullish Kicking|Bearish Kicking',CDLMARUBOZU:'Black Marubozu|White Marubozu',CDLMORNINGDOJISTAR:'Morning Doji star|Bullish Morning Doji star',CDLMORNINGSTAR:'Morning star|Bullish Morning star',CDLONNECK:'On neck|Bearish On neck',CDLPIERCING:'Piercing|Bullish Piercing',CDLSHOOTINGSTAR:'Shooting star',CDLSPINNINGTOP:'Spinning top black|Spinning top white',CDL3BLACKCROWS:'Three black crows',CDL3WHITESOLDIERS:'Three white soldiers',CDLTRISTAR:'Tri star|Bearish Tri star|Bullish Tri star'}
for(const [id,aliases] of Object.entries(patternAliases))for(const alias of aliases.split('|')){add('indicator',id,alias,'confirm');const parts=/^(Bullish|Bearish) (.+)$/.exec(alias);if(parts){add('indicator',id,parts[2]+' '+parts[1],'confirm');add('indicator',id,parts[2]+' ('+parts[1]+')','confirm')}}
const drawExact={segment:'Trendline|Trend Line|trend_line',straightLine:'Extended line|extended_line',rayLine:'Ray|ray_line',horizontalStraightLine:'Horizontal line|horizontal_line',horizontalRayLine:'Horizontal ray|horizontal_ray',verticalStraightLine:'Vertical line|vertical_line',simpleAnnotation:'Text|text label',simpleTag:'Price label',PE_Rectangle:'Rectangle',PE_Ellipse:'Ellipse',PE_Triangle:'Triangle',PE_PriceRange:'Price range',PE_TimeRange:'Date range',PE_DatePriceRange:'Date and price range',PE_Arrow:'Arrow',PE_ArrowUp:'Arrow mark up|Arrow up',PE_ArrowDown:'Arrow mark down|Arrow down',PE_Path:'Path',PE_Polyline:'Polyline',PE_Brush:'Brush',PE_Highlighter:'Highlighter',PE_Circle:'Circle',PE_RotatedRect:'Rotated rectangle'}
const drawReview={parallelStraightLine:'Parallel channel',fibonacciLine:'Fib retracement|Fibonacci retracement',PE_FibExtension:'Trend-based fib extension',PE_InfoLine:'Info line',PE_TrendAngle:'Trend angle',PE_Crossline:'Crossline',PE_Regression:'Regression trend',PE_FlatChannel:'Flat top/bottom',PE_Disjoint:'Disjoint channel',PE_Pitchfork:'Pitchfork',PE_InsideFork:'Inside pitchfork',PE_Schiff:'Schiff pitchfork',PE_ModSchiff:'Modified Schiff pitchfork',PE_FibChannel:'Fib channel|Fibonacci channel',PE_FibTime:'Fib time zone',PE_FibFan:'Fib speed resistance fan',PE_FibTrendTime:'Trend-based fib time',PE_FibCircles:'Fib circles',PE_FibSpiral:'Fib spiral|Fibonacci spiral',PE_FibArcs:'Fib speed resistance arcs',PE_FibWedge:'Fib wedge',PE_Pitchfan:'Pitchfan',PE_GannBox:'Gann box',PE_GannSquareFixed:'Gann square fixed',PE_GannSquare:'Gann square',PE_GannFan:'Gann fan',PE_XABCD:'XABCD pattern',PE_Cypher:'Cypher pattern|Cypher harmonic pattern',PE_ABCD:'ABCD pattern',PE_TrianglePattern:'Triangle pattern',PE_ThreeDrives:'Three drives pattern',PE_HeadShoulders:'Head and shoulders|Head and shoulders pattern',PE_ElliottImpulse:'Elliot impulse wave (12345)|Elliott impulse wave (12345)|Elliott impulse wave',PE_ElliottTriangle:'Elliot triangle wave (ABCDE)|Elliott triangle wave',PE_ElliottTriple:'Elliot triple combo wave (WXYXZ)|Elliott triple combo wave',PE_ElliottCorrective:'Elliot correction wave (ABC)|Elliott correction wave',PE_ElliottDouble:'Elliot double combo wave (WXY)|Elliott double combo wave',PE_Cyclic:'Cyclic lines',PE_TimeCycles:'Time cycles',PE_Sine:'Sine line',PE_LongPlan:'Long position',PE_ShortPlan:'Short position',PE_Forecast:'Position forecast',PE_BarsPattern:'Bars pattern|Bar pattern',PE_Ghost:'Ghost feed',PE_Sector:'Sector',PE_AnchoredVWAP:'Anchored VWAP',PE_AnchoredProfile:'Anchored volume profile',PE_VolumeProfile:'Fixed range volume profile',PE_Arc:'Arc',PE_Curve:'Curve',PE_DoubleCurve:'Double curve',PE_Note:'Note|Anchored note',PE_PriceNote:'Price note',PE_Pin:'Pin',PE_Callout:'Callout',PE_Comment:'Comment',PE_Signpost:'Signpost',PE_Table:'Table',PE_ArrowMarker:'Arrow marker',PE_Icon:'Icons|Icon|Emojis|Emoji|Flag mark'}
for(const [id,a] of Object.entries(drawExact))add('drawing',id,a)
for(const [id,a] of Object.entries(drawReview))add('drawing',id,a,'confirm')
const chartAliases={candles:'Candle|Candlestick|Candlesticks|Candlestick charts',hollow:'Hollow candles|Hollow candlesticks',bars:'Bar|Bar charts|OHLC',line:'Line charts',markers:'Line with markers|Line with markers charts',step:'Step line|Step line charts',area:'Area charts',hlcarea:'HLC area',baseline:'Baseline charts',highlow:'High-low|High-low charts',volumecandles:'Volume candles|Volume candlesticks',heikin:'Heikin Ashi|Heikin-Ashi',columns:'Column|Column charts',pnf:'Point and figure|Point & figure|P&F',linebreak:'Line break',range:'Range bars',footprint:'Volume footprint',svp:'Session volume profile|SVP',tpo:'Time price opportunity|TPO',tick:'Tick charts'}
for(const [id,a] of Object.entries(chartAliases))add('chart',id,a,['renko','range','kagi','pnf','linebreak','footprint','svp','tpo','tick'].includes(id)?'confirm':'exact')
// Canonical names stay accepted; external observed chart labels need review.
for(const [id,a] of Object.entries({gt:'Greater than|Above|>',gte:'Greater than or equal|≥',lt:'Less than|Below|<',lte:'Less than or equal|≤',crossUp:'Crossing up|Cross up|Crossover',crossDown:'Crossing down|Cross down|Crossunder',between:'Between',crossing:'Crossing',and:'AND',or:'OR',not:'NOT',consecutive:'Consecutive',timeWindow:'Time window'})){add('operator',id,id);add('operator',id,a)}
for(const id of ['renko','range','kagi','pnf','linebreak','footprint','svp','tpo','tick'])add('chart',id,id,'confirm')
for(const id of ['price','rsi','macd','drawing','condition','scanner','pine'])add('kind',id,id)
add('kind','rsi','Relative Strength Index|RSI alert');add('kind','macd','Moving Average Convergence Divergence|MACD alert');add('kind','price','Price alert');add('kind','drawing','Drawing alert');add('kind','condition','Multi-condition alert|Combined condition');add('kind','scanner','Watchlist alert|Scanner|Monitoring list');add('kind','pine','Pine Script|Pine alert')
for(const id of ['grid','horizontal','vertical','main-left','main-top'])add('shape',id,id)
add('shape','horizontal','Side by side');add('shape','vertical','Stacked');add('shape','grid','Grid layout')
for(const id of ['normal','percentage','log','indexed100'])add('scale',id,id)
add('scale','normal','Regular|Linear');add('scale','log','Logarithmic');add('scale','percentage','Percent');add('scale','indexed100','Indexed to 100')
for(const id of ['auto','main','separate'])add('placement',id,id)
add('placement','main','Overlay|Main chart');add('placement','separate','Separate pane|New pane')
export function nameMapping(type,name){
 const input=type==='drawing'?String(name??'').replace(/ drawing tools?$/i,''):name
 const key=nameKey(input),r=key&&maps[type]?.get(key)
 return r?{...r}:{status:'unsupported',target:null}
}
export const mappingChoiceKey=(type,name)=>type+':'+nameKey(name)
export function mappedName(type,name,decisions={}){
 // Preserve exact canonical native IDs (including case-sensitive Pine inputs).
 if(type==='indicator'&&Object.hasOwn(indicatorDefinitions,name))return name==='SMA'?'MA':name
 if(type==='drawing'&&Object.hasOwn(DRAWING_TOOLS,name))return name
 if(type==='chart'&&Object.hasOwn(CHART_TYPES,name))return name
 const m=nameMapping(type,name)
 if(m.status==='exact'||m.status==='confirm'&&decisions[mappingChoiceKey(type,name)]===m.target)return m.target
 throw Object.assign(Error(m.status==='confirm'?'Confirmation required: '+name+' → '+m.target:'Unsupported '+type+': '+name),{category:m.status==='confirm'?'mapping_confirmation_required':'unsupported_name',mapping:m})
}
export const periodChoiceKey=(name,monitor=false)=>'period:'+(monitor?'monitor:':'chart:')+String(name).trim()
export function migrationPeriod(value,{monitor=false,decisions={}}={}){
 const s=String(value??'').trim()
 if(Object.hasOwn(intervals,s)&&(!monitor||s!=='1w'))return {period:s}
 // TradingView uppercase M is months; lowercase m is minutes.
 const m=/^(\d+)(?:m|min|minutes?)?$/.exec(s),h=/^(\d+)\s*(?:h|H|hours?)$/.exec(s),d=/^(?:1)?[dD]$/.test(s),w=/^(?:1)?[wW]$/.test(s)
 const minutes=m?Number(m[1]):h?Number(h[1])*60:null
 const native={1:'1m',5:'5m',15:'15m',60:'1h',240:'4h',1440:'1d'}
 if(minutes!==null){if(native[minutes])return {period:native[minutes]};if(!monitor&&validCustomMinutes(minutes))return {period:'1m',customMinutes:minutes}}
 if(d)return {period:'1d'}
 if(w&&!monitor)return {period:'1w'}
 const selected=decisions[periodChoiceKey(s,monitor)];if(Object.hasOwn(intervals,selected)&&(!monitor||selected!=='1w'))return {period:selected};throw Object.assign(Error('Unsupported timeframe: '+s),{category:'unsupported_period'})
}
export function migrationChartSpec(s,decisions={}){
 if(!s)return {...DEFAULT_CHART}
 if(validChartSpec(s))return {...s}
 const chart={...s,type:mappedName('chart',s.type,decisions),scale:mappedName('scale',s.scale??'normal',decisions),side:typeof s.side==='string'?s.side.toLowerCase():s.side??'right',reverse:s.reverse??false}
 if(!validChartSpec(chart))throw Error('Invalid chart settings')
 return chart
}
export function migrationDrawing(d,decisions={}){
 const out={...d,name:mappedName('drawing',d.name,decisions)}
 if(!validFrozenDrawingList([out]))throw Error('Invalid drawing settings: '+d.name)
 // External aliases must carry enough anchors; leave canonical legacy behavior intact.
 if(out.name!==d.name){const steps=out.name.startsWith('PE_')?extraSteps(out.name):['horizontalStraightLine','verticalStraightLine','priceLine','simpleAnnotation','simpleTag'].includes(out.name)?1:2;if(out.points.length<steps)throw Error('Incomplete drawing anchors: '+d.name)}
 return out
}
export function numericParams(params){
 if(!Array.isArray(params))return params
 return params.map(v=>typeof v==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())&&Number.isFinite(Number(v))?Number(v):v)
}
const paramKeys={MA:[['length','period']],EMA:[['length','period']],WMA:[['length','period']],RSI:[['length','period']],ATR:[['length','period']],BOLL:[['length','period'],['mult','multiplier','stddev','deviation']],MACD:[['fast','fastLength'],['slow','slowLength'],['signal','signalLength','signalSmoothing']],STOCH:[['length','kLength'],['smoothK','kSmoothing'],['smoothD','dLength']],ALMA:[['length'],['offset'],['sigma']],ADX:[['diLength','length'],['adxSmoothing','smoothing']],SUPERTREND:[['atrLength','length'],['factor','multiplier']],ICHIMOKU:[['conversionLength','tenkan'],['baseLength','kijun'],['spanBLength','laggingSpan2Length'],['displacement']],KELTNER:[['length','emaLength'],['atrLength'],['mult','multiplier']],SAR:[['start'],['increment'],['max','maximum']]}
export function migrationParams(id,params){
 if(params&&typeof params==='object'&&!Array.isArray(params)){
  const pairs=Object.entries(params),keys=paramKeys[id]??(indicatorDefinitions[id]?.params.length===1?[['length','period']]:null)
  if(!keys)throw Error('Unsupported named indicator parameters')
  const used=new Set(),out=keys.map(group=>{const matches=pairs.filter(([k])=>group.some(a=>nameKey(a)===nameKey(k)));if(matches.length!==1)throw Error('Missing or ambiguous indicator parameter: '+group[0]);used.add(matches[0][0]);return matches[0][1]})
  if(used.size!==pairs.length)throw Error('Unsupported extra indicator parameters')
  params=out
 }
 return indicatorParams(id,numericParams(params))
}

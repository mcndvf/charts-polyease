// SPDX-License-Identifier: AGPL-3.0-only
// Combined with PineTS (AGPL-3.0-only) in the local Pine runner; excluded from MITNC-1.0. See LICENSING.md.
export const LIMITS = Object.freeze({ fileBytes: 512 * 1024, sourceLength: 16_384, rows: 2_000, plots: 12 })
const minutes = { '1': 1, '5': 5, '15': 15, '30': 30, '60': 60, '240': 240, '1D': 1_440 }

export function parseDataset(text) {
  if (typeof text !== 'string' || text.length > LIMITS.fileBytes ||
      new TextEncoder().encode(text).length > LIMITS.fileBytes) {
    throw new Error('OHLCV file exceeds 512 KiB.')
  }
  let data
  try { data = JSON.parse(text) } catch { throw new Error('OHLCV file must contain valid JSON.') }
  const { datasetId, source, symbol, timeframe, rows, tickSize } = data ?? {}
  const identityField = value => typeof value === 'string' && value.length <= 120 &&
    value.trim() && !/[\u0000-\u001f\u007f]/.test(value)
  if (!identityField(datasetId) || !identityField(source) || !identityField(symbol) ||
      typeof timeframe !== 'string' || !Object.hasOwn(minutes, timeframe)) {
    throw new Error('Provide datasetId, source, symbol, and timeframe (1, 5, 15, 30, 60, 240, or 1D).')
  }
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > LIMITS.rows) {
    throw new Error(`Provide 1 to ${LIMITS.rows} OHLCV rows.`)
  }

  if(tickSize!==undefined&&(!Number.isFinite(tickSize)||tickSize<1e-8||tickSize>1e6))throw Error('Invalid explicit tickSize')
  const interval = minutes[timeframe] * 60_000
  let nextOpen = 0
  const candles = rows.map((row, index) => {
    const { timestamp, open, high, low, close, volume } = row ?? {}
    if (!Number.isSafeInteger(timestamp) || timestamp < nextOpen ||
        timestamp + interval > 8.64e15 ||
        ![open, high, low, close, volume].every(Number.isFinite) ||
        high < Math.max(open, low, close) || low > Math.min(open, close) || volume < 0) {
      throw new Error(`Invalid OHLCV or overlapping timestamp in row ${index + 1}.`)
    }
    nextOpen = timestamp + interval
    return { openTime: timestamp, closeTime: nextOpen, open, high, low, close, volume }
  })
  return { identity: { datasetId, source, symbol, timeframe, ...(tickSize===undefined?{}:{tickSize}) }, candles }
}

export function nativeIndicator(source, {alertReplay=false}={}) {
  if (typeof source !== 'string' || source.length > LIMITS.sourceLength) {
    throw new Error('Pine source exceeds 16,384 characters.')
  }
  const code = source.replace(/\r\n?/g, '\n').trimStart()
  const version = /^\/\/@version=(5|6)[ \t]*\n/.exec(code)
  if (!version || /^\s*\/\/\s*@version\b/m.test(code.slice(version[0].length))) {
    throw new Error('Start with a single //@version=5 or //@version=6 directive.')
  }
  // Ignore text inside Pine strings and line comments when checking scope.
  const body = code.slice(version[0].length)
    .replace(/"(?:\\[^\n]|[^"\\\n])*"|'(?:\\[^\n]|[^'\\\n])*'|\/\/[^\n]*/g,
      token => token.startsWith('//') ? '' : /^["'](?:1|5|15|30|60|240|D|1D)["']$/.test(token) ? token : '""')
  if (!/^\s*indicator\s*\(/.test(body)) {
    throw new Error('An indicator() declaration must be the first Pine statement.')
  }
  // Narrow same-symbol, literal higher-timeframe OHLCV only. Default lookahead_off.
  // No arbitrary request expressions, explicit lookahead, or external symbols.
  const requestPattern = /\brequest\s*\.\s*security\s*\(\s*syminfo\s*\.\s*tickerid\s*,\s*["'](1|5|15|30|60|240|D|1D)["']\s*,\s*(?:open|high|low|close|volume)\s*\)/g
  const requestFree = alertReplay ? body : body.replace(requestPattern, '')
  const localRequests = alertReplay ? [] : [...body.matchAll(requestPattern)].map(m=>m[1]==='D'?'1D':m[1])
  if (/\b(?:import\s|(?:request|strategy|library)\s*\.|(?:strategy|library)\s*\(|timeframe(?:_gaps)?\s*=)/.test(requestFree) || (!alertReplay && /\b(?:alert|alertcondition)\s*\(/.test(body))) {
    throw new Error('Imports, requests, timeframe overrides, alerts, and strategies are outside the local indicator scope.')
  }
  return { code, version: Number(version[1]), localRequests }
}

// Only the user's elapsed base candles are read. The trailing partial bucket
// supplies alignment metadata to PineTS; lookahead_off never exposes its value
// before its close. Drop the leading incomplete bucket; reject interior gaps.
function localHigherProvider(identity,candles) {
  const base=minutes[identity.timeframe]*60000
  if(candles.some((r,i)=>r.openTime%base!==0||r.closeTime>Date.now()||(i&&r.openTime!==candles[i-1].closeTime)))throw Error('Higher timeframe requests require aligned, elapsed, continuous base candles')
  const cache=new Map();let invalid=null
  const reject=msg=>{invalid=msg;throw Error(msg)}
  return {
    get invalid(){return invalid},
    async getMarketData(symbol,timeframe){
      if(symbol!==identity.symbol)return reject('External symbol is not supported')
      if(timeframe==='D')timeframe='1D'
      if(timeframe===identity.timeframe)return candles.map(r=>({...r}))
      const target=minutes[timeframe]*60000
      if(!Number.isFinite(target)||target<=base||target%base!==0)return reject('Only supported literal higher timeframes are available')
      if(!cache.has(timeframe)){
        const buckets=new Map()
        for(const r of candles){
          const start=Math.floor(r.openTime/target)*target
          let b=buckets.get(start)
          if(!b){b={openTime:start,closeTime:start+target,open:r.open,high:r.high,low:r.low,close:r.close,volume:r.volume,first:r.openTime};buckets.set(start,b)}
          else {b.high=Math.max(b.high,r.high);b.low=Math.min(b.low,r.low);b.close=r.close;b.volume+=r.volume}
        }
        cache.set(timeframe,[...buckets.values()].filter(b=>b.first===b.openTime).map(({first,...b})=>b))
      }
      return cache.get(timeframe).map(r=>({...r}))
    },
    async getSymbolInfo(symbol){
      if(symbol!==identity.symbol)return reject('External symbol is not supported')
      const tick=identity.tickSize??0.01
      return {ticker:symbol,tickerid:symbol,main_tickerid:symbol,mintick:tick,minmove:1,pricescale:1/tick,pointvalue:1,mincontract:1,timezone:'UTC',currency:'USD',type:'crypto',session:'24x7'}
    },
    configure(){}
  }
}

function numericPlots(plots, barCount) {
  const result = []
  for (const [key, plot] of Object.entries(plots)) {
    if (key.startsWith('__') || !plot.data?.some(point => typeof point.value === 'number')) continue
    if (result.length >= LIMITS.plots || plot.data.length > barCount) {
      throw new Error('Output exceeds the numeric plot limit (12 series, one value per bar).')
    }
    result.push({
      title: String(plot.title ?? key).slice(0, 120),
      points: plot.data.map(({ time, value }) => ({
        timestamp: Number.isSafeInteger(time) && Math.abs(time) <= 8.64e15 ? time : null,
        value: Number.isFinite(value) ? value : null,
      })),
    })
  }
  return result
}

export async function runIndicator(engine, { source, dataset, mode }, reportParse = () => {}) {
  const alertReplay=mode==='alert-replay';
  let inputs
  try {
    inputs = parseDataset(dataset)
  } catch (error) {
    return { parse: 'not run', execution: 'not run', error: error.message }
  }

  let indicator
  let version,localRequests
  try {
    const native = nativeIndicator(source,{alertReplay})
    version = native.version;localRequests=native.localRequests
    indicator = new engine.Indicator(native.code)
    await indicator.resolveImports(null)
    // The native transpiler's closed-world verifier is enabled by default.
    const { fn } = indicator.prepare()
    if (fn._pineVersion !== version || indicator.getDeclarationType() !== 'indicator') {
      throw new Error('PineTS did not prepare the requested native indicator version.')
    }
  } catch (error) {
    return { parse: 'failed', execution: 'not run', error: String(error.message).slice(0, 500) }
  }

  reportParse()
  try {
    const { identity, candles } = inputs
    if(localRequests.some(t=>minutes[t]<=minutes[identity.timeframe]||minutes[t]%minutes[identity.timeframe]!==0))throw Error('Only supported literal higher timeframes are available')
    const provider=localRequests.length?localHigherProvider(identity,candles):null
    const pine = new engine.PineTS(provider??candles, identity.symbol, identity.timeframe,...(provider?[candles.length]:[]))
    pine.setMaxLoops(1_000)
    if(alertReplay){
      if(candles.some((r,i)=>r.closeTime>Date.now()||(i&&r.openTime!==candles[i-1].closeTime)))throw Error('Alert replay requires elapsed, continuous input bars')
      pine.setAlertMode('all')
    }
    const { plots,alerts } = await pine.run(indicator)
    if(provider?.invalid)throw Error(provider.invalid)
    let replay
    if(alertReplay){
      if(!Array.isArray(alerts)||alerts.length>10000)throw Error('Invalid or excessive alert output')
      const events=alerts.map(e=>{
        if(!['alert','alertcondition'].includes(e.type)||typeof e.id!=='string'||e.id.length>120||typeof e.message!=='string'||e.message.length>2048||!Number.isInteger(e.bar_index)||candles[e.bar_index]?.openTime!==e.time)throw Error('Invalid alert event')
        return {type:e.type,id:e.id,message:e.message,title:e.title??null,frequency:e.freq??null,barIndex:e.bar_index,barOpen:e.time,barEndExclusive:candles[e.bar_index].closeTime}
      })
      replay={mode:'historical_all',delivery:'none',externalParity:'unverified',events,sourceSha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source))),b=>b.toString(16).padStart(2,'0')).join('')}
    }
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(dataset))
    return {
      parse: 'passed', execution: 'passed', version,
      data: {
        ...identity,
        sha256: Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join(''),
        rows: candles.length,
        firstOpen: candles[0].openTime,
        lastOpen: candles.at(-1).openTime,
      },
      plots: numericPlots(plots, candles.length),
      ...(localRequests.length?{compatibility:'local_higher_timeframe_ohlcv',externalParity:'unverified'}:{}),
      ...(alertReplay?{alertReplay:replay}:{}),
    }
  } catch (error) {
    return { parse: 'passed', execution: 'failed', error: String(error.message).slice(0, 500) }
  }
}

export async function runNativeStrategy(engine, {source,dataset}, reportParse=()=>{}) {
  let inputs
  try{inputs=parseDataset(dataset)}catch(e){return{parse:'not run',execution:'not run',error:e.message}}
  const bad=error=>({parse:'failed',execution:'not run',error})
  if(typeof source!=='string'||source.length>LIMITS.sourceLength)return bad('Invalid strategy source')
  const code=source.replace(/\r\n?/g,'\n').trimStart()
  const version=/^\/\/@version=(5|6)[ \t]*\n/.exec(code)
  if(!version)return bad('Native v5/v6 required')
  const body=code.slice(version[0].length).replace(/"(?:\\[^\n]|[^"\\\n])*"|'(?:\\[^\n]|[^'\\\n])*'|\/\/[^\n]*/g,t=>t.startsWith('//')?'':'""')
  // Permit only explicitly checked market-order configuration and literal quantities.
  if (/^\s*\/\/\s*@version\b/m.test(code.slice(version[0].length)))return bad('Duplicate version directive')
  const decl=/^\s*strategy\s*\(\s*""\s*((?:,[^()]*)?)\)/.exec(body)
  if(!decl || /\b(?:import\s|request\s*\.|alert(?:condition)?\s*\(|timeframe\s*=)/.test(body))
    return bad('Only native bounded strategies without imports or external requests are supported')
  const expected={initial_capital:1000000,default_qty_type:'fixed',default_qty_value:1,commission_type:'percent',commission_value:0,slippage:0}
  const seen=new Set()
  for(const arg of decl[1].split(',').slice(1)){
    const m=/^\s*(\w+)\s*=\s*(.*?)\s*$/.exec(arg)
    if(!m||!Object.hasOwn(expected,m[1])||seen.has(m[1]))return bad('Unsupported or duplicate strategy property')
    const [_,key,v]=m;seen.add(key)
    if(key==='default_qty_type'||key==='commission_type'){
      const literal=key==='default_qty_type'?'strategy.fixed':'strategy.commission.percent'
      if(v!==literal)return bad('Only fixed quantity and percentage commission are supported')
    }else{
      if(!/^\d+(?:\.\d+)?$/.test(v))return bad('Configuration must use numeric literals')
      const n=Number(v),max=key==='commission_value'?5:key==='initial_capital'?1e9:key==='slippage'?1000:1e6
      if(!Number.isFinite(n)||n>max||(['commission_value','slippage'].includes(key)?n<0:n<=0)||(key==='slippage'&&!Number.isInteger(n)))return bad('Configuration outside supported range')
      expected[key]=n
    }
  }
  const commandsBody=body.slice(decl[0].length)
  if(/\b(?:strategy\s*\.\s*(?!entry\b|close\b|exit\b|long\b|short\b|position_size\b)|(?:strategy|library)\s*\(|library\s*\.)/.test(commandsBody))return bad('Unsupported strategy call')
  if(/\bstrategy\s*\.\s*position_size\s*(?::=|=(?!=)|[+\-*/%]=)/.test(commandsBody))return bad('Position size is read only')
  const commands=[...commandsBody.matchAll(/\bstrategy\s*\.\s*(entry|close|exit)\s*\(([^)]*)\)/g)]
  const entry=/^\s*""\s*,\s*strategy\s*\.\s*(?:long|short)\s*((?:,\s*(?:qty|limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\s*$/
  const exit=/^\s*""\s*,\s*from_entry\s*=\s*""\s*,\s*(?:limit|stop)\s*=\s*(\d+(?:\.\d+)?)\s*$/
  const positive=v=>Number.isFinite(Number(v))&&Number(v)>0&&Number(v)<=1e9
  let conditional=false,bracket=false,stopLimit=false,partial=false
  if(!commands.length||commands.some(x=>{
    if(x[1]==='close'){
      if(/^\s*""\s*$/.test(x[2]))return false
      const m=/^\s*""\s*,\s*(qty|qty_percent)\s*=\s*(\d+(?:\.\d+)?)\s*$/.exec(x[2])
      if(!m||!positive(m[2])||(m[1]==='qty_percent'?Number(m[2])>=100:Number(m[2])>1e6))return true
      partial=true;return false
    }
    if(x[1]==='exit'){
      conditional=true
      const m=exit.exec(x[2]);if(m)return !positive(m[1])
      const b=/^\s*""\s*,\s*from_entry\s*=\s*""\s*,\s*(limit|stop)\s*=\s*(\d+(?:\.\d+)?)\s*,\s*(limit|stop)\s*=\s*(\d+(?:\.\d+)?)\s*$/.exec(x[2])
      if(!b||b[1]===b[3]||!positive(b[2])||!positive(b[4]))return true
      bracket=true;return false
    }
    const m=entry.exec(x[2]);if(!m)return true
    const args=[...m[1].matchAll(/,\s*(qty|limit|stop)\s*=\s*(\d+(?:\.\d+)?)/g)]
    const names=new Set(args.map(a=>a[1]))
    if(names.has('limit')||names.has('stop'))conditional=true
    if(names.has('limit')&&names.has('stop'))stopLimit=true
    return names.size!==args.length||args.some(a=>!positive(a[2])||(a[1]==='qty'&&Number(a[2])>1e6))
  }))return bad('Only bounded literal entry, close and conditional orders supported')
  if((commandsBody.match(/\bstrategy\s*\.\s*(?:entry|close|exit)\b/g)||[]).length!==commands.length)return bad('Unsupported strategy call')
  // Restrict conditional scripts to one entry statement and at most one
  // closing statement. Reject combined conditional entry and conditional exit.
  if(conditional&&(commands.filter(x=>x[1]==='entry').length!==1||
    commands.filter(x=>x[1]!=='entry').length>1||
    (commands.some(x=>x[1]==='exit')&&commands.some(x=>x[1]==='entry'&&/\b(?:limit|stop)\s*=/.test(x[2])))))
    return bad('Conditional strategies support one entry and one closing statement, not combined conditional entry and exit')
  let partialExpected=null
  if(partial){
    if(conditional)return bad('Partial closes require market-only orders')
    // Verify a literal, single-entry schedule of one or more partial closes
    // and a final full close. No arbitrary control flow is certified.
    const rest=code.slice(version[0].length).replace(/^\s*strategy\s*\([^\n]*\)\s*\n/,'').trim()
    const blocks=[...rest.matchAll(/(?:^|\n)if bar_index == (\d+)\n[ \t]+(strategy\.(?:entry|close)\([^\n]*\))(?=\n|$)/g)]
    if(blocks.length!==commands.length||blocks.length<3||blocks.length>10||blocks.map(m=>m[0]).join('')!==rest)return bad('Partial closes require an explicit single-entry bar_index schedule')
    const first=/^strategy\.entry\("([A-Za-z0-9_-]+)",\s*strategy\.(long|short)(?:,\s*qty\s*=\s*(\d+(?:\.\d+)?))?\)$/.exec(blocks[0][2])
    if(!first)return bad('Partial closes require an explicit market entry')
    const c=inputs.candles,dir=first[2]==='long'?1:-1,entryBar=Number(blocks[0][1])+1
    const initial=Number(first[3]??expected.default_qty_value)
    if(!Number.isSafeInteger(entryBar)||entryBar>=c.length||!positive(initial))return bad('Entry must fill within the dataset')
    const slip=expected.slippage*(inputs.identity.tickSize??0)
    const entryPrice=c[entryBar].open+dir*slip
    let left=initial,lastBar=entryBar
    partialExpected=[]
    for(let i=1;i<blocks.length;i++){
      const m=/^strategy\.close\("([A-Za-z0-9_-]+)"(?:,\s*(qty|qty_percent)\s*=\s*(\d+(?:\.\d+)?))?\)$/.exec(blocks[i][2])
      const exitBar=Number(blocks[i][1])+1,final=i===blocks.length-1
      if(!m||m[1]!==first[1]||!Number.isSafeInteger(exitBar)||exitBar<=lastBar||exitBar>=c.length||final===Boolean(m[2]))return bad('Partial closes require ordered fills and final full close')
      const quantity=final?left:m[2]==='qty_percent'?left*Number(m[3])/100:Number(m[3])
      if(quantity<=0||(!final&&quantity>=left))return bad('Partial quantity must be strictly below remaining position')
      const exitPrice=c[exitBar].open-dir*slip
      if(entryPrice<=0||exitPrice<=0)return bad('Invalid slippage-adjusted price')
      const commission=(entryPrice+exitPrice)*quantity*expected.commission_value/100
      partialExpected.push({entry_time:c[entryBar].openTime,exit_time:c[exitBar].openTime,entry_price:entryPrice,exit_price:exitPrice,size:dir*quantity,commission,profit:dir*quantity*(exitPrice-entryPrice)-commission})
      left-=quantity;lastBar=exitBar
    }
  }
  // Brackets are limited to a single, statically auditable market entry and
  // a bracket placed after it. Do not accept an emulator-selected intrabar path.
  let bracketExpected=null
  if(bracket){
    const pattern=/^\s*strategy\s*\([^\n]*\)\s*\n\s*if bar_index == (\d+)\s*\n[ \t]+strategy\.entry\("([A-Za-z0-9_-]+)",\s*strategy\.(long|short)(?:,\s*qty\s*=\s*(\d+(?:\.\d+)?))?\)\s*\n\s*if bar_index == (\d+)\s*\n[ \t]+strategy\.exit\("([A-Za-z0-9_-]+)",\s*from_entry\s*=\s*"([A-Za-z0-9_-]+)",\s*(limit|stop)\s*=\s*(\d+(?:\.\d+)?),\s*(limit|stop)\s*=\s*(\d+(?:\.\d+)?)\)\s*$/
    const m=pattern.exec(code.slice(version[0].length))
    if(!m||m[2]!==m[7]||m[2]===m[6])return bad('Bracket requires explicit single bar_index entry and matching exit IDs')
    const entryBar=Number(m[1])+1,exitStart=Number(m[5])+1,dir=m[3]==='long'?1:-1
    const c=inputs.candles
    if(!Number.isSafeInteger(entryBar)||!Number.isSafeInteger(exitStart)||entryBar>=c.length||exitStart<=entryBar||exitStart>=c.length)return bad('Bracket activation must follow filled entry within dataset')
    const limit=Number(m[8]==='limit'?m[9]:m[11]),stop=Number(m[8]==='stop'?m[9]:m[11])
    const price=c[entryBar].open
    if(dir*(limit-price)<=0||dir*(price-stop)<=0)return bad('Bracket must straddle entry price')
    // The existing array provider uses a 0.01 tick grid. Limit this subset
    // to prices aligned with that grid; no claim of exchange tick parity.
    if([limit,stop,...c.flatMap(r=>[r.open,r.high,r.low,r.close])].some(v=>Math.abs(v*100-Math.round(v*100))>1e-6))return bad('Bracket requires emulator 0.01 aligned prices')
    let fill=null
    for(let i=exitStart;i<c.length;i++){
      const r=c[i]
      const openTarget=dir*(r.open-limit)>=0,openStop=dir*(r.open-stop)<=0
      if(openTarget||openStop){fill={time:r.openTime,price:r.open};break}
      const hitTarget=dir===1?r.high>=limit:r.low<=limit
      const hitStop=dir===1?r.low<=stop:r.high>=stop
      if(hitTarget&&hitStop)return bad('Ambiguous bracket: both legs touched in one bar; intrabar order unknown')
      if(hitTarget||hitStop){fill={time:r.openTime,price:hitTarget?limit:stop};break}
    }
    bracketExpected={entryTime:c[entryBar].openTime,entryPrice:price,size:dir*Number(m[4]??expected.default_qty_value),fill}
  }
  // For stop-limit, accept only one explicit entry and later market close.
  // The OHLC proof rejects any bar with an unknowable trigger/limit sequence.
  let stopLimitExpected=null
  if(stopLimit){
    const pattern=/^\s*strategy\s*\([^\n]*\)\s*\n\s*if bar_index == (\d+)\s*\n[ \t]+strategy\.entry\("([A-Za-z0-9_-]+)",\s*strategy\.(long|short)((?:,\s*(?:qty|limit|stop)\s*=\s*\d+(?:\.\d+)?)*)\)\s*\n\s*if bar_index == (\d+)\s*\n[ \t]+strategy\.close\("([A-Za-z0-9_-]+)"\)\s*$/
    const m=pattern.exec(code.slice(version[0].length))
    if(!m||m[2]!==m[6])return bad('Stop-limit requires explicit single bar_index entry and matching market close')
    const args=Object.fromEntries([...m[4].matchAll(/,\s*(qty|limit|stop)\s*=\s*(\d+(?:\.\d+)?)/g)].map(a=>[a[1],Number(a[2])]))
    const {stop,limit}=args,c=inputs.candles,dir=m[3]==='long'?1:-1,signal=Number(m[1]),closeSignal=Number(m[5])
    if(!Number.isSafeInteger(signal)||!Number.isSafeInteger(closeSignal)||closeSignal<=signal||closeSignal+1>=c.length)return bad('Stop-limit signal and close must be within dataset')
    if(dir*(c[signal].close-stop)>=0)return bad('Stop-limit must not already be triggered at placement')
    if([limit,stop,...c.flatMap(r=>[r.open,r.high,r.low,r.close])].some(v=>Math.abs(v*100-Math.round(v*100))>1e-6))return bad('Stop-limit requires emulator 0.01 aligned prices')
    let triggered=false,fill=null
    for(let i=signal+1;i<c.length;i++){
      const r=c[i],limitTouched=dir===1?r.low<=limit:r.high>=limit
      if(triggered||dir*(r.open-stop)>=0){
        triggered=true
        if(dir*(r.open-limit)<=0)fill={bar:i,price:r.open}
        else if(limitTouched)fill={bar:i,price:limit}
      }else if(dir===1?r.high>=stop:r.low<=stop){
        triggered=true
        if(dir*(stop-limit)<=0)fill={bar:i,price:stop}
        else if(limitTouched){
          if(dir*(r.close-limit)>0)return bad('Ambiguous stop-limit: trigger and limit order sequence unknown')
          fill={bar:i,price:limit}
        }
      }
      if(fill)break
    }
    if(fill&&fill.bar>closeSignal)return bad('Stop-limit fill follows scheduled close signal')
    stopLimitExpected={triggered,fill,exitBar:closeSignal+1,size:dir*(args.qty??expected.default_qty_value)}
  }
  if(expected.slippage>0&&(conditional||inputs.identity.tickSize===undefined))return bad('Nonzero slippage requires explicit dataset tickSize and market orders only')
  if(expected.slippage>0&&inputs.candles.some(r=>[r.open,r.high,r.low,r.close].some(v=>Math.abs(v/inputs.identity.tickSize-Math.round(v/inputs.identity.tickSize))>1e-6)))return bad('Market slippage fixture requires prices on declared tick grid')
  if(inputs.candles.some(r=>r.closeTime>Date.now()))return bad('Strategy requires elapsed candles only')
  if(inputs.candles.some((r,i)=>i&&r.openTime!==inputs.candles[i-1].closeTime))return bad('Strategy requires continuous candles')
  let ind
  try{ind=new engine.Indicator(code);await ind.resolveImports(null);if(ind.prepare().fn._pineVersion!==Number(version[1])||ind.getDeclarationType()!=='strategy')return bad('Strategy preparation failed')}catch(e){return bad(String(e.message).slice(0,500))}
  reportParse()
  try{
    const {identity,candles}=inputs
    // Local-only provider: tick size comes from the hashed user file, never a network lookup.
    // For old datasets retain the original array-source behavior.
    const tick=expected.slippage>0?identity.tickSize:undefined
    const local=tick===undefined?candles:{
      getMarketData:async(symbol,timeframe)=>{if(symbol!==identity.symbol||timeframe!==identity.timeframe)throw Error('Unexpected series');return candles.map(r=>({...r}))},
      getSymbolInfo:async symbol=>{if(symbol!==identity.symbol)throw Error('Unexpected symbol');return{ticker:symbol,tickerid:symbol,main_tickerid:symbol,mintick:tick,minmove:1,pricescale:1/tick,pointvalue:1,mincontract:1,timezone:'UTC',currency:'USD',type:'crypto',session:'24x7'}},
      configure(){}
    }
    const pine=new engine.PineTS(local,identity.symbol,identity.timeframe,candles.length);pine.setMaxLoops(1000)
    const out=await pine.run(ind),state=out.strategy
    if(!state||!Array.isArray(state.closedtrades)||state.closedtrades.length>candles.length||!Array.isArray(state.opentrades)||state.opentrades.length>1)throw Error('Unexpected emulator output')
    for(const [key,value] of Object.entries(expected))if(state.config[key]!==value)throw Error("Emulator configuration mismatch: "+key)
    if(conditional&&(state.closedtrades.length+state.opentrades.length>1||state.pending_orders.length>1))throw Error('Conditional fixture scope permits one trade and at most one pending order')
    const trades=state.closedtrades.map(t=>{
      const {entry_time,exit_time,entry_price,exit_price,size,commission,profit}=t
      if(![entry_time,exit_time,entry_price,exit_price,size,commission,profit].every(Number.isFinite)||size===0||commission<0||exit_time<=entry_time)throw Error('Unexpected trade')
      return {entry_time,exit_time,entry_price,exit_price,size,commission,profit}
    })
    if(bracketExpected){
      const x=bracketExpected,t=trades[0],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b))
      if(x.fill){
        if(trades.length!==1||state.opentrades.length||state.pending_orders.length||t.entry_time!==x.entryTime||t.exit_time!==x.fill.time||!near(t.entry_price,x.entryPrice)||!near(t.exit_price,x.fill.price)||!near(t.size,x.size))throw Error('Bracket emulator disagrees with independent OHLC check')
      }else if(trades.length||state.opentrades.length!==1||state.pending_orders.length!==1)throw Error('Bracket pending state disagrees with independent OHLC check')
    }
    if(stopLimitExpected){
      const x=stopLimitExpected,t=trades[0],near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b))
      if(x.fill){
        if(trades.length!==1||state.opentrades.length||state.pending_orders.length||t.entry_time!==candles[x.fill.bar].openTime||t.exit_time!==candles[x.exitBar].openTime||!near(t.entry_price,x.fill.price)||!near(t.exit_price,candles[x.exitBar].open)||!near(t.size,x.size))throw Error('Stop-limit emulator disagrees with independent OHLC check')
      }else if(trades.length||state.opentrades.length||state.pending_orders.length!==1||state.pending_orders[0].type!=='stop-limit'||Boolean(state.pending_orders[0]._stopTriggered)!==x.triggered)throw Error('Stop-limit pending state disagrees with independent OHLC check')
    }
    if(partialExpected){
      const near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b))
      if(trades.length!==partialExpected.length||state.opentrades.length||state.pending_orders.length||trades.some((t,i)=>Object.keys(partialExpected[i]).some(k=>!near(t[k],partialExpected[i][k])))||!near(state.netprofit,partialExpected.reduce((n,t)=>n+t.profit,0)))throw Error('Partial close emulator disagrees with independent position and fee calculation')
    }
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(dataset))
    return {parse:'passed',execution:'passed',version:Number(version[1]),data:{...identity,sha256:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join(''),rows:candles.length,firstOpen:candles[0].openTime,lastOpen:candles.at(-1).openTime},plots:numericPlots(out.plots,candles.length),strategy:{engine:'PineTS 0.13.1 bounded broker emulator',trades,openCount:state.opentrades.length,pendingCount:state.pending_orders.length,netProfit:state.netprofit,initialCapital:state.initial_capital,defaultQtyType:state.config.default_qty_type,defaultQtyValue:state.config.default_qty_value,commissionValue:state.config.commission_value,slippage:state.config.slippage,slippageTickSize:expected.slippage>0?tick:null,partialClosePolicy:partialExpected?'remaining-position quantity/percent; independently checked':null,bracketPolicy:bracketExpected?"reject ambiguous OHLC; independently checked":null,stopLimitPolicy:stopLimitExpected?"reject ambiguous OHLC; independently checked":null,stopLimitState:stopLimitExpected?(stopLimitExpected.fill?"filled_closed":stopLimitExpected.triggered?"triggered_pending":"untriggered_pending"):null}}
  }catch(e){return {parse:'passed',execution:'failed',error:String(e.message).slice(0,500)}}
}

// Migration mode delegates native language execution to the pinned transpiler,
// not a new Pine parser. It never upgrades execution into verified parity.
export async function runAdvancedStrategy(engine,{source,dataset},reportParse=()=>{}){
  const bad=error=>({parse:'failed',execution:'not run',error,compatibility:'unsupported'})
  let inputs
  try{inputs=parseDataset(dataset)}catch(e){return {parse:'not run',execution:'not run',error:e.message}}
  if(typeof source!=='string'||source.length>LIMITS.sourceLength)return bad('Invalid strategy source')
  const code=source.replace(/\r\n?/g,'\n').trimStart()
  const v=/^\/\/@version=(5|6)[ \t]*\n/.exec(code)
  if(!v||/^\s*\/\/\s*@version\b/m.test(code.slice(v[0].length)))return bad('Single native v5/v6 directive required')
  const body=code.slice(v[0].length).replace(/"(?:\\[^\n]|[^"\\\n])*"|'(?:\\[^\n]|[^'\\\n])*'|\/\/[^\n]*/g,t=>t.startsWith('//')?'':'""')
  if(!/^\s*strategy\s*\(/.test(body)||/\b(?:import\s|(?:request|library)\s*\.|library\s*\(|alert(?:condition)?\s*\(|timeframe(?:_gaps)?\s*=)/.test(body))return bad('External requests, imports, timeframe overrides and alert delivery are unsupported')
  // These features require external market context or have known upstream
  // semantics gaps. Do not silently simulate them as supported.
  if(/\b(?:oca_name|oca_type|use_bar_magnifier|calc_on_every_tick|calc_on_order_fills|currency|margin_long|margin_short|backtest_fill_limits_assumption|close_entries_rule|fill_orders_on_standard_ohlc)\s*=|\bstrategy\s*\.\s*(?:oca|risk|convert_to_account|convert_to_symbol|margin_liquidation_price)\b/.test(body))return bad('Unsupported OCA, account/risk, intrabar recalculation, FX or custom timing semantics')
  const onClose=/\bprocess_orders_on_close\s*=\s*true\b/.test(body),immediate=/\bimmediately\s*=\s*true\b/.test(body)
  const customTiming=/\b(?:process_orders_on_close|immediately)\s*=/.test(body)
  if(customTiming){
    // A market-only strategy can use the alternate close-price timing.
    // Conditional orders, loops with mixed timing, and dynamic timing
    // arguments remain outside the checked subset.
    if(/\b(?:limit|stop|profit|loss|trail_points|trail_offset|trail_price)\s*=|\bstrategy\s*\.\s*(?:exit|order|cancel|cancel_all)\s*\(/.test(body)||
       [...body.matchAll(/\b(?:process_orders_on_close|immediately)\s*=\s*([^,\n)]+)/g)].some(m=>!['true','false'].includes(m[1].trim()))||
       (onClose&&immediate))return bad('Custom timing is limited to literal market-only orders')
  }
  const {identity,candles}=inputs
  if(candles.some((r,i)=>r.closeTime>Date.now()||r.low<=0||(i&&r.openTime!==candles[i-1].closeTime)))return bad('Advanced strategy requires positive, continuous, elapsed candles')
  // Never allow an implicit min tick for an explicit tick-based order parameter.
  const tick=identity.tickSize
  if(/\b(?:slippage|profit|loss|trail_points|trail_offset|trail_price)\s*=/.test(body)&&tick===undefined)return bad('Explicit dataset tickSize is required for tick-based strategy options')
  let ind
  try{
    ind=new engine.Indicator(code);await ind.resolveImports(null)
    if(ind.prepare().fn._pineVersion!==Number(v[1])||ind.getDeclarationType()!=='strategy')return bad('Native strategy preparation failed')
  }catch(e){return bad(String(e.message).slice(0,500))}
  reportParse()
  try{
    const local=tick===undefined?candles:{
      getMarketData:async(symbol,timeframe)=>{if(symbol!==identity.symbol||timeframe!==identity.timeframe)throw Error('Unexpected series');return candles.map(r=>({...r}))},
      getSymbolInfo:async symbol=>{if(symbol!==identity.symbol)throw Error('Unexpected symbol');return{ticker:symbol,tickerid:symbol,main_tickerid:symbol,mintick:tick,minmove:1,pricescale:1/tick,pointvalue:1,mincontract:1,timezone:'UTC',currency:'USD',type:'crypto',session:'24x7'}},
      configure(){}
    }
    const pine=new engine.PineTS(local,identity.symbol,identity.timeframe,candles.length);pine.setMaxLoops(1000)
    const out=await pine.run(ind),state=out.strategy
    if(!state||!['closedtrades','opentrades','pending_orders'].every(k=>Array.isArray(state[k])&&state[k].length<=10000))throw Error('Invalid or excessive order output')
    const config=state.config
    if(!config||!Number.isFinite(config.initial_capital)||config.initial_capital<=0||config.initial_capital>1e9||!Number.isSafeInteger(config.pyramiding)||config.pyramiding<0||config.pyramiding>20||!Number.isFinite(config.default_qty_value)||config.default_qty_value<=0||config.default_qty_value>1e9||!['fixed','cash','percent_of_equity'].includes(config.default_qty_type)||!['percent','cash_per_order','cash_per_contract'].includes(config.commission_type)||!Number.isFinite(config.commission_value)||config.commission_value<0||config.commission_value>1e6||!Number.isSafeInteger(config.slippage)||config.slippage<0||config.slippage>1000||(config.slippage>0&&tick===undefined))throw Error('Unsupported or excessive strategy configuration')
    if(config.calc_on_every_tick||config.calc_on_order_fills||config.use_bar_magnifier||Boolean(config.process_orders_on_close)!==onClose||config.backtest_fill_limits_assumption||config.fill_orders_on_standard_ohlc||config.currency!=='USD'||config.margin_long!==(v[1]==='5'?0:100)||config.margin_short!==(v[1]==='5'?0:100))throw Error('Unsupported effective strategy configuration')
    const validTimes=new Set(candles.map(r=>r.openTime))
    const trade=(t,closed)=>{
      if(!validTimes.has(t.entry_time)||!Number.isFinite(t.entry_price)||t.entry_price<=0||!Number.isFinite(t.size)||t.size===0)throw Error('Invalid trade entry')
      const row={entry_id:String(t.entry_id).slice(0,120),entry_time:t.entry_time,entry_price:t.entry_price,size:t.size}
      if(closed){
        if(!validTimes.has(t.exit_time)||t.exit_time<t.entry_time||![t.exit_price,t.commission,t.profit].every(Number.isFinite)||t.exit_price<=0||t.commission<0)throw Error('Invalid trade exit')
        Object.assign(row,{exit_id:String(t.exit_id??'').slice(0,120),exit_time:t.exit_time,exit_price:t.exit_price,commission:t.commission,profit:t.profit})
      }
      return row
    }
    const trades=state.closedtrades.map(t=>trade(t,true)),openTrades=state.opentrades.map(t=>trade(t,false))
    const near=(a,b)=>Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(b))
    if(![state.position_size,state.netprofit].every(Number.isFinite)||!near(state.position_size,openTrades.reduce((n,t)=>n+t.size,0))||!near(state.netprofit,trades.reduce((n,t)=>n+t.profit,0)))throw Error('Position or closed profit reconciliation failed')
    const pending=state.pending_orders.map(o=>{
      if(!['market','limit','stop','stop-limit'].includes(o.type)||!Number.isFinite(o.qty)||o.qty<0||!Number.isFinite(o.direction))throw Error('Invalid pending order')
      const r={id:String(o.id).slice(0,120),type:o.type,qty:o.qty,direction:o.direction,stopTriggered:Boolean(o._stopTriggered)}
      for(const key of ['limit','stop','profit','loss','trail_price','trail_points','trail_offset','qty_percent'])if(Number.isFinite(o[key]))r[key]=o[key]
      return r
    })
    const sha=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('')
    return {parse:'passed',execution:'passed',compatibility:'execution_only',externalParity:'unverified',version:Number(v[1]),sourceSha256:await sha(source),data:{...identity,sha256:await sha(dataset),rows:candles.length,firstOpen:candles[0].openTime,lastOpen:candles.at(-1).openTime},plots:numericPlots(out.plots,candles.length),strategy:{engine:'PineTS 0.13.1 native migration',trades,openTrades,pending,openCount:openTrades.length,pendingCount:pending.length,positionSize:state.position_size,netProfit:state.netprofit,configuration:{initialCapital:config.initial_capital,pyramiding:config.pyramiding,defaultQtyType:config.default_qty_type,defaultQtyValue:config.default_qty_value,commissionType:config.commission_type,commissionValue:config.commission_value,slippage:config.slippage,processOrdersOnClose:onClose,explicitImmediateClose:immediate,tickSize:tick??null,marginLong:config.margin_long,marginShort:config.margin_short},accountingReconciled:true,limitations:['Execution only; no per-script independent fill proof','OHLC intrabar path and broker assumptions are not TradingView verified','No external data, real orders or notifications']}}
  }catch(e){return {parse:'passed',execution:'failed',compatibility:'unsupported_or_failed',error:String(e.message).slice(0,500)}}
}

if (typeof DedicatedWorkerGlobalScope !== 'undefined' && globalThis instanceof DedicatedWorkerGlobalScope) {
  // This source runs only as part of the single CSP-protected Worker response.
  // CSP also blocks script loads and connections if an API is added by a browser.
  for (const name of [
    'fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'EventSource', 'WebTransport',
    'RTCPeerConnection', 'webkitRTCPeerConnection', 'importScripts', 'Worker', 'SharedWorker',
    'BroadcastChannel', 'indexedDB', 'caches',
  ]) {
    Object.defineProperty(globalThis, name, { value: undefined, configurable: false, writable: false })
  }
  if ('serviceWorker' in navigator) {
    Object.defineProperty(navigator, 'serviceWorker', { value: undefined, configurable: false, writable: false })
  }
  globalThis.addEventListener('message', async ({ data, ports: [port] }) => {
    if (!port) return
    port.postMessage({ type: 'loaded' })
    const runner=data.mode==='advanced-strategy'?runAdvancedStrategy:data.mode==='strategy'?runNativeStrategy:runIndicator
    const result = await runner(globalThis.PineTSLib, data, () => port.postMessage({ type: 'parsed' }))
    port.postMessage({ type: 'result', result })
    port.close()
  }, { once: true })
}

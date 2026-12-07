import test from 'node:test'
import assert from 'node:assert/strict'
import {previewTradingViewWatchlist,migrationCore,appendMigrationLayout} from '../public/migrate/core.mjs'
const catalog=[{coin:'BTC'},{coin:'ETH'},{coin:'BINANCE:SPOT:BTCUSDT'},{coin:'BINANCE:USDM:BTCUSDT'},{coin:'@12',pair:'ETH/USDC'},{coin:'xyz:AAPL'}]
test('TradingView mapping preserves exact venue and product identity',()=>{
 const r=previewTradingViewWatchlist('\uFEFF###Crypto\nHYPERLIQUID:BTCUSD.P,BINANCE:BTCUSDT,BINANCE:BTCUSDT.P,HYPERLIQUID:ETH/USDC,NASDAQ:AAPL,COINBASE:BTCUSD,BINANCE:ETHUSDT,HYPERLIQUID:BTCUSD.P,HYPERLIQUID:PERP:xyz:AAPL:USD:TRADE',catalog)
 assert.deepEqual(r.mapped.map(x=>x.coin),['BTC','BINANCE:SPOT:BTCUSDT','BINANCE:USDM:BTCUSDT','@12','xyz:AAPL'])
 assert.equal(r.unsupported.length,3);assert.equal(r.duplicates.length,1)
})
test('watchlist capacity is independent of layout count',()=>{
 const c=Array.from({length:30},(_,i)=>({coin:'T'+i}))
 const r=previewTradingViewWatchlist(c.map(x=>'HYPERLIQUID:'+x.coin+'USD.P').join(','),c)
 assert.equal(r.mapped.length,30)
 const core=migrationCore({watch:r.mapped.map(x=>x.coin),panes:[{coin:'T0',period:'1h'}]})
 assert.equal(core.watch.length,30);assert.equal(core.layout,1)
})
test('save separate named layout; never overwrite current workspace or existing layout',()=>{
 const initial=migrationCore({watch:['BTC'],panes:[{coin:'BTC',period:'1h'}]})
 const migrated=migrationCore({watch:['ETH'],panes:[{coin:'ETH',period:'5m',indicators:[{name:'EMA',calcParams:[20]}]}]})
 const next=appendMigrationLayout(initial,'TV',migrated)
 assert.deepEqual(next.panes,initial.panes);assert.deepEqual(next.watch,initial.watch);assert.equal(initial.savedLayouts,undefined)
 assert.equal(next.savedLayouts[0].value.panes[0].coin,'ETH')
 assert.throws(()=>appendMigrationLayout(next,'TV',migrated),/migration_name_exists/)
 assert.throws(()=>appendMigrationLayout({...initial,savedLayouts:Array.from({length:16},(_,i)=>({name:'x'+i,value:initial}))},'TV',migrated),/migration_layout_limit/)
})
test('no automatic mapping from unlisted or ambiguous markets',()=>{
 const r=previewTradingViewWatchlist('BTC,COINBASE:BTCUSD,HYPERLIQUID:ETH/USDC,HYPERLIQUID:FOOUSD.P',[...catalog,{coin:'@13',pair:'ETH/USDC'}])
 assert.equal(r.mapped.length,0);assert.equal(r.unsupported.length,4)
 assert.throws(()=>migrationCore({watch:['BTC'],panes:[{coin:'ETH',period:'1h'}]}),/invalid_migration_pane/)
})
import {migrationIndicator} from '../public/migrate/core.mjs'
import {prepareMigrationPine,verifyMigrationPine,migrationPineError,migrateDirectSymbolSelectors} from '../public/migrate/pine.mjs'
import {migrationAlert,readMigrationAlert,migrationAlertKey} from '../public/migrate/alerts.mjs'
import {runMitIndicator} from '../public/pine/mit-worker.mjs'
import {runResinHistory} from '../services/pine/resin-runner.bundle.mjs'
import {executeWorkspacePine} from '../public/workspace-pine.mjs'
test('simple moving average migrates to arithmetic MA, not the KLine smoothed SMA',()=>{
 assert.equal(migrationIndicator('SMA',[20]).name,'MA')
 assert.deepEqual(migrationIndicator('Bollinger Bands',[20,2]).calcParams,[20,2])
 assert.throws(()=>migrationIndicator('MACD',[26,12,9]))
})
test('migration classifies dependencies separately without calling syntax errors missing data',()=>{
 assert.equal(migrationPineError('library \'a/b/1\' has no source'),'missing_library')
 assert.equal(migrationPineError('Explicit tickSize required'),'missing_tick_size')
 assert.equal(migrationPineError('Pine combined dataset exceeds 512 KiB'),'dataset_limit')
 assert.equal(migrationPineError('Missing exact observed context'),'missing_context')
 assert.equal(migrationPineError('Unsupported Pine context selector'),'unsupported')
 assert.equal(migrationPineError('Missing continuous candle history'),'missing_history')
})
test('actual engine, legacy conversion and exact contexts on controlled candles',async()=>{
 const now=Date.UTC(2026,0,1),interval=3600000
 const history=async(spec,t,n)=>Array.from({length:Math.min(n,200)},(_,i)=>({timestamp:t-Math.min(n,200)*spec.interval+i*spec.interval,open:100+i,high:103+i,low:98+i,close:101+i,volume:10}))
 const known=new Set(['BTC','ETH']),run=i=>i.mode==='resin-history'?runResinHistory(i):runMitIndicator(i)
 const execute=(s,r,c)=>executeWorkspacePine(s,r,c,run)
 const {setting,convertedFrom}=await prepareMigrationPine({name:'Old SMA',original:'//@version=4\nstudy("Old SMA", overlay=true)\nplot(sma(close, 20))',mode:'indicator'})
 assert.equal(convertedFrom,4);assert.equal(setting.placement,'main')
 const result=await verifyMigrationPine({setting,coin:'BTC',period:'1h',known,history,now,execute})
 assert.equal(result.execution,'passed');assert.equal(result.plots,1)
 const ctx=await prepareMigrationPine({name:'Other market',original:'//@version=6\nindicator("Other")\nplot(request.security("ETH","60",close))',mode:'resin-history'})
 const r=await verifyMigrationPine({setting:ctx.setting,coin:'BTC',period:'1h',known,history,now,execute})
 assert.equal(r.contexts,1)
 await assert.rejects(()=>verifyMigrationPine({setting:ctx.setting,coin:'BTC',period:'1h',known:new Set(['BTC']),history,now,execute}))
 await assert.rejects(()=>verifyMigrationPine({setting,coin:'BTC',period:'1h',known,history:async(...args)=>(await history(...args)).filter((_,i)=>i!==10),now,execute}),/continuous/)
})
test('large supported script selects Resin without changing its declaration',async()=>{
 const original='//@version=6\nindicator("Large")\n'+('// '+ 'x'.repeat(98)+'\n').repeat(170)+'plot(close)'
 const r=await prepareMigrationPine({name:'Large',original},async()=>({recommended:'resin-history'}))
 assert.ok(original.length>16384);assert.equal(r.setting.mode,'resin-history');assert.equal(r.setting.source,original)
})
test('alert draft preserves operator and market, never activates or invents a Binance monitor',()=>{
 const d=migrationAlert({coin:'BTC',period:'1h',kind:'price',op:'crossUp',value:70000})
 assert.equal(d.expression.op,'crossUp');assert.equal(d.expression.right.value,70000)
 assert.deepEqual(readMigrationAlert({getItem:k=>k===migrationAlertKey?JSON.stringify(d):null}),d)
 assert.throws(()=>migrationAlert({coin:'BINANCE:SPOT:BTCUSDT',period:'1h',kind:'price',op:'gt',value:1}))
 assert.throws(()=>migrationAlert({coin:'BTC',period:'1h',kind:'rsi',op:'gt',value:101,params:14}))
 const p=migrationAlert({coin:'BTC',period:'1m',kind:'pine',title:'Up',source:'//@version=6\nindicator("A")\nalertcondition(close>open,"Up","Up")'})
 assert.equal(p.expression.op,'pineAlert');assert.equal(p.policy.period,'1m')
})

test('direct TradingView Pine symbol selectors map only exact verified venues',()=>{
 const source='//@version=6\nindicator("BINANCE:BTCUSDT")\n// request.security("HYPERLIQUID:BTCUSD.P","60",close)\nplot(request.security("HYPERLIQUID:ETHUSD.P","60",close))\nplot(request.security("COINBASE:BTCUSD","60",close))'
 const r=migrateDirectSymbolSelectors(source,catalog)
 assert.deepEqual(r.mappings,[{input:'HYPERLIQUID:ETHUSD.P',target:'HYPERLIQUID:PERP:ETH:USD:TRADE'}])
 assert.ok(r.source.includes('request.security("HYPERLIQUID:PERP:ETH:USD:TRADE","60",close)'))
 assert.ok(r.source.includes('indicator("BINANCE:BTCUSDT")'))
 assert.ok(r.source.includes('// request.security("HYPERLIQUID:BTCUSD.P","60",close)'))
 assert.ok(r.source.includes('request.security("COINBASE:BTCUSD","60",close)'))
})

test('legacy TradingView Binance PERP maps only to the exact listed perpetual',()=>{
 const r=previewTradingViewWatchlist('BINANCE:BTCUSDTPERP,BINANCE:BTCUSDT.P,BINANCE:BTCUSDT,BINANCE:NOTLISTEDUSDTPERP,BINANCE:BTCUSDT_PREMIUM,BYBIT:BTCUSDTPERP',catalog)
 assert.deepEqual(r.mapped.map(x=>x.coin),['BINANCE:USDM:BTCUSDT','BINANCE:SPOT:BTCUSDT'])
 assert.equal(r.duplicates.length,1);assert.equal(r.unsupported.length,3)
 const noFutures=previewTradingViewWatchlist('BINANCE:BTCUSDTPERP',catalog.filter(x=>x.coin!=='BINANCE:USDM:BTCUSDT'))
 assert.equal(noFutures.mapped.length,0);assert.equal(noFutures.unsupported.length,1)
})

test('combined CHATS migration package uses verified exact identities and preserves chart specification and drawings',async()=>{
 const {readMigrationPackage,migrationPackagePane}=await import('../public/migrate/core.mjs')
 const p=readMigrationPackage(JSON.stringify({format:'charts-tradingview-migration.v1',watchlist:['HYPERLIQUID:BTCUSD.P','BINANCE:ETHUSDT'],theme:'light',shape:'horizontal',panes:[{symbol:'HYPERLIQUID:BTCUSD.P',period:'5m',chart:{type:'line',scale:'normal',side:'right',reverse:false,line:'#123456'},drawings:[{id:'migration-drawing',name:'horizontalStraightLine',points:[{timestamp:123,value:456}],color:'#123456'}]},{symbol:'BINANCE:ETHUSDT',period:'4h'}]}))
 const catalog=[{coin:'BTC'},{coin:'BINANCE:SPOT:ETHUSDT'}],panes=p.panes.map(x=>migrationPackagePane(x,catalog))
 const core=migrationCore({watch:catalog.map(x=>x.coin),panes,theme:p.theme,shape:p.shape})
 assert.equal(core.layout,2);assert.equal(core.panes[0].chart.line,'#123456');assert.equal(core.panes[0].drawingsByMarket['HYPERLIQUID:PERP:BTC:USD:TRADE'][0].id,'migration-drawing')
 assert.throws(()=>migrationPackagePane({...p.panes[1],symbol:'COINBASE:ETHUSD'},catalog),/invalid_migration_pane/)
 assert.throws(()=>readMigrationPackage(JSON.stringify({...p,format:'tradingview'})),/invalid_migration_package/)
})

test('M5 explicit Pine inputs run with imported values, including legacy and Resin history',async()=>{
 const {applyMigrationInputs}=await import('../public/migrate/pine-inputs.mjs')
 const original='//@version=6\nindicator("Inputs")\nlength = input.int(20, "Length", minval=1, maxval=100)\nshow = input.bool(false, "Show")\naverage = ta.sma(close,length)\nplot(show ? average : close)'
 const bound=applyMigrationInputs(original,{length:5,show:true})
 assert.match(bound.source,/input.int\(5,/);assert.match(bound.source,/input.bool\(true,/)
 assert.throws(()=>applyMigrationInputs(original,{length:101}),/Unsupported Pine input/)
 assert.throws(()=>applyMigrationInputs(original,{unknown:5}),/Unsupported Pine input/)
 assert.match(applyMigrationInputs(original,{length:'5'}).source,/input.int\(5,/);assert.match(applyMigrationInputs(original,{Length:'5'}).source,/input.int\(5,/);assert.throws(()=>applyMigrationInputs(original,{length:'5x'}),/Unsupported Pine input/)
 const rows=Array.from({length:100},(_,i)=>({timestamp:Date.UTC(2026,0,1)+i*3600000,open:i+100,high:i+102,low:i+99,close:i+101,volume:10}))
 for(const mode of ['indicator','resin-history']){
  const {setting}=await prepareMigrationPine({name:'Imported inputs',original,mode,inputValues:{length:5,show:true}})
  const run=i=>mode==='resin-history'?runResinHistory(i):runMitIndicator(i)
  const result=await executeWorkspacePine(setting,rows,{symbol:'HYPERLIQUID:PERP:BTC:USD:TRADE',interval:3600000},run)
  assert.equal(result.result.execution,'passed',JSON.stringify(result.result.error))
  assert.equal(result.result.plots[0].points.at(-1).value,198)
 }
 const legacy=await prepareMigrationPine({name:'Legacy inputs',original:'//@version=4\nstudy("Old")\nlength = input(20, type=input.integer)\nplot(sma(close,length))',mode:'indicator',inputValues:{length:5}})
 assert.match(legacy.setting.source,/input.int\(5/);assert.equal(legacy.convertedFrom,4)
})

test('M7 MACD, compound, drawing and watchlist migration preserve conditions and explicit scope',async()=>{
 const {packageMigrationAlert,migrationScanner}=await import('../public/migrate/alerts.mjs')
 const price={op:'gt',left:{kind:'close',period:'1h'},right:{kind:'constant',value:100}}
 const macd=migrationAlert({coin:'BTC',kind:'macd',period:'1h',op:'crossUp',params:[6,13,5]})
 assert.equal(macd.expression.right.field,'signal');assert.deepEqual(macd.expression.left.params,[6,13,5])
 const compound={op:'and',children:[price,macd.expression]}
 const a=migrationAlert({coins:['BTC','ETH'],kind:'condition',period:'1h',expression:compound})
 assert.deepEqual(a.coins,['BTC','ETH']);assert.deepEqual(a.expression,compound)
 const drawing={id:'trend',name:'straightLine',points:[{timestamp:0,value:100},{timestamp:3600000,value:110}]}
 const d=packageMigrationAlert({symbol:'HYPERLIQUID:BTCUSD.P',kind:'drawing',drawingId:'trend',period:'1h',op:'crossUp'},catalog,[{coin:'BTC',period:'1h',drawingsByMarket:{'HYPERLIQUID:PERP:BTC:USD:TRADE':[drawing]}}],['BTC'])
 assert.deepEqual(d.expression.right.geometry,drawing)
 const scan=packageMigrationAlert({kind:'scanner',name:'Momentum',scope:'watchlist',expression:compound},catalog,[],['BTC','ETH'])
 assert.deepEqual(scan,migrationScanner({name:'Momentum',coins:['BTC','ETH'],expression:compound}))
 assert.throws(()=>packageMigrationAlert({kind:'scanner',name:'Momentum',symbols:['HYPERLIQUID:BTCUSD.P','COINBASE:BTCUSD'],expression:compound},catalog,[],['BTC','ETH']))
 assert.throws(()=>migrationScanner({name:'Too many',coins:Array.from({length:17},(_,i)=>'T'+i),expression:price}))
 assert.throws(()=>migrationAlert({coins:['BTC','ETH'],kind:'drawing',period:'1h',op:'crossUp',drawing:undefined}))
})


test('market recovery normalizes exact syntax, offers explicit replacements, and rejects unverified choices',async()=>{
 const {migrationTokens,migrationCandidates,migrationMarketError,migrationPackagePane}=await import('../public/migrate/core.mjs')
 const c=[...catalog,{coin:'xyz:NVDA',names:['NVIDIA']}]
 assert.deepEqual(migrationTokens('\uFEFF### Crypto\n symbol , '),[])
 const r=previewTradingViewWatchlist('binance:btcusdt, HYPERLIQUID:ETHUSDC,HYPERLIQUID:XYZ:NVDAUSD.P,COINBASE:BTCUSD,BTC',c)
 assert.deepEqual(r.mapped.map(x=>x.coin),['BINANCE:SPOT:BTCUSDT','@12','xyz:NVDA'])
 assert.equal(r.unsupported.length,2)
 assert.ok(migrationCandidates('COINBASE:BTCUSD',c).includes('BTC'))
 assert.ok(!migrationCandidates('BYBIT:BTCUSDT.P',c).includes('BINANCE:SPOT:BTCUSDT'))
 assert.ok(migrationCandidates('NASDAQ:NVDA',c).includes('xyz:NVDA'))
 assert.equal(previewTradingViewWatchlist('COINBASE:BTCUSD',c).mapped.length,0)
 const selected=previewTradingViewWatchlist('COINBASE:BTCUSD',c,{'COINBASE:BTCUSD':'BTC'})
 assert.deepEqual(selected.substitutions,[{input:'COINBASE:BTCUSD',coin:'BTC'}])
 assert.equal(previewTradingViewWatchlist('COINBASE:BTCUSD',c,{'COINBASE:BTCUSD':'FAKE'}).mapped.length,0)
 assert.equal(migrationPackagePane({symbol:'COINBASE:BTCUSD',period:'1h'},c,{'COINBASE:BTCUSD':'BTC'}).coin,'BTC')
 assert.equal(migrationMarketError('COINBASE:BTCUSD',c,['Binance Spot']),'ambiguous_market')
 assert.equal(migrationMarketError('COINBASE:BTCUSD',c),'ambiguous_market')
 assert.equal(migrationMarketError('OANDA:EURUSD',c),'provider_setup_required')
 assert.equal(migrationMarketError('BINANCE:UNLISTEDUSDT',c),'missing_market')
 assert.equal(migrationMarketError('invalid ? symbol',c),'invalid_symbol')
 assert.equal(migrationMarketError('NYSE:UNKNOWN',c),'provider_setup_required')
})

test('official migration name inventory has a disposition and verified target for every source row',async()=>{
 const {auditRows}=await import('../tools/acceptance/tradingview-name-audit.mjs')
 const rows=auditRows()
 assert.ok(rows.length>=990)
 for(const row of rows){assert.ok(['exact','confirm','unsupported','source_required','data_source_required','different_item_type'].includes(row.status),row.name);assert.ok(row.source.startsWith('https://www.tradingview.com/'),row.name);if(['exact','confirm'].includes(row.status))assert.ok(row.target,row.name)}
 assert.equal(rows.find(r=>r.name==='Cumulative Volume Index (CVI)').status,'unsupported')
 assert.equal(rows.find(r=>r.name==='MACD Strategy').status,'source_required')
 assert.equal(rows.find(r=>r.name==='1M'&&r.category==='resolutions').status,'confirm')
 assert.equal(rows.filter(r=>r.category==='financials').length,273)
})

test('names, named parameters, chart types, exact and custom timeframes preserve canonical semantics',async()=>{
 const {migrationIndicatorItem,migrationPackagePane,migrationTemplate,migrationCore}=await import('../public/migrate/core.mjs')
 const {migrationPeriod,mappingChoiceKey,periodChoiceKey,migrationChartSpec,migrationDrawing}=await import('../public/migrate/name-map.mjs')
 assert.deepEqual(migrationIndicatorItem({name:'Exponential Moving Average',params:{Length:'20'},placement:'Overlay'}),{name:'EMA',calcParams:[20],placement:'main',source:'raw'})
 assert.equal(migrationIndicator('BB',[20,2]).name,'BOLL')
 assert.equal(migrationIndicator('Stochastic',[14,3,3]).name,'STOCH')
 assert.throws(()=>migrationIndicator('Moving Average',[20]),/Confirmation required/)
 assert.equal(migrationIndicator('Moving Average',[20],'auto',undefined,{[mappingChoiceKey('indicator','Moving Average')]:'MA'}).name,'MA')
 assert.throws(()=>migrationIndicator('MACD Strategy',[12,26,9]))
 assert.throws(()=>migrationIndicatorItem({name:'EMA',params:{Length:20,period:20}}))
 assert.throws(()=>migrationIndicatorItem({name:'EMA',params:{Length:20,offset:3}}))
 assert.equal(migrationChartSpec({type:'Heikin Ashi'}).type,'heikin')
 assert.throws(()=>migrationChartSpec({type:'Renko'}),/Confirmation required/)
 assert.equal(migrationChartSpec({type:'Renko'}, {[mappingChoiceKey('chart','Renko')]:'renko'}).type,'renko')
 assert.deepEqual(migrationPeriod('60'),{period:'1h'});assert.deepEqual(migrationPeriod('1H'),{period:'1h'});assert.deepEqual(migrationPeriod('D'),{period:'1d'})
 assert.deepEqual(migrationPeriod('30m'),{period:'1m',customMinutes:30});assert.deepEqual(migrationPeriod('2h'),{period:'1m',customMinutes:120})
 assert.throws(()=>migrationPeriod('1M'),/Unsupported timeframe/)
 assert.deepEqual(migrationPeriod('1M',{decisions:{[periodChoiceKey('1M')]:'1w'}}),{period:'1w'})
 assert.throws(()=>migrationPeriod('30',{monitor:true}),/Unsupported timeframe/)
 const line={id:'line',name:'Trend Line',points:[{timestamp:100,value:100},{timestamp:200,value:110}]}
 assert.equal(migrationDrawing(line).name,'segment')
 const issues=[]
 const p=migrationPackagePane({symbol:'HYPERLIQUID:BTCUSD.P',period:'120',chart:{type:'Candles'},drawings:[line,{...line,id:'bad',name:'Impossible drawing'}]},catalog,{}, {},(d,e)=>issues.push(d.name))
 assert.equal(p.customMinutes,120);assert.deepEqual(issues,['Impossible drawing'])
 assert.equal(p.drawingsByMarket['HYPERLIQUID:PERP:BTC:USD:TRADE'].length,1)
 assert.equal(migrationCore({watch:['BTC'],panes:[p]}).panes[0].customMinutes,120)
 assert.equal(migrationTemplate('indicatorFavorites','Exponential Moving Average'),'EMA')
 assert.equal(migrationTemplate('chartTemplates',{name:'C',value:{type:'Candles'}}).value.type,'candles')
})

test('Pine selector confirmations are inherited without editing titles/comments or unrelated quoted strings',async()=>{
 const {migrationLiteralMarkets,migrateDirectSymbolSelectors}=await import('../public/migrate/pine.mjs')
 const source='//@version=6\nindicator("COINBASE:BTCUSD")\n// request.security("COINBASE:ETHUSD","60",close)\nplot(request.security("COINBASE:BTCUSD","60",close))\nplot(request.security("binance:btcusdt","60",close))'
 assert.deepEqual(migrationLiteralMarkets(source),['COINBASE:BTCUSD','binance:btcusdt'])
 const result=migrateDirectSymbolSelectors(source,catalog,{'COINBASE:BTCUSD':'BTC'})
 assert.equal(result.mappings.length,2);assert.match(result.source,/indicator\("COINBASE:BTCUSD"\)/)
 assert.match(result.source,/request.security\("HYPERLIQUID:PERP:BTC:USD:TRADE"/)
 const {applyMigrationInputs}=await import('../public/migrate/pine-inputs.mjs')
 const pine='length = input.int(20, "Moving Average Length", minval=1, maxval=50)'
 assert.match(applyMigrationInputs(pine,{'Moving Average Length':'30'}).source,/input.int\(30,/)
 assert.throws(()=>applyMigrationInputs(pine,{'Moving Average Length':'99'}))
 assert.throws(()=>applyMigrationInputs(pine+'\nother = input.int(10, "Moving Average Length")',{'Moving Average Length':'30'}))
 assert.throws(()=>applyMigrationInputs(pine,{length:30,'Moving Average Length':31}))
})

test('alert names and equivalent operator syntax preserve conditions; unsupported monitors and substituted thresholds stay blocked',async()=>{
 const {packageMigrationAlert,normalizeMigrationExpression}=await import('../public/migrate/alerts.mjs')
 const p=migrationAlert({coin:'BTC',period:'60',kind:'Price alert',op:'Greater than',value:100})
 assert.equal(p.policy.period,'1h');assert.equal(p.expression.op,'gt')
 const c=migrationAlert({coin:'BTC',period:'60',kind:'price',op:'Crossing',value:100})
 assert.deepEqual(c.expression.children.map(x=>x.op),['crossUp','crossDown'])
 const expression={op:'Greater than',left:{kind:'indicator',period:'60',name:'Exponential Moving Average',params:{length:'20'},field:'p0'},right:{kind:'constant',value:100}}
 assert.equal(normalizeMigrationExpression(expression).left.name,'EMA')
 assert.throws(()=>migrationAlert({coin:'BTC',period:'60',kind:'price',op:'Moving up %',value:100}))
 assert.throws(()=>packageMigrationAlert({symbol:'COINBASE:BTCUSD',kind:'price',period:'60',op:'Greater than',value:100},catalog,[],['BTC'],{'COINBASE:BTCUSD':'BTC'}),/Review substituted/)
})

test('catalog failures are scoped to the requested source, not unrelated markets',async()=>{
 const {migrationMarketError}=await import('../public/migrate/core.mjs')
 assert.equal(migrationMarketError('BINANCE:FOOUSDT',catalog,['Binance Spot']),'catalog_unavailable')
 assert.equal(migrationMarketError('BINANCE:FOOUSDT.P',catalog,['Binance Spot']),'missing_market')
 assert.equal(migrationMarketError('HYPERLIQUID:FOOUSD.P',catalog,['Hyperliquid']),'catalog_unavailable')
 assert.equal(migrationMarketError('HYPERLIQUID:xyz:FOOUSD.P',catalog,['XYZ']),'catalog_unavailable')
 assert.equal(migrationMarketError('OANDA:EURUSD',catalog,['Binance Spot']),'provider_setup_required')
 assert.equal(migrationMarketError('invalid ? symbol',catalog,['Hyperliquid']),'invalid_symbol')
 const r=previewTradingViewWatchlist('HYPERLIQUID:BTCUSD.P,BINANCE:FOOUSDT',catalog)
 assert.equal(r.mapped.length,1);assert.equal(r.unsupported.length,1)
})


test('manual indicator migration preserves source, visibility, placement and explicit color',async()=>{
 const {migrationIndicatorItem}=await import('../public/migrate/core.mjs')
 const indicator=migrationIndicatorItem({name:'EMA',params:[20,50],placement:'separate',source:'displayed',visible:false,color:'#123456'})
 assert.deepEqual(indicator,{name:'EMA',calcParams:[20,50],placement:'separate',source:'displayed',visible:false,color:'#123456'})
 assert.throws(()=>migrationIndicatorItem({name:'EMA',params:[20],source:'unknown'}))
 assert.throws(()=>migrationIndicatorItem({name:'EMA',params:[20],color:'not-a-color'}))
})

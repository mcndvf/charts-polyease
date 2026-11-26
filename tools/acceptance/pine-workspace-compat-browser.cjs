const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),{pathToFileURL}=require('node:url')
;(async()=>{
 const root=require('node:path').resolve(__dirname,'../..')
 const {startAccounts}=await import(pathToFileURL(root+'/services/accounts/server.mjs'))
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[],snapshotCoins=[],subscriptions=[];let stream,latestEth,lowerRows,latestBtc;const tickSnapshots=new Map()
  p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.stack)});p.on('console',m=>{if(m.type()==='error')console.error('CONSOLE',m.text())});p.on('requestfailed',r=>console.error('FAILED',r.url(),r.failure()))
  await p.addInitScript(()=>{
   const NativeWorker=window.Worker
   window.Worker=class extends NativeWorker {
    constructor(url,options){super(url,options);if(String(url).includes('pine-resin-runner.js'))window.__lastResinWorker=this}
   }
   window.__paint={label:0,table:0,line:0,box:0,fill:0}
   for(const method of ['fillText','stroke','strokeRect','fill']){
    const old=CanvasRenderingContext2D.prototype[method]
    CanvasRenderingContext2D.prototype[method]=function(...args){
     if(method==='fillText'&&args[0]==='PINE_LABEL_TEST')window.__paint.label++
     if(method==='fillText'&&args[0]==='PINE_TABLE_TEST')window.__paint.table++
     if(method==='stroke'&&this.strokeStyle.toLowerCase()==='#ff9800')window.__paint.line++
     if(method==='strokeRect'&&this.strokeStyle.toLowerCase()==='#9c27b0')window.__paint.box++
     if(method==='fill'&&this.fillStyle.includes('33, 150, 243'))window.__paint.fill++
     return old.apply(this,args)
    }
   }
  })
  await p.route('https://api.hyperliquid.xyz/info',async r=>{const q=r.request().postDataJSON();if(q.type==='spotMetaAndAssetCtxs')return r.fulfill({json:[{tokens:[{index:0,name:'USDC'},{index:1,name:'BTC'}],universe:[{name:'@10',tokens:[1,0]}]},[{coin:'@10',dayNtlVlm:'100'}]]});if(q.type==='metaAndAssetCtxs'){const universe=q.dex?[]:[{name:'BTC'},{name:'ETH'},{name:'SOL'}];return r.fulfill({json:[{universe},universe.map(()=>({dayNtlVlm:'100'}))]})};if(q.type==='meta')return r.fulfill({json:{universe:[{name:'BTC'},{name:'ETH'}]}});if(!q.req)return r.fulfill({json:[]});if(tickSnapshots.has(q.req.startTime)&&q.req.endTime===q.req.startTime+3600000-1)return r.fulfill({json:[tickSnapshots.get(q.req.startTime)]});snapshotCoins.push(q.req.coin);const ms=q.req.interval==='1m'?60000:3600000,start=Math.floor(Date.now()/ms)*ms-499*ms;const k=q.req.coin==='ETH'?2:1,rows=Array.from({length:500},(_,i)=>({s:q.req.coin,i:q.req.interval,t:start+i*ms,T:start+(i+1)*ms-1,o:String((100+i)*k),h:String((104+i)*k),l:String((98+i)*k),c:String((102+i)*k),v:'10'}));if(q.req.coin==='BTC'&&q.req.interval==='1m')lowerRows=rows;if(q.req.coin==='BTC'&&q.req.interval==='1h')latestBtc=rows.at(-1);if(q.req.coin==='ETH'){latestEth=rows.at(-2);return r.fulfill({json:rows.slice(0,-2)})}return r.fulfill({json:rows})})
  await p.routeWebSocket('wss://api.hyperliquid.xyz/ws',ws=>{stream=ws;ws.onMessage(m=>{const q=JSON.parse(m);if(q.method==='subscribe')subscriptions.push(q.subscription)})})
  // Force the public isolated MIT worker even on loopback.
  await p.route('**/pine/runner.js',async r=>{const response=await r.fetch({url:origin+'/account/pine-mit-runner.js'});await r.fulfill({response})})
  await p.route('**/vendor/klinecharts.min.js*',async r=>{const response=await r.fetch();await r.fulfill({response,body:(await response.text())+';window.__charts=new WeakMap();{const k=window.klinecharts;window.klinecharts={...k,init:(el,...args)=>{const c=k.init(el,...args);window.__charts.set(el,c);return c}}}'})})
  await p.goto(origin);await p.locator('#welcome-connect').click({timeout:6000});await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('500 根'))
  const script='//@version=6\nindicator("Drawing",overlay=true,max_lines_count=3,max_boxes_count=3,max_labels_count=3)\nln=line.new(bar_index-1,high,bar_index,low,color=color.orange)\nbox.new(bar_index-1,high,bar_index,low,border_color=color.purple)\nlabel.new(bar_index,high,"PINE_LABEL_TEST",color=color.red)\np=plot(close)\nq=plot(open)\nfill(p,q,color.new(color.blue,80))\nvar t=table.new(position.top_right,2,1)\nif barstate.islast\n    table.cell(t,0,0,"PINE_TABLE_TEST")\n    table.merge_cells(t,0,0,1,0)'
  await p.locator('#pine-workspace').evaluate(e=>e.click());await p.locator('.pine-source-editor').fill(script);await p.locator('#confirm').click()
  await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].some(v=>v.name.startsWith('PE_PINE_')&&v.extendData?.drawings?.length===10)},{},{timeout:15000})
  await p.waitForFunction(()=>Object.values(window.__paint).every(v=>v>0),{},{timeout:10000})
  assert.deepEqual(errors,[])
  const script2='//@version=6\nindicator("External and library")\nimport owner/Math/1 as m\nplot(m.twice(request.security("ETH","60",close)),title="External")'
  const libraries=[{id:'owner/Math/1',source:'//@version=6\nlibrary("Math")\nexport twice(float x) => x*2'}]
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('.pine-source-editor').fill(script2)
  await p.locator('#dialogBody details summary').click();
  await p.getByRole('textbox',{name:'Pine library source pack (JSON)'}).fill(JSON.stringify(libraries))
  await p.locator('#dialogBody input[type=checkbox]').check()
  await p.locator('#confirm').click()
  const value=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));const v=[...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.name.startsWith('PE_PINE_')&&v.extendData?.plots?.[0]?.title==='External');return v?.extendData?.plots?.[0]?.points?.at(-1)?.value})
  await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));const v=[...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.name.startsWith('PE_PINE_')&&v.extendData?.plots?.[0]?.title==='External');return v?.extendData?.plots?.[0]?.points?.some(p=>Number.isFinite(p.value))},{},{timeout:15000})
  assert.ok(snapshotCoins.includes('ETH'),JSON.stringify(snapshotCoins))
  assert.ok(subscriptions.some(x=>x.type==='candle'&&x.coin==='ETH'),JSON.stringify(subscriptions))
  const expected=Number(latestEth.c)*2
  assert.equal(await value(),null)
  stream.send(JSON.stringify({channel:'candle',data:latestEth}))
  for(let i=0;i<30&&await value()!==expected;i++)await p.waitForTimeout(200)
  assert.equal(await value(),expected,'new elapsed ETH candle must refresh Pine without BTC tick')
  const current={...latestEth,c:String(Number(latestEth.c)+1),h:String(Number(latestEth.h)+1)}
  // Send an observed update to the already elapsed external candle, followed
  // by a current bar. The application must not use a forming external value.
  // Existing feed ignores older bars, so instead verify closed-history value
  // remains unchanged when the forming bar updates.
  const forming={...current,t:current.t+3600000,T:current.T+3600000,c:'5000',h:'5001'}
  stream.send(JSON.stringify({channel:'candle',data:forming}))
  await p.waitForTimeout(1300)
  assert.equal(await value(),expected)
  assert.deepEqual(errors,[])
  const externalValue=await value()
  const script3='//@version=6\nindicator("Dynamic visuals")\nplot(close-open,color=close>open?#00FF00:#FF0000,style=plot.style_histogram,title="Histogram")\nif close>open\n    label.new(bar_index,high,"PINE_DYNAMIC_"+str.tostring(close))'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('.pine-source-editor').fill(script3)
  await p.locator('#dialogBody details summary').click();
  await p.getByRole('textbox',{name:'Pine library source pack (JSON)'}).fill('')
  await p.locator('#confirm').click()
  await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));const v=[...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.extendData?.plots?.[0]?.title==='Histogram');return v?.figures?.[0]?.type==='bar'&&v?.result?.some(p=>p.pc0==='#00FF00')&&v?.extendData?.drawings?.some(d=>d.text.startsWith('PINE_DYNAMIC_'))},{},{timeout:15000})
  assert.deepEqual(errors,[])
  const script4='//@version=6\nindicator("Intrabars")\na=request.security_lower_tf(syminfo.tickerid,"1",close)\nplot(a.size(),title="Intrabar count")\nplot(a.size()>0?a.last():na,title="Intrabar last")\nfloat total=0\nfor v in a\n    total+=v\nplot(total,title="Intrabar sum")'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('.pine-source-editor').fill(script4)
  await p.locator('#dialogBody input[type=checkbox]').check()
  await p.locator('#confirm').click()
  const getLower=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.extendData?.plots?.[0]?.title==='Intrabar count')?.extendData?.plots})
  for(let i=0;i<50&&!(await getLower());i++)await p.waitForTimeout(200)
  const lower=await getLower()
  assert.ok(lower?.length===3,'lower timeframe plots absent')
  assert.ok(lowerRows?.length===500)
  assert.ok(subscriptions.some(x=>x.coin==='BTC'&&x.interval==='1m'))
  const point=lower[0].points.findIndex(p=>p.value===60)
  assert.ok(point>=0,'no complete 60-minute group')
  const start=lower[0].points[point].timestamp,group=lowerRows.filter(r=>r.t>=start&&r.t<start+3600000)
  assert.equal(group.length,60)
  assert.equal(lower[1].points[point].value,Number(group.at(-1).c))
  assert.equal(lower[2].points[point].value,group.reduce((s,r)=>s+Number(r.c),0))
  assert.deepEqual(errors,[])
  console.log('CHROMIUM_PINE_LOWER_CONTEXT_PASS',JSON.stringify({count:60,last:lower[1].points[point].value,sum:lower[2].points[point].value}))
  const script5='//@version=6\nindicator("Resin historical candidate",overlay=true)\ntype State\n    array<float> values\nvar State s=State.new(array.new_float())\ns.values.push(close)\nplot(s.values.last(),title="Resin historical")\nvar l=line.new(0,low,bar_index,high,color=color.orange)\nline.set_xy2(l,bar_index,high)'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-history"]')}).selectOption('resin-history')
  assert.equal(await p.locator('#dialogBody input[type=checkbox]').isDisabled(),true)
  await p.locator('.pine-source-editor').fill(script5)
  await p.locator('#confirm').click()
  const history=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.extendData?.plots?.[0]?.title==='Resin historical')?.extendData})
  for(let i=0;i<50&&!(await history());i++)await p.waitForTimeout(200)
  const historical=await history()
  assert.ok(historical,'Resin workspace plot absent')
  assert.equal(historical.plots[0].points.length,499)
  assert.equal(historical.plots[0].points.at(-1).value,600)
  assert.equal(historical.drawings.length,1)
  assert.deepEqual(errors,[])
  await p.evaluate(()=>{window.__resinText=[];const old=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(...a){if(typeof a[0]==='string'){const key=['PE_BOX_TEXT','PE_LEFT','PE_UP','PE_MARK'].find(x=>a[0].includes(x));if(key)window.__resinText.push(key);}return old.apply(this,a)}})
  const visual='//@version=6\nindicator("Resin drawing",overlay=true)\nplot(close,title="Resin drawing")\nif barstate.islast\n    box.new(bar_index-8,high+2,bar_index,low-2,text="PE_BOX_TEXT")\n    label.new(bar_index-3,close,"PE_LEFT",style=label.style_label_left)\n    label.new(bar_index-4,close,"PE_UP",style=label.style_label_up)\nplotchar(bar_index>490,char="",text="PE_MARK",location=location.top)'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-history"]')}).selectOption('resin-history')
  await p.locator('.pine-source-editor').fill(visual)
  await p.locator('#confirm').click()
  try{await p.waitForFunction(()=>['PE_BOX_TEXT','PE_LEFT','PE_UP','PE_MARK'].every(x=>window.__resinText.includes(x)),{},{timeout:15000})}catch(e){console.log('TEXT_DEBUG',await p.evaluate(()=>({text:window.__resinText,indicators:[...((window.__charts.get(document.querySelector('#charts .pane.selected .canvas')))?.getIndicatorByPaneId('candle_pane')?.values()??[])].map(i=>({titles:i.extendData?.plots?.map(p=>p.title),drawings:i.extendData?.drawings?.slice(-12)})),body:document.body.innerText.slice(-700)})));throw e}
  console.log('CHROMIUM_RESIN_TEXT_DRAWINGS_PASS',JSON.stringify([...new Set(await p.evaluate(()=>window.__resinText))]))
  const contextSource='//@version=6\nindicator("Resin context",overlay=true)\nplot(request.security(expression=close,timeframe="60",symbol="ETH"),title="Resin ETH")\nplot(request.security(symbol="",timeframe="1",expression=close),title="Resin lower")\nstring selected=bar_index%2==0?"ETH":"BTC"\nstring tf="60"\nplot(request.security(selected,tf,close),title="Resin named context")\nplot(request.security(symbol="",timeframe=timeframe.period,expression=close),title="Resin chart default")'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-history"]')}).selectOption('resin-history')
  await p.locator('.pine-source-editor').fill(contextSource)
  await p.locator('#confirm').click()
  const getResinContexts=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.extendData?.plots?.[0]?.title==='Resin ETH')?.extendData?.plots})
  for(let i=0;i<50&&!(await getResinContexts());i++)await p.waitForTimeout(200)
  const rc=await getResinContexts()
  assert.ok(rc?.length===4,'Resin context plots absent')
  assert.equal(rc[0].points.at(-1).value,Number(latestEth.c))
  const lowerExpected=lowerRows.filter(r=>r.t>=rc[1].points.at(-1).timestamp&&r.t<rc[1].points.at(-1).timestamp+3600000).at(-1)
  assert.equal(rc[1].points.at(-1).value,Number(lowerExpected.c))
  assert.deepEqual(errors,[])
  console.log('CHROMIUM_RESIN_CONTEXT_PASS',JSON.stringify({eth:rc[0].points.at(-1).value,lower:rc[1].points.at(-1).value,formingEthExcluded:true}))
  assert.equal(rc[2].points.at(-1).value,Number(latestEth.c))
  assert.equal(rc[2].points.at(-2).value,599)
  console.log('CHROMIUM_RESIN_NAMED_CONTEXT_PASS',JSON.stringify({eth:rc[2].points.at(-1).value,btc:rc[2].points.at(-2).value}))
  assert.equal(rc[3].points.at(-1).value,600)
  console.log('CHROMIUM_RESIN_REQUIRED_REQUEST_ARGS_PASS',JSON.stringify({named:rc[0].points.at(-1).value,lower:rc[1].points.at(-1).value,chart:rc[3].points.at(-1).value}))


  await p.evaluate(()=>{window.__batchPaint={table:0,background:0,fill:0};window.__tableRect=null;const f=CanvasRenderingContext2D.prototype.fillText,r=CanvasRenderingContext2D.prototype.fillRect,z=CanvasRenderingContext2D.prototype.fill;CanvasRenderingContext2D.prototype.fillText=function(...a){if(a[0]==='PE_BATCH_TABLE'){window.__batchPaint.table++;window.__tableFont=this.font;}return f.apply(this,a)};CanvasRenderingContext2D.prototype.fillRect=function(...a){if(String(this.fillStyle).includes('18, 52, 86'))window.__batchPaint.background++;if(String(this.fillStyle).toLowerCase()==='#5a317c')window.__tableRect=a;return r.apply(this,a)};CanvasRenderingContext2D.prototype.fill=function(...a){if(['#12ab34','#34ab12'].includes(String(this.fillStyle).toLowerCase()))window.__batchPaint.fill++;return z.apply(this,a)}})
  const batchVisual='//@version=6\nindicator("Batch visuals",overlay=true)\np=plot(close,title="Batch fill")\nq=plot(open)\nfill(p,q,close>open?#12AB34:#34AB12)\nbgcolor(color.new(#123456,80))\nvar t=table.new(position.top_right,1,1)\nif barstate.islast\n    table.cell(t,0,0,"PE_BATCH_TABLE",width=20,height=10,text_color=color.white,bgcolor=#5A317C,tooltip="old",text_formatting=text.format_bold)\n    table.cell_set_tooltip(t,0,0,"PE_CELL_TOOLTIP")\n    table.cell_set_text_font_family(t,0,0,font.family_monospace)\n    table.cell_set_width(t,0,0,30)\n    table.cell_set_height(t,0,0,15)'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-history"]')}).selectOption('resin-history')
  await p.locator('.pine-source-editor').fill(batchVisual)
  await p.locator('#confirm').click()
  await p.waitForFunction(()=>Object.values(window.__batchPaint).every(v=>v>0),{},{timeout:15000})
  console.log('CHROMIUM_RESIN_BATCH_VISUALS_PASS',JSON.stringify(await p.evaluate(()=>window.__batchPaint)))
  const tableGeometry=await p.evaluate(()=>{const chart=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),bounds=chart.getDom('candle_pane','main').getBoundingClientRect();return {rect:window.__tableRect,paneWidth:bounds.width,paneHeight:bounds.height}})
  assert.ok(tableGeometry.rect)
  assert.ok(Math.abs(tableGeometry.rect[2]-tableGeometry.paneWidth*.30)<2,JSON.stringify(tableGeometry))
  assert.ok(Math.abs(tableGeometry.rect[3]-tableGeometry.paneHeight*.15)<2,JSON.stringify(tableGeometry))
  console.log('CHROMIUM_RESIN_TABLE_DIMENSIONS_PASS',JSON.stringify(tableGeometry))
  const cell=await p.evaluate(()=>{const chart=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),b=chart.getDom('candle_pane','main').getBoundingClientRect(),r=window.__tableRect;return {x:b.left+r[0]+r[2]/2,y:b.top+r[1]+r[3]/2,font:window.__tableFont,left:b.left+10,top:b.top+10}})
  assert.match(cell.font,/bold/);assert.match(cell.font,/monospace/)
  await p.mouse.move(cell.x,cell.y)
  const tip=p.locator('#charts .pane.selected .pine-table-tooltip')
  await tip.waitFor({state:'visible',timeout:5000})
  assert.equal(await tip.textContent(),'PE_CELL_TOOLTIP')
  await p.mouse.move(cell.left,cell.top)
  await tip.waitFor({state:'hidden',timeout:5000})
  console.log('CHROMIUM_RESIN_TABLE_TOOLTIP_FONT_PASS',JSON.stringify({font:cell.font,hover:true,cleared:true}))


  await p.evaluate(()=>{window.__objectPaint={polyline:0,linefill:0,table:0,curve:0,customCandle:0,customBar:0,arrow:0};const body=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...a){if(String(this.fillStyle).toLowerCase()==="#1234ab")window.__objectPaint.customCandle++;return body.apply(this,a)};const bez=CanvasRenderingContext2D.prototype.bezierCurveTo;CanvasRenderingContext2D.prototype.bezierCurveTo=function(...a){window.__objectPaint.curve++;return bez.apply(this,a)};const f=CanvasRenderingContext2D.prototype.fillText,z=CanvasRenderingContext2D.prototype.fill,k=CanvasRenderingContext2D.prototype.stroke;CanvasRenderingContext2D.prototype.fillText=function(...a){if(a[0]==='PE_MERGED_TABLE')window.__objectPaint.table++;return f.apply(this,a)};CanvasRenderingContext2D.prototype.fill=function(...a){if(String(this.fillStyle).toLowerCase()==='#34cd56')window.__objectPaint.linefill++;if(String(this.fillStyle).toLowerCase()==='#56ab12')window.__objectPaint.arrow++;return z.apply(this,a)};CanvasRenderingContext2D.prototype.stroke=function(...a){if(String(this.strokeStyle).toLowerCase()==='#12cd34')window.__objectPaint.polyline++;if(String(this.strokeStyle).toLowerCase()==='#ab1234')window.__objectPaint.customBar++;return k.apply(this,a)}})
  const objectVisual='//@version=6\nindicator("Drawing objects",overlay=true)\nvar line a=na\nvar line b=na\nvar polyline p=na\nvar linefill f=na\nvar t=table.new(position.top_right,2,1)\nif barstate.islast\n    a:=line.new(bar_index-4,close-1,bar_index,close+1,extend=extend.right)\n    b:=line.new(bar_index-4,close+1,bar_index,close-1,extend=extend.right)\n    f:=linefill.new(a,b,#34CD56)\n    p:=polyline.new(array.from(chart.point.from_index(bar_index-4,close),chart.point.from_index(bar_index-2,close+2),chart.point.from_index(bar_index,close)),curved=true,line_color=#12CD34)\n    table.cell(t,0,0,"Initial")\n    table.merge_cells(t,0,0,1,0)\n    table.cell_set_text(t,0,0,"PE_MERGED_TABLE")\nplotcandle(open,high,low,close,color=#1234AB)\nplotbar(open,high,low,close,color=#AB1234)\nplotarrow(1,colorup=#56AB12,minheight=5,maxheight=20)'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-history"]')}).selectOption('resin-history')
  await p.locator('.pine-source-editor').fill(objectVisual)
  await p.locator('#confirm').click()
  await p.waitForFunction(()=>Object.values(window.__objectPaint).every(v=>v>0),{},{timeout:15000})
  console.log('CHROMIUM_RESIN_OBJECT_LIFECYCLE_PASS',JSON.stringify(await p.evaluate(()=>window.__objectPaint)))
  await p.evaluate(()=>{
   window.__nativeColorPaint=0
   const old=CanvasRenderingContext2D.prototype.fill
   CanvasRenderingContext2D.prototype.fill=function(...a){if(String(this.fillStyle).toLowerCase()==='#2a7b91')window.__nativeColorPaint++;return old.apply(this,a)}
  })
  const nativeColorSource='//@version=6\nindicator("Native color",overlay=true)\nbarcolor(bar_index%2==0?#2A7B91:na,offset=1)'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-history"]')}).selectOption('resin-history')
  await p.locator('.pine-source-editor').fill(nativeColorSource)
  await p.locator('#confirm').click()
  await p.waitForFunction(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return c?.pePineBarColors?.size>0&&window.__nativeColorPaint>0},{},{timeout:15000})
  const nativeColor=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas')),rows=c.getDataList();return {count:c.pePineBarColors.size,paint:window.__nativeColorPaint,first:c.pePineBarColors.get(rows[0].timestamp)??null,second:c.pePineBarColors.get(rows[1].timestamp)?.toLowerCase()}})
  assert.equal(nativeColor.first,null);assert.equal(nativeColor.second,'#2a7b91');assert.ok(nativeColor.count>200)
  console.log('CHROMIUM_RESIN_NATIVE_BARCOLOR_PASS',JSON.stringify(nativeColor))
  await p.evaluate(()=>{
   window.__seriesPaint={}
   const colors=['#a14371','#b25482','#c36593','#d476a4','#e587b5','#f698c6','#a7a9d7']
   for(const method of ['stroke','fill','fillRect']){
    const old=CanvasRenderingContext2D.prototype[method]
    CanvasRenderingContext2D.prototype[method]=function(...args){
     const color=String(method==='stroke'?this.strokeStyle:this.fillStyle).toLowerCase()
     if(colors.includes(color))window.__seriesPaint[color]=(window.__seriesPaint[color]??0)+1
     return old.apply(this,args)
    }
   }
  })
  const seriesSource='//@version=6\nindicator("Series styles",overlay=true)\nplot(close,title="Shifted",offset=1,color=#a14371)\nplot(close,title="Histogram",style=plot.style_histogram,histbase=590,color=#b25482)\nplot(close,title="Step",style=plot.style_stepline,color=#c36593)\nplot(close,title="Step break",style=plot.style_steplinebr,color=#d476a4)\nplot(close,title="Diamond",style=plot.style_stepline_diamond,color=#e587b5)\nplot(close,title="Area",style=plot.style_area,histbase=590,color=#f698c6)\nplot(close,title="Cross",style=plot.style_cross,color=#a7a9d7)'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-history"]')}).selectOption('resin-history')
  await p.locator('.pine-source-editor').fill(seriesSource)
  await p.locator('#confirm').click()
  await p.waitForFunction(()=>Object.keys(window.__seriesPaint).length===7,{},{timeout:15000})
  const styles=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));const v=[...c.getIndicatorByPaneId('candle_pane').values()].find(v=>v.extendData?.plots?.[0]?.title==='Shifted');return {paint:window.__seriesPaint,last:v.extendData.plots[0].points.at(-1),base:v.extendData.plots[1].visual.baseValue,drawings:v.extendData.drawings.map(d=>d.style)}})
  assert.equal(styles.last.value,599);assert.equal(styles.base,590);assert.equal(styles.drawings.length,5)
  console.log('CHROMIUM_RESIN_SERIES_STYLES_PASS',JSON.stringify(styles))
  const liveSource='//@version=6\nindicator("Live observation",overlay=true)\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a,title="Live var")\nplot(b,title="Live varip")\nplot(close,title="Live close")'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-live"]')}).selectOption('resin-live')
  await p.locator('.pine-source-editor').fill(liveSource)
  await p.locator('#confirm').click()
  await p.waitForFunction(()=>document.querySelector('#detail').textContent.includes('Waiting for actual WebSocket'))
  const livePlots=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.extendData?.plots?.[0]?.title==='Live var')?.extendData?.plots.map(p=>p.points.at(-1).value)})
  assert.ok(latestBtc)
  stream.send(JSON.stringify({channel:'candle',data:{...latestBtc,c:'602',h:'604',v:'11'}}))
  for(let i=0;i<50&&!(await livePlots());i++)await p.waitForTimeout(200)
  assert.deepEqual(await livePlots(),[500,500,602])
  assert.equal(await p.evaluate(()=>window.__charts.get(document.querySelector('#charts .pane.selected .canvas')).pePineBarColors?.size??0),0)
  stream.send(JSON.stringify({channel:'candle',data:{...latestBtc,c:'603',h:'604',v:'12'}}))
  for(let i=0;i<50&&(await livePlots())?.[2]!==603;i++)await p.waitForTimeout(200)
  assert.deepEqual(await livePlots(),[500,501,603])
  const streamEvidence=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...c.getIndicatorByPaneId('candle_pane').values()].find(v=>v.extendData?.plots?.[0]?.title==='Live var')?.extendData.retainedRuntime})
  assert.deepEqual(streamEvidence,{compiledOnce:true,applied:2,barExecutions:501})
  console.log('CHROMIUM_RESIN_RETAINED_WORKSPACE_PASS',JSON.stringify(streamEvidence))
  // Exercise the real workspace ingestion and retained worker beyond the
  // old lifetime cap, with acknowledgements between controlled WS batches.
  const stats=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...c.getIndicatorByPaneId('candle_pane').values()].find(v=>v.extendData?.plots?.[0]?.title==='Live var')?.extendData.retainedRuntime})
  let sent=2
  for(const n of [700,700,700]){
   for(let i=0;i<n;i++){sent++;stream.send(JSON.stringify({channel:'candle',data:{...latestBtc,c:'603',h:'604',v:String(10+sent)}}))}
   for(let i=0;i<100&&(await stats())?.applied!==sent;i++)await p.waitForTimeout(200)
   assert.equal((await stats())?.applied,sent,await p.locator('#detail').textContent())
  }
  assert.deepEqual(await livePlots(),[500,2601,603])
  assert.deepEqual(await stats(),{compiledOnce:true,applied:2102,barExecutions:2601})
  console.log('CHROMIUM_RESIN_RETAINED_CAPACITY_PASS',JSON.stringify(await stats()))
  const journalEvidence=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...c.getIndicatorByPaneId('candle_pane').values()].find(v=>v.extendData?.plots?.[0]?.title==='Live var')?.extendData.localJournal})
  const beforeJournal=await journalEvidence();assert.ok(beforeJournal?.id);assert.equal(beforeJournal.recoveries,0)
  await p.evaluate(()=>window.__lastResinWorker.dispatchEvent(new ErrorEvent('error',{message:'controlled worker transport loss'})))
  stream.send(JSON.stringify({channel:'candle',data:{...latestBtc,c:'603',h:'604',v:'2113'}}))
  for(let i=0;i<150&&(await stats())?.applied!==2103;i++)await p.waitForTimeout(200)
  assert.deepEqual(await stats(),{compiledOnce:true,applied:2103,barExecutions:2602},await p.locator('#detail').textContent())
  assert.deepEqual(await journalEvidence(),{id:beforeJournal.id,recoveries:1})
  assert.deepEqual(await livePlots(),[500,2602,603])
  console.log('CHROMIUM_RESIN_BROWSER_JOURNAL_RECOVERY_PASS',JSON.stringify({applied:2103,recoveries:1,exactState:true}))



  assert.deepEqual(errors,[])
  console.log('CHROMIUM_RESIN_LIVE_OBSERVATION_PASS',JSON.stringify({values:await livePlots(),source:'controlled WebSocket candle revisions',delivered:false}))
  {
  const start=latestBtc.t-2*3600000,prev=start-3600000,ms=3600000
  tickSnapshots.set(prev,{...latestBtc,t:prev,T:prev+ms-1})
  tickSnapshots.set(start,{...latestBtc,t:start,T:start+ms-1,o:'611',h:'612',l:'611',c:'612',v:'0.3'})
  await p.evaluate(t=>{window.__realNow=Date.now;window.__tickClock=t;Date.now=()=>window.__tickClock},start-1000)
  const tickSource='//@version=6\nindicator("Tick observation",overlay=true)\nvar int a=0\nvarip int b=0\na+=1\nb+=1\nplot(a,title="Tick var")\nplot(b,title="Tick varip")\nplot(close,title="Tick close")'
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="resin-tick"]')}).selectOption('resin-tick')
  await p.locator('.pine-source-editor').fill(tickSource)
  await p.locator('#confirm').click()
  for(let i=0;i<30&&!subscriptions.some(x=>x.type==='trades'&&x.coin==='BTC');i++)await p.waitForTimeout(100)
  assert.ok(subscriptions.some(x=>x.type==='trades'&&x.coin==='BTC'))
  const tickPlots=()=>p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));return [...(c?.getIndicatorByPaneId('candle_pane')?.values()??[])].find(v=>v.extendData?.plots?.[0]?.title==='Tick var')?.extendData?.plots.map(p=>p.points.at(-1).value)})
  const sendTick=async(time,tid,px,sz)=>{await p.evaluate(t=>window.__tickClock=t,time+100);stream.send(JSON.stringify({channel:'trades',data:[{coin:'BTC',side:'B',px:String(px),sz:String(sz),time,tid}]}))}
  await sendTick(start+100,1,611,.1)
  for(let i=0;i<50&&!(await tickPlots());i++)await p.waitForTimeout(200)
  const firstTick=await tickPlots();assert.ok(firstTick,await p.locator('#detail').textContent());assert.equal(firstTick[2],611)
  await sendTick(start+200,2,612,.2)
  for(let i=0;i<50&&(await tickPlots())?.[2]!==612;i++)await p.waitForTimeout(200)
  assert.deepEqual(await tickPlots(),[firstTick[0],firstTick[1]+1,612])
  await sendTick(start+ms+100,3,613,.4)
  for(let i=0;i<50&&(await tickPlots())?.[2]!==613;i++)await p.waitForTimeout(200)
  assert.deepEqual(await tickPlots(),[firstTick[0]+1,firstTick[1]+3,613])
  await p.evaluate(()=>{Date.now=window.__realNow})
  assert.deepEqual(errors,[])
  console.log('CHROMIUM_RESIN_TRADE_TICK_PASS',JSON.stringify({first:firstTick,last:await tickPlots(),snapshotReconciled:true,source:'controlled WebSocket individual trades',delivered:false}))
  }
  console.log('CHROMIUM_RESIN_WORKSPACE_PASS',JSON.stringify({rows:historical.plots[0].points.length,last:historical.plots[0].points.at(-1).value,drawings:historical.drawings.length}))
  console.log('CHROMIUM_PINE_CONTEXT_LIBRARY_PASS',JSON.stringify({snapshotCoins,subscriptions:subscriptions.filter(x=>x.type==='candle'),value:externalValue,paint:await p.evaluate(()=>window.__paint)}))
  const savedTick=await p.evaluate(()=>{const c=window.__charts.get(document.querySelector('#charts .pane.selected .canvas'));const r=[...c.getIndicatorByPaneId('candle_pane').values()].find(v=>v.extendData?.plots?.[0]?.title==='Tick var')?.extendData;return {values:r.plots.map(p=>p.points.at(-1).value),journal:r.localJournal.id,stats:r.retainedRuntime}})
  // Destroy the actual page and workers; open the persisted saved report
  // using the same origin storage, without auto-resuming an unobserved feed.
  await p.reload()
  await p.locator('#pine-workspace').evaluate(e=>e.click())
  await p.locator('#dialogBody select').filter({has:p.locator('option[value="report"]')}).selectOption('report')
  const scriptSelect=p.locator('#dialogBody select').filter({has:p.locator('option[value="Workspace SMA"]')})
  await scriptSelect.selectOption('Workspace SMA')
  await p.locator('#confirm').click()
  await p.locator('#dialogBody details summary').waitFor({state:'visible',timeout:30000})
  await p.locator('#dialogBody details summary').click()
  await p.locator('#dialogBody pre').waitFor({state:'visible',timeout:30000})
  const restored=JSON.parse(await p.locator('#dialogBody pre').textContent())
  assert.equal(restored.localJournal.id,savedTick.journal)
  assert.equal(restored.localJournal.restored,true)
  assert.equal(restored.observedReplay.mode,'frozen_local_journal')
  assert.equal(restored.observedReplay.delivered,false)
  assert.deepEqual(restored.plots.map(p=>p.points.at(-1).value),savedTick.values)
  assert.deepEqual(restored.retainedRuntime,savedTick.stats)
  assert.deepEqual(errors,[])
  console.log('CHROMIUM_RESIN_PAGE_RESTORE_PASS',JSON.stringify({values:savedTick.values,applied:savedTick.stats.applied,liveResumed:false}))

 }finally{await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1})

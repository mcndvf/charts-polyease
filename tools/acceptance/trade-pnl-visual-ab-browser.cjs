// Controlled visual comparison with identical exchange fixtures. No traffic,
// no social publication, no live trading, no inferred click-through rates.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 const page=await browser.newPage({viewport:{width:1240,height:960}})
 try{
  const root=path.resolve('public')
  await page.route('http://fixture.test/**',async r=>{
   const file=path.resolve(root,'.'+new URL(r.request().url()).pathname)
   if(file===root)return r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><body style="background:#222;margin:0"></body>'})
   if(!file.startsWith(root+path.sep))return r.abort()
   return r.fulfill({path:file,contentType:'text/javascript'})
  })
  await page.goto('http://fixture.test/')
  const result=await page.evaluate(async()=>{
   const {positionPnlSnapshot,researchPnlSnapshot,spotPnlSnapshot,fillPnlSnapshot,tradePnlCard,renderTradePnlCard,TRADE_PNL_DEFAULT_VARIANT}=await import('/trade-pnl-share.mjs')
   const {LOCALES,loadLocale,translate}=await import('/i18n/runtime.mjs')
   const address='0x'+'a'.repeat(40),capturedAt=1796850000000
   const pos={coin:'BTC',side:'long',size:1,entryPx:46978.6,positionValue:50438,unrealizedPnl:433.462343,roe:1.473,leverage:{value:20},account:address}
   const samples=[
    ['position',positionPnlSnapshot(pos,{capturedAt})],
    ['short-profit',positionPnlSnapshot({...pos,side:'short',size:-1,roe:1.473},{capturedAt})],
    ['loss',positionPnlSnapshot({...pos,roe:-.627,unrealizedPnl:-433.462343},{capturedAt})],
    ['zero',positionPnlSnapshot({...pos,roe:0,unrealizedPnl:0},{capturedAt})],
    ['fill',fillPnlSnapshot({coin:'xyz:XYZ100',dir:'Close Long',side:'A',time:capturedAt,price:24000.1234,size:2,pnl:20,fee:.1,feeToken:'USDC',account:address})],
    ['spot',spotPnlSnapshot({coin:'@1',marketLabel:'HYPE/USDC',size:2,entryNtl:100,price:55,address,capturedAt})],
    ['research',researchPnlSnapshot({coin:'BTC',size:-1,entry:64600,notional:50000,pnl:3664073.55756,leverage:35},{address,capturedAt})],
    ['large',researchPnlSnapshot({coin:'xyz:XYZ100',size:123456789.12345,entry:100,notional:12345678900,pnl:123456789012345,leverage:3},{address,capturedAt})]
   ]
   const records=[],previews={}
   const orig=CanvasRenderingContext2D.prototype.fillText
   let drawn=[]
   CanvasRenderingContext2D.prototype.fillText=function(s,x,y,w){
    const m=this.measureText(s)
    drawn.push({s:String(s),x,y,w,font:parseFloat(this.font.match(/([\d.]+)px/)[1]),width:m.width,align:this.textAlign})
    return orig.call(this,s,x,y,w)
   }
   try{
    for(const locale of LOCALES){await loadLocale(locale)
     for(const [name,s] of samples)for(const options of [{amount:true,address:true,size:true},{amount:s.roe===null,address:false,size:false}]){
      const card=tradePnlCard(s,options,k=>translate(k,locale),locale)
      for(const variant of ['A','B']){
       drawn=[];const canvas=renderTradePnlCard(card,{},document,variant)
       for(const value of [card.headline.value,...card.fields.map(f=>f.value),card.captured,card.disclaimer,card.address].filter(Boolean))if(!drawn.some(d=>d.s===value))throw Error('missing '+value)
       if(!options.address&&drawn.some(d=>d.s.includes(address)))throw Error('address leaked')
       if(!options.amount&&drawn.some(d=>d.s.includes(' USDC')))throw Error('amount leaked')
       if(drawn.some(d=>d.width>d.w+1))throw Error('clipped text: '+JSON.stringify(drawn.filter(d=>d.width>d.w+1)))
       const hero=drawn.find(d=>d.s===card.headline.value)
       if(hero.font<(name==='large'?30:50))throw Error('small hero '+JSON.stringify(hero))
       if(canvas.width!==1200||canvas.height!==630)throw Error('dimensions')
       records.push({variant,locale,name,heroFont:hero.font})
       if(locale==='zh-Hans'&&!options.address&&['position','loss','fill','spot','research','zero'].includes(name))previews[variant+'-'+name]=canvas.toDataURL()
      }
     }
    }
   }finally{CanvasRenderingContext2D.prototype.fillText=orig}
   return {records,previews,defaultVariant:TRADE_PNL_DEFAULT_VARIANT}
  })
  assert.equal(result.defaultVariant,'B');assert.equal(result.records.length,17*8*2*2)
  const out=process.env.TRADE_PNL_VISUAL_DIR
  if(out){fs.mkdirSync(out,{recursive:true});for(const [name,data] of Object.entries(result.previews))fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'))}
  for(const v of ['A','B']){
   const r=result.records.filter(x=>x.variant===v)
   console.log('PASS',v,r.length,'renders, 17 locales, min hero px',Math.min(...r.map(x=>x.heroFont)))
  }
  assert.notEqual(result.previews['A-position'],result.previews['B-position'])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})

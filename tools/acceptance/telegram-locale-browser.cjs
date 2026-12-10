const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core'),{createServer}=require('node:net')
;(async()=>{
 // Isolated test clock: each language switch represents a separate 15-minute user window.
 const realNow=Date.now;let clockOffset=0;Date.now=()=>realNow()+clockOffset
 const probe=createServer();await new Promise(r=>probe.listen(0,'127.0.0.1',r));const port=probe.address().port;await new Promise(r=>probe.close(r))
 process.env.CHARTS_V3_NOTIFICATION_BRIDGE_SECRET='x'.repeat(43);process.env.CHARTS_V3_NOTIFICATION_BRIDGE_PORT=String(port)
 const {startAccounts}=await import('../../services/accounts/server.mjs')
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 const rpc=async(path,body)=>{const r=await fetch('http://127.0.0.1:'+port+'/telegram/'+path,{method:'POST',headers:{authorization:'Bearer '+'x'.repeat(43),'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal(r.status,200);return r.json()}
 const b=await chromium.launch({executablePath:process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true})
 try{
  await rpc('heartbeat',{bot:'fixture_bot'})
  const p=await b.newPage({viewport:{width:390,height:844}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{if(!localStorage.getItem('charts.locale.v1'))localStorage.setItem('charts.locale.v1','zh-Hans');window.open=()=>null})
  await p.goto(origin+'/account/#notifications')
  await p.locator('#credentials input[name=username]').fill('tg-browser')
  await p.locator('#credentials input[name=password]').fill('fixture password 123')
  await p.locator('#credentials button[value=register]').click()
  const settings=p.locator('#notifications')
  await settings.getByRole('button',{name:'绑定 Telegram',exact:true}).click()
  const a=settings.getByRole('link',{name:'打开 Telegram 并点击 Start'})
  await a.waitFor({state:'visible'});const url=await a.getAttribute('href')
  assert.match(url,/^https:\/\/t.me\/fixture_bot\?start=charts_/)
  assert.equal(await settings.locator('canvas').count(),1)
  assert.ok(await settings.locator('canvas').evaluate(c=>c.width>0&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x===0)))
  const token=new URL(url).searchParams.get('start')
  assert.deepEqual(await rpc('link',{token,chat:'123456789',username:'fixture_user'}),{linked:true,locale:'zh-Hans'})
  await settings.getByText('已绑定 · @fixture_user',{exact:true}).waitFor()
  await settings.getByRole('button',{name:'发送测试消息'}).click()
  let job
  for(let i=0;i<20&&!job;i++){job=(await rpc('claim',{})).jobs[0];if(!job)await p.waitForTimeout(200)}
  assert.ok(job?.test);assert.equal(job.chat,'123456789');assert.equal(job.locale,'zh-Hans')
  assert.equal((await rpc('claim',{})).jobs.length,0);await rpc('ack',{id:job.id,status:'SENT'})
  await settings.getByText('最近测试：已发送',{exact:true}).waitFor()
  await p.reload();await settings.getByText('已绑定 · @fixture_user',{exact:true}).waitFor()
  await p.goto(origin+'/v3/')
  const notify=p.locator('#telegramOnSave');await notify.waitFor({state:'visible'})
  await notify.check({timeout:10000});await p.locator('#saveRule').click()
  await p.locator('#savedRules button').filter({hasText:'关闭 Telegram 提醒'}).waitFor({state:'visible',timeout:10000})
  await p.goto(origin+'/account/#notifications')
  await settings.getByText('已绑定 · @fixture_user',{exact:true}).waitFor()

  const {LOCALES,LOCALE_NAMES,loadLocale,translateEnglish}=await import('../../public/i18n/runtime.mjs')
  for(const l of LOCALES){
   await loadLocale(l)
   clockOffset+=16*60000;await rpc('heartbeat',{bot:'fixture_bot'})
   if(await p.locator('html').getAttribute('lang')!==l){
    await p.locator('#site-language').click();await p.locator('#language-menu [data-locale="'+l+'"]').click()
    await p.locator('dialog.modal-question button.primary').click()
    await p.waitForFunction(l=>document.documentElement.lang===l,l)
   }
   await settings.locator('.telegram-status[data-state=linked]').waitFor()
   // The notification panel renders the server-returned locale; avoid an extra polling request that consumes the account rate budget.
   await p.waitForFunction(name=>document.querySelector('.telegram-language')?.textContent.endsWith(name),LOCALE_NAMES[l])
   const expected=l==='zh-Hans'?'已绑定':l==='zh-Hant'?'已綁定':translateEnglish('Connected',l)
   assert.equal(await settings.locator('.telegram-status').textContent(),expected+' · @fixture_user')
   console.log('PASS notification locale',l)
  }
  assert.deepEqual(errors,[])
  console.log('PASS notification locale synchronization',LOCALES.length)
 }finally{await b.close();await new Promise(r=>server.close(r));Date.now=realNow}
})().catch(e=>{console.error(e);process.exitCode=1})

import {createHash} from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import {LOCALES} from '../public/i18n/locales.mjs'
import {readFileSync,existsSync} from 'node:fs'
const origin='https://chats.polyease.app'
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8')
const map=read('sitemap.xml')
const INDEXED=JSON.parse(readFileSync(new URL('../tools/reference/seo-index-locales.json',import.meta.url),'utf8')).indexed
const urls=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
test('SEO sitemap is unique and every URL has canonical metadata and social card',()=>{
 const study=JSON.parse(read('wallet-research/study.json')).wallets
 const eligible=JSON.parse(read('wallet-research/snapshot.json')).wallets.filter(w=>study[w.address]?.complete===true && (study[w.address]?.metrics?.closed??0)>=10)
 assert.equal(urls.length,11+5*INDEXED.length+8+26+INDEXED.length+1+eligible.length*INDEXED.length);
 for(const w of eligible)for(const l of INDEXED)assert.ok(urls.includes(origin+'/'+l+'/wallet-research/'+w.address+'/'));
 assert.ok(!urls.some(u=>/^https:\/\/chats\.polyease\.app\/wallet-research\/0x/.test(u)));
 assert.equal(new Set(urls).size,urls.length)
 for(const u of urls){
  assert.ok(u.startsWith(origin+'/'))
  const html=read(u.slice(origin.length+1)+'index.html')
  assert.ok(html.includes('rel="canonical" href="'+u+'"'),u)
  assert.match(html,/<meta name="description" content="[^"]+"/)
  assert.match(html,/<meta name="robots" content="index,follow/)
  assert.match(html,/<meta name="twitter:card" content="summary_large_image"/)
  const preview=/^https:\/\/chats\.polyease\.app\/[^/]+\/wallet-research\/(0x[0-9a-f]{40})\/$/.exec(u)?.[1]
  if(preview&&html.includes('/wallet-research/previews/')){
   // Wallet detail cards: a first-party 1200×630 PNG whose version is its content hash, identical for X and OG.
   const image=new RegExp('<meta property="og:image" content="(https://chats\\.polyease\\.app/wallet-research/previews/'+preview+'\\.png\\?v=([a-f0-9]{12}))"').exec(html)
   assert.ok(image,u)
   assert.ok(html.includes('<meta name="twitter:image" content="'+image[1]+'">'),u)
   assert.ok(html.includes('<meta property="og:url" content="'+u+'">'),u)
   const file=readFileSync(new URL('../public/wallet-research/previews/'+preview+'.png',import.meta.url))
   assert.equal(file.readUInt32BE(16),1200);assert.equal(file.readUInt32BE(20),630)
   assert.equal(createHash('sha256').update(file).digest('hex').slice(0,12),image[2],u)
   // The unfurl text repeats the same leaderboard 30d figures and snapshot time drawn on the card.
   const board=JSON.parse(read('wallet-research/snapshot.json')),month=board.wallets.find(w=>w.address===preview).periods.month
   const money=n=>(n<0?'-':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
   const description=/<meta property="og:description" content="([^"]+)"/.exec(html)[1]
   // Labels follow the page language (e.g. "30d PnL", "30天盈亏"); the figures and capture time stay identical.
   const stamp=new Date(board.captured_at).toISOString().slice(0,16).replace('T',' ')+' UTC · '
   assert.ok(description.includes(stamp),u)
   assert.ok(description.includes(' '+money(month.pnl)+' · '),u)
   assert.ok(description.includes(' '+(month.roi>=0?'+':'')+(month.roi*100).toFixed(2)+'%'),u)
   if(u.includes('/en/'))assert.ok(description.includes(stamp+'30d PnL '+money(month.pnl)+' · 30d ROI '),u)
  }else assert.match(html,/<meta property="og:image" content="https:\/\/chats.polyease.app\/seo\/social.png(?:\?v=multi-market-20261202)?"/)
  for(const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))JSON.parse(m[1])
 }
 const png=readFileSync(new URL('../public/seo/social.png',import.meta.url));assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630)
})
test('localized guides have reciprocal hreflang and a crawlable language switch',()=>{
 for(const u of urls.filter(u=>LOCALES.includes(u.slice(origin.length+1).split('/')[0]))){
  const html=read(u.slice(origin.length+1)+'index.html')
  const suffix=u.slice(origin.length+1).split('/').slice(1).join('/')
  const locales=suffix.startsWith('assets/')?['en','zh-Hans']:[...INDEXED]
  for(const l of [...locales,'x-default']){
   const target=origin+'/'+(l==='x-default'?'en':l)+'/'+suffix
   assert.ok(urls.includes(target))
   assert.ok(html.includes('hreflang="'+l+'" href="'+target+'"'))
  }
  assert.match(html,/<h1>[^<]+<\/h1>/)
 }
})
test('help center has searchable local questions and preserved guide URLs',()=>{
 for(const locale of LOCALES){
  const html=read(locale+'/help/index.html')
  assert.match(html,/<html lang="[^\"]+"/)
  assert.match(html,/id="help-search"/)
  assert.match(html,/id="q7"/)
  assert.ok(html.includes('/?app-lang='+locale+'#tradingview-migration'))
  assert.ok(html.includes('/migrate/example.json'))
  assert.equal((html.match(/class="help-entry"/g)||[]).length,8)
  if(INDEXED.includes(locale))assert.ok(html.includes('hreflang="x-default" href="'+origin+'/en/help/"'))
  for(const suffix of ['','learn/multi-chart-layout/','learn/wallet-trade-markers/','learn/technical-analysis/'])assert.ok(existsSync(new URL('../public/'+locale+'/'+suffix+'index.html',import.meta.url)))
 }
 for(const page of ['index.html','v3/index.html','pine/index.html','alerts/index.html'])assert.match(read(page),/href="\/zh-Hans\/help\//)
})
test('help entrances are visible-workspace links with localized accessible labels and contextual destinations',()=>{
 const home=read('index.html')
 assert.match(home,/<header>[\s\S]*?id="workspace-help"[^>]*href="\/zh-Hans\/help\/"[^>]*target="_blank"[^>]*aria-label=/)
 assert.match(home,/id="mobile-tools-body">\s*<a[^>]*class="help-entry-link help-sheet-link"/)
 assert.match(home,/class="help-entry-link help-welcome-link"/)
 for(const [page,anchor] of [['v3/index.html','q3'],['pine/index.html','q5'],['alerts/index.html','q4']]){
  const html=read(page)
  assert.ok(html.includes('class="help-entry-link help-context-link" href="/zh-Hans/help/#'+anchor+'"'))
  assert.ok(html.includes('/seo/help-entry.css?v=1'))
 }
 const script=read('seo/help-links.js')
 assert.match(script,/querySelector\('\[data-help-label\]'\)/)
 assert.match(script,/setAttribute\('aria-label',titles\[locale\]\)/)
})
test('private account and alert evidence excluded from indexing',()=>{
 assert.ok(!urls.some(u=>/\/(account|alerts|gateway)\//.test(u)))
 assert.ok(!urls.includes(origin+'/source/'))
 for(const p of ['alerts/index.html','alerts/trigger.html','source/index.html'])assert.match(read(p),/name="robots" content="noindex,follow"/)
 const robots=read('robots.txt')
 for(const p of ['account','gateway','api','downloads'])assert.ok(robots.includes('Disallow: /'+p+'/'))
 assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'))
})

test('public branding is neutral and license access remains available',()=>{
 const home=read('index.html');assert.match(home,/POLYEASE · 专业分析终端/);assert.doesNotMatch(home,/开源分析终端|开源与自托管/);assert.match(home,/<a href="\/source\/">软件许可<\/a>/);
 for(const locale of LOCALES)for(const suffix of ['','learn/multi-chart-layout/','learn/technical-analysis/','learn/wallet-trade-markers/','help/']){
  const html=read(locale+'/'+suffix+'index.html');assert.doesNotMatch(html,/open.source|开源|開源/i);assert.match(html,/href="\/source\/"/);
 }
 const source=read('source/index.html');assert.doesNotMatch(source,/自托管|本地启动|npm ci|node services\//);assert.match(source,/MITNC-1.0/);assert.match(source,/AGPL-3.0-only/);assert.match(source,/公开源码下载已暂停/);assert.doesNotMatch(source,/release-download|\/downloads\//);assert.doesNotMatch(read('source/app.mjs'),/\/downloads\//);
})

test('homepage directly links all core public discovery pages',()=>{
 const html=read('index.html');
 for(const path of ['tradingview-alternative','compare/tradingview','hyperliquid-charts','pine-script','tradingview-migration','features','mcp-guide']){
  assert.ok(html.includes('href="/'+path+'/"'),path);assert.ok(urls.includes(origin+'/'+path+'/'),path);
 }
});

test('every sitemap URL is reachable from the homepage by crawlable HTML links within three steps',()=>{
 const target=new Set(urls),seen=new Map([[origin+'/',0]]),queue=[origin+'/']
 while(queue.length){
  const u=queue.shift(),html=read(u.slice(origin.length+1)+'index.html')
  for(const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)){
   let link;try{link=new URL(match[1].replaceAll('&amp;','&'),u)}catch{continue}
   const next=link.origin+link.pathname
   if(target.has(next)&&!seen.has(next)){seen.set(next,seen.get(u)+1);queue.push(next)}
  }
 }
 assert.equal(seen.size,target.size)
 assert.ok([...seen.values()].every(depth=>depth<=3))
 for(const lang of ['en','zh-Hans']){
  const directory=read(lang+'/index.html').match(/<section id="asset-research-directory">[\s\S]*?<\/section>/)?.[0]
  assert.ok(directory)
  for(const u of urls.filter(u=>u.startsWith(origin+'/'+lang+'/assets/')))assert.ok(directory.includes('href="'+u.slice(origin.length)+'"'),u)
 }
})

test('lastmod is present only for explicitly reviewed matching content',async()=>{
 const {applyLastmod}=await import('../tools/seo-lastmod.mjs')
 assert.equal(await applyLastmod(map),map)
 const manifest=JSON.parse(readFileSync(new URL('../tools/seo-lastmod.json',import.meta.url),'utf8'))
 for(const [path,entry] of Object.entries(manifest)){
  assert.match(entry.date,/^\d{4}-\d{2}-\d{2}$/)
  assert.ok(urls.includes(origin+path))
 }
})

test('product entry positioning matches all 17 locale titles, descriptions and social metadata',async()=>{
 const copy=JSON.parse(readFileSync(new URL('../tools/reference/site-positioning.json',import.meta.url),'utf8'))
 const {loadLocale,translate}=await import('../public/i18n/runtime.mjs')
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 assert.equal(Object.keys(copy).length,LOCALES.length)
 const source=copy['zh-Hans'][0]+' | PolyEase Charts'
 for(const l of LOCALES){
  await loadLocale(l)
  const title=copy[l][0]+' | PolyEase Charts',desc=copy[l][1]
  assert.equal(translate(source,l),title,l)
  for(const page of [l+'/index.html',...(l==='zh-Hans'?['index.html']:[])]){
   const h=read(page)
   assert.ok(h.includes('<title>'+esc(title)+'</title>'),page)
   for(const key of ['og:title','twitter:title'])assert.ok(h.includes(key+'" content="'+esc(title)+'"'),page)
   for(const key of ['description','og:description','twitter:description'])assert.ok(h.includes(key+'" content="'+esc(desc)+'"'),page)
  }
 }
 assert.match(read('hyperliquid-charts/index.html'),/<title>Hyperliquid/)
})

test('homepage exposes one crawlable product H1 and organization entity without hiding the chart',()=>{
 const home=read('index.html')
 const h1=[...home.matchAll(/<h1[^>]*>([^<]*)<\/h1>/g)].map(m=>m[1])
 assert.deepEqual(h1,['PolyEase Charts · 免费多市场专业图表与交易分析'])
 assert.match(home,/<small class="welcome-facts">支持加密货币[^<]*16图联动[^<]*<\/small>/)
 const ld=JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])
 const org=ld['@graph'].find(n=>n['@type']==='Organization')
 assert.ok(org&&org.sameAs.includes('https://x.com/polyease'))
 assert.equal(ld['@graph'].find(n=>n['@type']==='WebApplication').publisher['@id'],org['@id'])
})

test('only reviewed locales are indexable; other locales stay usable but noindex and outside hreflang clusters',()=>{
 assert.deepEqual(INDEXED,['en','zh-Hans','zh-Hant'])
 for(const u of urls){const first=u.slice(origin.length+1).split('/')[0];if(LOCALES.includes(first))assert.ok(INDEXED.includes(first),u)}
 for(const l of LOCALES.filter(l=>!INDEXED.includes(l)))for(const suffix of ['','help/','learn/technical-analysis/','wallet-research/']){
  const html=read(l+'/'+suffix+'index.html')
  assert.match(html,/<meta name="robots" content="noindex,follow">/,l+'/'+suffix)
  assert.doesNotMatch(html,/<link rel="alternate" hreflang=/,l+'/'+suffix)
 }
 for(const l of INDEXED){const html=read(l+'/help/index.html');for(const x of LOCALES.filter(x=>!INDEXED.includes(x)))assert.ok(!html.includes('<link rel="alternate" hreflang="'+x+'"'),l+' '+x)}
 assert.doesNotMatch(map,/hreflang="(?:es|ko|pt-BR|tr|de|ja|fr|vi|id|ru|th|hi|ar|uk)"/)
})

test('wallet research detail pages carry server-rendered study facts, unique descriptions and dataset metadata',()=>{
 const snap=JSON.parse(read('wallet-research/snapshot.json')),descs=new Set()
 for(const w of snap.wallets)for(const l of INDEXED){
  const html=read(l+'/wallet-research/'+w.address+'/index.html')
  const desc=html.match(/<meta name="description" content="([^"]+)"/)[1];assert.ok(desc.includes(w.address.slice(0,10)),l);descs.add(desc)
  const ld=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(m=>JSON.parse(m[1]))
  assert.ok(ld.some(x=>x['@type']==='Dataset'&&x.url===origin+'/'+l+'/wallet-research/'+w.address+'/'))
  assert.match(html,/<table>/);assert.match(html,/class="wr-facts"|wr-panel/)
 }
 assert.equal(descs.size,snap.wallets.length*INDEXED.length)
})

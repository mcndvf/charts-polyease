import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const origin='https://chats.polyease.app'
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8')
const map=read('sitemap.xml')
const urls=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
test('SEO sitemap is unique and every URL has canonical metadata and social card',()=>{
 assert.equal(urls.length,24);assert.equal(new Set(urls).size,urls.length)
 for(const u of urls){
  assert.ok(u.startsWith(origin+'/'))
  const html=read(u.slice(origin.length+1)+'index.html')
  assert.ok(html.includes('rel="canonical" href="'+u+'"'),u)
  assert.match(html,/<meta name="description" content="[^"]+"/)
  assert.match(html,/<meta name="robots" content="index,follow/)
  assert.match(html,/<meta name="twitter:card" content="summary_large_image"/)
  assert.match(html,/<meta property="og:image" content="https:\/\/chats.polyease.app\/seo\/social.png"/)
  for(const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))JSON.parse(m[1])
 }
 const png=readFileSync(new URL('../public/seo/social.png',import.meta.url));assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630)
})
test('localized guides have reciprocal hreflang and a crawlable language switch',()=>{
 for(const u of urls.filter(u=>/\/(en|zh-Hans|zh-Hant)\//.test(u))){
  const html=read(u.slice(origin.length+1)+'index.html')
  const suffix=u.replace(/^https:\/\/chats\.polyease\.app\/(en|zh-Hans|zh-Hant)\//,'')
  for(const l of ['en','zh-Hans','zh-Hant','x-default']){
   const target=origin+'/'+(l==='x-default'?'en':l)+'/'+suffix
   assert.ok(urls.includes(target))
   assert.ok(html.includes('hreflang="'+l+'" href="'+target+'"'))
  }
  assert.match(html,/<h1>[^<]+<\/h1>/)
 }
})
test('private account and alert evidence excluded from indexing',()=>{
 assert.ok(!urls.some(u=>/\/(account|alerts|gateway)\//.test(u)))
 for(const p of ['alerts/index.html','alerts/trigger.html'])assert.match(read(p),/name="robots" content="noindex,follow"/)
 const robots=read('robots.txt')
 for(const p of ['account','gateway','api','downloads'])assert.ok(robots.includes('Disallow: /'+p+'/'))
 assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'))
})

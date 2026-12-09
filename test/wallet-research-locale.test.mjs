import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {pick,useTable} from '../public/wallet-research/i18n.mjs'

const dir=new URL('../public/wallet-research/locales/',import.meta.url)
const locales=['ar','de','es','fr','hi','id','ja','ko','pt-BR','ru','th','tr','uk','vi']

test('wallet research has no page-level language switcher and follows the site language',()=>{
 const html=fs.readFileSync(new URL('../public/wallet-research/index.html',import.meta.url),'utf8')
 assert.doesNotMatch(html,/aria-label="Languages"/)
 const source=fs.readFileSync(new URL('../tools/public_wallet_research.py',import.meta.url),'utf8')
 assert.doesNotMatch(source,/aria-label="Languages"/)
})

test('every extended locale covers the same wallet research strings with intact placeholders',async()=>{
 const ja=(await import(new URL('ja.mjs',dir))).default
 const keys=Object.keys(ja)
 assert.ok(keys.length>=170)
 for(const l of locales){
  const data=(await import(new URL(l+'.mjs',dir))).default
  assert.deepEqual(Object.keys(data).sort(),[...keys].sort(),l)
  for(const k of keys){
   assert.equal(typeof data[k],'string',l+' '+k);assert.ok(data[k].trim(),l+' '+k)
   const tokens=s=>[...s.matchAll(/\{\w+\}/g)].map(m=>m[0]).sort()
   assert.deepEqual(tokens(data[k]),tokens(k),l+' '+k)
  }
 }
})

test('pick uses the active locale table, then Traditional Chinese, then English',async()=>{
 useTable((await import(new URL('ja.mjs',dir))).default)
 assert.equal(pick('清除筛选','Clear filters',undefined,'ja'),'絞り込みを解除')
 assert.equal(pick('清除筛选','Clear filters',undefined,'zh-Hans'),'清除筛选')
 assert.equal(pick('清除筛选','Clear filters',undefined,'en'),'Clear filters')
 useTable((await import(new URL('zh-Hant.mjs',dir))).default)
 assert.equal(pick('清除筛选','Clear filters',undefined,'zh-Hant'),'清除篩選')
 useTable({})
})

import {walletShareURL} from '../public/wallet-research/share.mjs'
import {LOCALES} from '../public/i18n/locales.mjs'
test('wallet shares preserve the source locale for every supported language',()=>{
 const address='0x'+'a'.repeat(40)
 for(const l of LOCALES){
  const url=new URL(walletShareURL(address,l))
  assert.equal(url.origin,'https://chats.polyease.app')
  // Localized static document first, so unfurlers read that locale's OG metadata.
  assert.equal(url.pathname,'/'+l+'/wallet-research/'+address+'/')
  assert.equal(url.searchParams.get('app-lang'),l)
  assert.equal(url.searchParams.get('share'),'wallet')
  assert.equal(url.searchParams.get('period'),'month');assert.equal(url.searchParams.get('curve'),'pnl')
 }
 const week=new URL(walletShareURL(address,'de','week','equity'))
 assert.equal(week.searchParams.get('period'),'week');assert.equal(week.searchParams.get('curve'),'equity')
 const fresh=new URL(walletShareURL(address,'de','week','equity','2026-12-09T19:00:00Z','2026-12-09T18:30:00Z'))
 assert.match(fresh.searchParams.get('pv'),/^2-\d+-\d+$/);assert.notEqual(fresh.searchParams.get('pv'),week.searchParams.get('pv'))
 const invalid=new URL(walletShareURL(address,'xx','bogus','bogus'))
 assert.equal(invalid.pathname,'/en/wallet-research/'+address+'/');assert.equal(invalid.searchParams.get('period'),'month');assert.equal(invalid.searchParams.get('curve'),'pnl')
 assert.throws(()=>walletShareURL('0xABC','en'))
 assert.match(fs.readFileSync(new URL('../public/wallet-research/share.mjs',import.meta.url),'utf8'),/walletShareURL\(address,locale,periodKey,curveKey,captured,profileCaptured\)/)
})

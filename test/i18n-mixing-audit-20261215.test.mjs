// Language-mixing regression checks from the 2026-12-15 full localization audit.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import test from 'node:test'
import catalog from '../public/i18n/catalog.mjs'
const R=new URL('../public/',import.meta.url)
const EXT=['es','ko','pt-BR','tr','de','ja','fr','vi','id','ru','th','hi','ar','uk']
const dict=l=>{const s=readFileSync(new URL('i18n/locales/'+l+'.mjs',R),'utf8');return JSON.parse(s.slice(s.indexOf('export default ')+15).trim().replace(/;?\s*$/,''))}
const ENDONYM=/简体中文|繁體中文|日本語|한국어/g
test('non-CJK locale dictionaries never fall back to Chinese text',()=>{
 for(const l of EXT.filter(l=>!['ja','ko'].includes(l))){const bad=Object.entries(dict(l)).filter(([,v])=>typeof v==='string'&&/[㐀-鿿]/.test(v.replace(ENDONYM,'')));assert.deepEqual(bad.slice(0,5),[],l)}
})
test('non-Latin locale dictionaries contain no half-translated English phrases',()=>{
 const code=/https?:\S+|`[^`]*`|\b[\w.]+\([^)]*\)|\/\/@\S+|[\w.-]+\.[a-z]{2,}\b|\b[a-z]+_[a-z_]+\b|\b[a-z]+[A-Z]\w*\b|venue\/source\/zone/g
 for(const l of ['ja','ko','ru','uk','ar','th','hi']){
  const bad=Object.entries(dict(l)).filter(([,v])=>typeof v==='string'&&/\b(?:the|and|with|your|this|that|will|were|did|how|much|should|which|from|have|been|only|into|about|learn|appear)\b[^\n]{0,40}\b[a-z]{3,}\b/i.test(v.replace(code,'')))
  assert.deepEqual(bad.slice(0,5).map(([k,v])=>k.slice(0,40)+' => '+v.slice(0,80)),[],l)}
})
test('concatenated fragments keep their boundary spaces in spaced languages',()=>{
 for(const l of EXT.filter(l=>!['ja','th'].includes(l))){const d=dict(l),bad=[]
  for(const [k,[en]] of Object.entries(catalog))if(typeof d[k]==='string'&&d[k].trim()&&/ $/.test(en)&&!/[\s:：]$/.test(d[k]))bad.push(k)
  assert.deepEqual(bad.slice(0,5),[],l)}
})
test('localized wallet research pages render their study facts in the page language',()=>{
 const dir=readdirSync(new URL('de/wallet-research/',R)).find(x=>x.startsWith('0x'))
 const de=readFileSync(new URL('de/wallet-research/'+dir+'/index.html',R),'utf8'),ja=readFileSync(new URL('ja/wallet-research/'+dir+'/index.html',R),'utf8')
 assert.ok(!de.includes('>Leaderboard performance<')&&de.includes('>Ranglisten-Performance<'))
 assert.ok(ja.includes('>30日損益<')&&!ja.includes('aria-label="官方采样收益曲线"'))
 assert.ok(!/>(?:en|zh-Hans|de)<\/a>/.test(de),'language switcher shows language names, not codes')
})
test('chart type names and alert modes are fully localized in Chinese',()=>{
 assert.equal(catalog['Line Break（逐笔）'][2],'新价线（逐笔）')
 assert.equal(catalog['P&F（逐笔固定箱）'][1],'點數圖（逐筆固定箱）')
 const help=JSON.parse(readFileSync(new URL('../tools/reference/help-center.json',import.meta.url),'utf8'))
 for(const l of ['zh-Hans','zh-Hant'])assert.ok(!help[l].join('').includes('Once per bar'),l)
})

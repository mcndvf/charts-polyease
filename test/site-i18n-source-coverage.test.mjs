import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {parse} from 'acorn'
import catalog from '../public/i18n/catalog.mjs'
import {LOCALES,loadLocale,translate} from '../public/i18n/runtime.mjs'
const root=new URL('../',import.meta.url)
const files=[]
function scan(dir){for(const e of readdirSync(new URL(dir+'/',root),{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory()){if(!['vendor','i18n','assets','chunks','test','node_modules'].includes(e.name))scan(p)}else if(/\.(m?js)$/.test(p)&&!/(\.bundle\.js$|\.min\.js$|\.test\.)/.test(p))files.push(p)}}
function walk(n,fn){if(!n||typeof n!=='object')return;if(n.type)fn(n);for(const [k,v] of Object.entries(n))if(!['loc','start','end'].includes(k))Array.isArray(v)?v.forEach(x=>walk(x,fn)):walk(v,fn)}
function values(n){if(!n)return[];if(n.type==='Literal')return typeof n.value==='string'?[n.value]:[];if(n.type==='ConditionalExpression')return [...values(n.consequent),...values(n.alternate)];if(n.type==='TemplateLiteral'&&!n.expressions.length)return[n.quasis[0].value.cooked];return[]}
test('authored literal and tagged-template translation calls have catalog coverage across all supported locales',async()=>{
 scan('public');scan('services')
 const extended=await Promise.all(LOCALES.slice(3).map(async l=>[l,(await import('../public/i18n/locales/'+l+'.mjs')).default]))
 const english=new Map(Object.entries(catalog).map(([k,v])=>[v[0],k])),missing=[]
 let checked=0
 for(const p of files){
  const ast=parse(readFileSync(new URL(p,root),'utf8'),{ecmaVersion:'latest',sourceType:'module',locations:true}),aliases=new Map()
  for(const n of ast.body)if(n.type==='ImportDeclaration'&&/i18n\/runtime\.mjs$/.test(n.source.value))for(const a of n.specifiers)if(['t','tr','translate','translateEnglish'].includes(a.imported?.name))aliases.set(a.local.name,a.imported.name)
  function check(k,n,kind){
   if(typeof k!=='string'||!k.trim())return
   checked++;const direct=Object.hasOwn(catalog,k),alias=english.get(k),han=/[\u3400-\u9fff]/.test(k)
   if(han&&!direct){missing.push(p+':'+n.loc.start.line+' missing shared key '+k);return}
   for(const [l,d] of extended)if(!Object.hasOwn(d,k)&&!(alias&&Object.hasOwn(d,alias)))missing.push(p+':'+n.loc.start.line+' '+l+' missing '+k)
  }
  walk(ast,n=>{
   if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&aliases.has(n.callee.name))for(const k of values(n.arguments[0]))check(k,n,aliases.get(n.callee.name))
   if(n.type==='TaggedTemplateExpression'&&n.tag.type==='Identifier'&&aliases.get(n.tag.name)==='tr')check(n.quasi.quasis.map((q,i)=>q.value.cooked+(i<n.quasi.expressions.length?'⟦'+i+'⟧':'')).join(''),n,'tr')
  })
 }
 assert.ok(checked>1600,'source scan must not silently omit files')
 assert.deepEqual(missing,[])
})
test('receipt, retry and abbreviated wallet identity are localized in every supported language',async()=>{
 for(const l of LOCALES){await loadLocale(l);for(const key of ['接收时间','重试','当前钱包 ⟦0⟧…⟦1⟧']){const v=translate(key,l);assert.ok(v);if(l!=='zh-Hans')assert.notEqual(v,key,l+' '+key)}}
 assert.equal(translate('接收时间','en'),'Received at')
 assert.equal(translate('重试','en'),'Retry')
 assert.equal(translate('重试','zh-Hant'),'重試')
})
test('static titles with decoded ampersands resolve to the authored catalog, and help footers match their language',async()=>{
 for(const key of ['Portfolio Backtesting &amp; Paper Trading | PolyEase Charts','Pine v5/v6 Local Indicator &amp; Strategy Research | PolyEase Charts','Crypto Order Flow &amp; Market Analysis | PolyEase Charts']){
  const decoded=key.replaceAll('&amp;','&')
  const titleKey=Object.hasOwn(catalog,decoded)?decoded:decoded.replaceAll('&','&amp;')
  for(const l of LOCALES){await loadLocale(l);assert.equal(translate(titleKey,l),translate(key,l));if(l.startsWith('zh'))assert.notEqual(translate(titleKey,l),decoded)}
 }
 const copy=JSON.parse(readFileSync(new URL('tools/reference/i18n-seo-copy.json',root),'utf8'))
 for(const l of LOCALES){
  const markup=readFileSync(new URL('public/'+l+'/help/index.html',root),'utf8')
  if(l!=='en')assert.doesNotMatch(markup,/<footer><a href="\/data\/">Data<\/a> · <a href="\/source\/">Licenses<\/a>/)
  if(copy[l]){const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');assert.ok(markup.includes('<a href="/data/">'+escape(copy[l].data)+'</a>'),l);assert.ok(markup.includes('<a href="/source/">'+escape(copy[l].licenses)+'</a>'),l)}
 }
})

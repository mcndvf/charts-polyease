// Inline (zh, zh-Hant, en) and (zh, en) UI texts resolve through English for the 14 extended
// languages; every one of them needs a real translation or it silently shows English.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import test from 'node:test'
import {parse} from 'acorn'
import catalog from '../public/i18n/catalog.mjs'
const R=new URL('../',import.meta.url).pathname
const EXT=['es','ko','pt-BR','tr','de','ja','fr','vi','id','ru','th','hi','ar','uk']
const dict=l=>{const s=readFileSync(join(R,'public/i18n/locales/'+l+'.mjs'),'utf8');return JSON.parse(s.slice(s.indexOf('export default ')+15).trim().replace(/;?\s*$/,''))}
test('inline multilingual UI texts have translations in every extended language',()=>{
 const D=Object.fromEntries(EXT.map(l=>[l,dict(l)])),enIdx=new Map()
 for(const [k,v] of Object.entries(catalog))if(!enIdx.has(v[0]))enIdx.set(v[0],k)
 const has=(l,zh,en,three)=>{const d=D[l];if(!three&&Object.hasOwn(d,zh))return true;if(Object.hasOwn(d,en))return true;const k=enIdx.get(en);return !!(k&&Object.hasOwn(d,k))}
 const skip=new Set(['vendor','i18n','assets','chunks','node_modules',...EXT,'en','zh-Hans','zh-Hant'])
 const files=[];const scan=d=>{for(const e of readdirSync(join(R,d),{withFileTypes:true})){const p=join(d,e.name);if(e.isDirectory()){if(!skip.has(e.name))scan(p)}else if(/\.m?js$/.test(p)&&!/(bundle|\.min\.|chunk)/.test(p))files.push(p)}}
 scan('public')
 const lit=n=>n?.type==='Literal'&&typeof n.value==='string'?n.value:null,missing=[]
 for(const f of files){let ast;try{ast=parse(readFileSync(join(R,f),'utf8'),{ecmaVersion:'latest',sourceType:'module',locations:true})}catch{continue}
  const walk=n=>{if(!n||typeof n!=='object')return;if(Array.isArray(n))return n.forEach(walk)
   if(n.type==='CallExpression'&&!(n.callee.type==='Identifier'&&n.callee.name==='link')){const a=n.arguments.map(lit);let zh=null,en=null,three=false
    if(a.length>=3&&a[0]&&a[1]&&a[2]&&/[一-鿿]/.test(a[0])&&/[A-Za-z]/.test(a[2])&&!/[一-鿿]/.test(a[2])){zh=a[0];en=a[2];three=true}
    else if(a.length===2&&a[0]&&a[1]&&/[一-鿿]/.test(a[0])&&/[A-Za-z]{2}/.test(a[1])&&!/[一-鿿]/.test(a[1])){zh=a[0];en=a[1]}
    if(zh&&en){const m=EXT.filter(l=>!has(l,zh,en,three));if(m.length)missing.push(f+':'+n.loc.start.line+' '+en.slice(0,50)+' ['+m.join(',')+']')}}
   for(const [k,v] of Object.entries(n))if(!['loc','start','end'].includes(k)&&v&&typeof v==='object')walk(v)}
  walk(ast)}
 assert.deepEqual(missing,[])
})

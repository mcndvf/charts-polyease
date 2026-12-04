// Run: npm i --no-save linkedom@0.18 && node tools/acceptance/wallet-ranking-dom.mjs "$PWD"
import {parseHTML} from 'linkedom'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const root=process.argv[2]
const html=readFileSync(root+'/public/wallet-research/index.html','utf8')
const {window,document}=parseHTML(html)
const S=window.HTMLSelectElement.prototype
Object.defineProperty(S,'value',{get(){const o=[...this.querySelectorAll('option')];return (o.find(x=>x.hasAttribute('selected'))??o[0])?.getAttribute('value')??''},set(v){for(const o of this.querySelectorAll('option'))o.toggleAttribute('selected',o.getAttribute('value')===String(v))},configurable:true})
Object.defineProperty(window.HTMLOptionElement.prototype,'value',{get(){return this.getAttribute('value')??this.textContent},set(v){this.setAttribute('value',v)},configurable:true})
const store=new Map();const ss={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
Object.assign(globalThis,{window,document,Event:window.Event,Node:window.Node,HTMLElement:window.HTMLElement,sessionStorage:ss,localStorage:ss,location:{pathname:'/wallet-research/',search:'',href:''},matchMedia:()=>({matches:false,addEventListener(){}}),innerWidth:1440,requestAnimationFrame:f=>setTimeout(f,0),addEventListener(){},history:{replaceState(){}}})
Object.defineProperty(globalThis,'navigator',{value:{language:'zh-CN',languages:['zh-CN'],userAgent:'node'},configurable:true})
const posts=[];let follows=[]
globalThis.fetch=async(url,init={})=>{const path=String(url).split('?')[0];const f=root+'/public'+path
 if(path==='/account/api/session')return {ok:true,status:200,json:async()=>({address:'0x'+'a'.repeat(40),binding:'bind-1'})}
 if(path==='/account/api/wallet-follows'){if(init.method==='POST'){const b=JSON.parse(init.body);posts.push({b,h:init.headers});follows=b.follow?[{address:b.address,weekly:0,open_since:b.openings?1:null}]:[]}return {ok:true,status:200,json:async()=>({wallets:follows,telegram:{linked:true}})}}
 if(path.startsWith('/account/api/'))return {ok:false,status:401,json:async()=>({})};if(!existsSync(f)||!path.endsWith('.json'))return {ok:false,status:404,json:async()=>({})};return {ok:true,status:200,json:async()=>JSON.parse(readFileSync(f,'utf8'))}}
const src=[...html.matchAll(/<script type="module" src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(s=>s.includes('wallet-research'))
for(const s of src)await import(root+'/public'+s)
await new Promise(r=>setTimeout(r,800))
const head=document.querySelector('th.wr-delay-compare-cell')?.textContent
console.log('header:',head)
const rows=[...document.querySelectorAll('#wr-rows tr')].slice(0,4).map(r=>r.textContent.replace(/\s+/g,' ').slice(0,260))
console.log(rows.join('\n'))
assert.match(head,/跟单复现/)
const cell=document.querySelector('#wr-rows tr [data-wr-compare]')?.textContent??''
assert.match(cell,/30s [+-]\d/);assert.match(document.querySelector('#wr-rows .wr-quality')?.textContent??'',/胜率 \d+%/)
assert.ok(document.querySelector('#wr-rows .wr-watch'),'watch button')
const btn=document.querySelector('#wr-rows .wr-watch'),wallet=btn.closest('tr').dataset.wallet
await btn.onclick();await new Promise(r=>setTimeout(r,50))
assert.equal(globalThis.location.href,'','no sign-in redirect when a session exists')
assert.equal(posts.length,1);assert.deepEqual(posts[0].b,{address:wallet,follow:true,weekly:false,openings:true});assert.equal(posts[0].h['X-Charts-Session'],'bind-1')
assert.match(document.querySelector('#wr-rows .wr-watch').textContent,/已关注新开仓/)
console.log('ranking DOM check passed')
process.exit(0)

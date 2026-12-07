// Notify IndexNow (Bing, Yandex, Seznam, Naver…; Bing's index also feeds ChatGPT search and
// Copilot) about sitemap URLs that are new or whose <lastmod> changed since the last
// accepted submission. Idempotent; state lives outside the repository.
//   node tools/indexnow.mjs --state /var/lib/charts-indexnow/state.json [--dry-run] [--all]
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {dirname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const ORIGIN='https://chats.polyease.app',HOST='chats.polyease.app',ENDPOINT='https://api.indexnow.org/indexnow',MAX=10000
const root=new URL('../public/',import.meta.url)
const arg=k=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:null}
export function sitemapEntries(xml){
 return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>({loc:/<loc>([^<]+)<\/loc>/.exec(m[1])?.[1]??null,lastmod:/<lastmod>([^<]+)<\/lastmod>/.exec(m[1])?.[1]??''})).filter(e=>e.loc?.startsWith(ORIGIN+'/'))
}
export function pending(entries,state,all=false){return entries.filter(e=>all||state[e.loc]!==(e.lastmod||'listed'))}
export async function keyFile(dir=root){
 const files=(await readdir(dir)).filter(f=>/^[0-9a-f]{32}\.txt$/.test(f))
 for(const f of files){const key=(await readFile(new URL(f,dir),'utf8')).trim();if(key===f.slice(0,32))return key}
 throw Error('IndexNow key file missing')
}
async function main(){
 const statePath=arg('--state')??'/var/lib/charts-indexnow/state.json',dry=process.argv.includes('--dry-run'),all=process.argv.includes('--all')
 const key=await keyFile()
 const entries=sitemapEntries(await readFile(new URL('sitemap.xml',root),'utf8'))
 let state={};try{state=JSON.parse(await readFile(statePath,'utf8'))}catch{}
 const todo=pending(entries,state,all).slice(0,MAX)
 if(!todo.length){console.log('IndexNow: nothing new ('+entries.length+' sitemap URLs)');return}
 if(dry){console.log('IndexNow dry run:',todo.length,'URLs',todo.slice(0,5).map(e=>e.loc));return}
 const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:HOST,key,keyLocation:ORIGIN+'/'+key+'.txt',urlList:todo.map(e=>e.loc)}),signal:AbortSignal.timeout(30000)})
 // 200 = accepted, 202 = accepted pending key validation.
 if(r.status!==200&&r.status!==202)throw Error('IndexNow HTTP '+r.status+' '+(await r.text()).slice(0,200))
 for(const e of todo)state[e.loc]=e.lastmod||'listed'
 for(const k of Object.keys(state))if(!entries.some(e=>e.loc===k))delete state[k]
 await mkdir(dirname(statePath),{recursive:true});await writeFile(statePath+'.tmp',JSON.stringify(state));await (await import('node:fs/promises')).rename(statePath+'.tmp',statePath)
 console.log('IndexNow: submitted',todo.length,'URLs, HTTP',r.status)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1})

// Public packages are immutable and exact-version, fetched only when imported.
// No user code, unknown private IDs, or private source is sent to the server.
import {validPineLibraries} from './libraries.mjs'
const idPattern=/^[A-Za-z_][\w-]{0,63}\/[A-Za-z_]\w{0,63}\/[1-9]\d{0,8}$/
export const registryImports=s=>[...String(s??'').matchAll(/^\s*import\s+([A-Za-z_][\w-]*\/[A-Za-z_]\w*\/[1-9]\d*)(?:\s+as\s+([A-Za-z_]\w*))?[ \t]*(?:\/\/[^\n]*)?$/gm)].map(m=>({id:m[1],alias:m[2]??m[1].split('/')[1]}))
export function createLibraryRegistry({fetcher=globalThis.fetch,cacheStorage=globalThis.caches,subtle=globalThis.crypto?.subtle,base='/pine/library-registry/'}={}){
 let indexPromise,cachePromise
 const memory=new Map(),pending=new Map()
 const open=()=>cachePromise??=(cacheStorage?cacheStorage.open('charts-pine-public-packages-v1').catch(()=>null):Promise.resolve(null))
 const hash=async text=>{if(!subtle)throw Error('Pine library integrity verification unavailable');return Array.from(new Uint8Array(await subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('')}
 async function index(){
  if(!indexPromise)indexPromise=(async()=>{
   const r=await fetcher(base+'index.json',{credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(10000)})
   if(!r.ok)throw Error('Pine library registry unavailable')
   const d=await r.json();if(d.schema!==1||!Array.isArray(d.libraries)||d.libraries.length>50000)throw Error('Invalid Pine library registry')
   const m=new Map();for(const x of d.libraries){if(!idPattern.test(x.id)||m.has(x.id)||!/^packs\/[0-9a-f]{64}\.json$/.test(x.path)||x.path!=='packs/'+x.sha256+'.json'||x.license!=='MPL-2.0'||!Number.isSafeInteger(x.bytes)||x.bytes>2000000)throw Error('Invalid Pine library manifest');m.set(x.id,x)}return m
  })().catch(e=>{indexPromise=null;throw e})
  return indexPromise
 }
 async function pack(row){
  if(memory.has(row.sha256))return memory.get(row.sha256)
  if(pending.has(row.sha256))return pending.get(row.sha256)
  const task=(async()=>{
   const store=await open(),url=base+row.path;let cached=await store?.match(url),text=cached?await cached.text():null,hit=text!==null
   if(text!==null&&await hash(text)!==row.sha256){await store.delete(url);text=null;hit=false}
   if(text===null){const r=await fetcher(url,{credentials:'omit',cache:'force-cache',signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Missing public library package '+row.id);text=await r.text()}
   if(await hash(text)!==row.sha256)throw Error('Pine library package integrity mismatch')
   const x=JSON.parse(text);if(x.id!==row.id||x.license!==row.license||x.sourceSha256!==row.sourceSha256||await hash(x.source)!==row.sourceSha256||x.runtimeSource&&await hash(x.runtimeSource)!==row.runtimeSha256)throw Error('Pine library identity mismatch')
   for(const p of x.projections??[])if(await hash(p.source)!==p.sha256||!row.projections?.some(q=>q.sha256===p.sha256&&JSON.stringify(q.exports)===JSON.stringify(p.exports)))throw Error('Pine library projection integrity mismatch')
   if(!hit)try{await store?.put(url,new Response(text,{headers:{'Content-Type':'application/json'}}))}catch{}
   memory.set(row.sha256,x);while(memory.size>32)memory.delete(memory.keys().next().value);return x
  })().finally(()=>pending.delete(row.sha256))
  pending.set(row.sha256,task);return task
 }
 async function resolve(source,provided=[],{bundled=[],historical=false}={}){
  const selected=new Map(provided.map(x=>[x.id,x])),seen=new Set(),missing=[],used=[]
  // Reviewed projections are only allowed for a single direct, non-builtin
  // alias import. Every alias use must be a call to a retained export.
  // Otherwise load the original full package, including all dependencies.
  const rootImports=registryImports(source)
  const projection=(p,id)=>{
   if(!historical||rootImports.length!==1||rootImports[0].id!==id||provided.length)return null
   const alias=rootImports[0].alias;if(['math','array','matrix','map','request','str','input','strategy','timeframe','syminfo','color','line','label','box','table'].includes(alias))return null
   const clean=source.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*/g,' ').replace(/^\s*import[^\n]*$/gm,'')
   const re=new RegExp('\\b'+alias+'\\b','g'),calls=[]
   for(const m of clean.matchAll(re)){const hit=/^\s*\.\s*([A-Za-z_]\w*)\s*\(/.exec(clean.slice(m.index+alias.length));if(!hit)return null;calls.push(hit[1])}
   return calls.length?(p.projections??[]).find(x=>calls.every(n=>x.exports.includes(n)))??null:null
  }

  if(!registryImports(source).length&&!provided.length)return {libraries:provided,missing,used}
  const builtin=new Map(bundled.map(x=>[x.id,x]));let manifest
  const getManifest=async()=>manifest??=await index()
  async function visit(code){
   for(const {id} of registryImports(code)){
    if(seen.has(id))continue
    seen.add(id);if(seen.size>32)throw Error('Pine library dependency discovery complexity limit')
    if(selected.has(id)){await visit(selected.get(id).source);continue}
    const b=builtin.get(id)
    if(b){for(const dependency of b.dependencies??[])await visit('import '+dependency);continue}
    const row=(await getManifest()).get(id)
    if(!row||!row.runtimeSha256){missing.push({id,reason:row?'source-only':'missing_library'});continue}
    const p=await pack(row),q=projection(p,id);const item={id,source:q?.source??p.runtimeSource}
    if(!validPineLibraries([...selected.values(),item],{historical})){missing.push({id,reason:'dataset_limit'});continue}
    selected.set(id,item);used.push({id,status:row.status,sha256:q?.sha256??row.runtimeSha256,...(q?{projection:true}:{})});await visit(item.source)
   }
  }
  await visit(source)
  return {libraries:[...selected.values()],missing,used}
 }
 return {index,pack,resolve}
}
let registry
export const publicLibraryRegistry=()=>registry??=createLibraryRegistry()

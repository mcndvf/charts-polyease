// Static hints only. The isolated runtime remains the authority for execution.
import catalog from './builtin-library-metadata.json' with {type:'json'}
import {publicLibraryRegistry,registryImports} from './library-registry.mjs'
import {validPineLibraries} from './libraries.mjs'
const builtins=new Map(catalog.map(x=>[x.id,x]))
export function pineImports(source){
 return registryImports(source)
}
// Remove comments and string bodies before inspecting function calls; never
// transmit private identifiers or a raw error. Literal selectors are handled separately.
function codeOnly(source){return String(source??'').replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/[^\n]*/g,x=>x.replace(/[^\n]/g,' '))}
export function inspectPineDependencies(source,packs=[]){
 const provided=new Map(packs.map(p=>[p.id,p.source])),libraries=new Map(),visited=new Set(),special=new Set(),metadata=new Set(),calls=new Set()
 function visit(code){
  const clean=codeOnly(code)
  for(const m of clean.matchAll(/\b((?:ta|math|array|matrix|map|request|input|strategy|line|label|box|table|polyline|timeframe)\.[A-Za-z_]\w*)\s*\(/g)){
   calls.add(m[1]);if(m[1].startsWith('request.')&&!['request.security','request.security_lower_tf'].includes(m[1]))special.add(m[1])
  }
  for(const m of clean.matchAll(/\bsyminfo\.(mintick|pricescale|minmove|mincontract|pointvalue)\b/g))metadata.add('syminfo.'+m[1])
  for(const {id,alias} of pineImports(code)){
   const names=[...clean.matchAll(new RegExp('\\b'+alias+'\\s*\\.\\s*([A-Za-z_]\\w*)\\s*\\(','g'))].map(m=>m[1])
   const lib=builtins.get(id),custom=provided.get(id),old=libraries.get(id)
   const exports=[...new Set([...(old?.exports??[]),...names])]
   const missing=custom?[]:lib?exports.filter(n=>!lib.exports.includes(n)):[]
   libraries.set(id,{id,exports,status:custom?'provided':!lib?'missing_library':missing.length?'missing_export':'bundled',missing})
   if(visited.has(id))continue
   visited.add(id);if(visited.size>32)throw Error('Pine dependency discovery complexity limit')
   if(custom)visit(custom);else if(lib)for(const id of lib.dependencies??[])visit('import '+id)
  }
 }
 visit(source)
 return {libraries:[...libraries.values()],special:[...special],metadata:[...metadata],calls:[...calls]}
}
// All packs remain local to the browser; explicit import takes precedence.
const storageKey='charts.pine.private-libraries.v1'
export function readLocalPineLibraries(storage=globalThis.localStorage){
 try{const a=JSON.parse(storage?.getItem(storageKey)??'[]');return Array.isArray(a)?a.filter(p=>validPineLibraries([p])).slice(0,128):[]}catch{return []}
}
export function saveLocalPineLibrary(pack,storage=globalThis.localStorage){
 if(!validPineLibraries([pack])||!/^\s*library\s*\(/m.test(pack.source))throw Error('Invalid Pine library source pack')
 if(!storage)throw Error('Local library storage unavailable')
 const a=[...readLocalPineLibraries(storage).filter(p=>p.id!==pack.id),pack].slice(-128)
 storage.setItem(storageKey,JSON.stringify(a));return pack
}
export function resolveLocalPineLibraries(source,provided=[],storage=globalThis.localStorage){
 const available=new Map(readLocalPineLibraries(storage).map(p=>[p.id,p])),selected=new Map(provided.map(p=>[p.id,p]))
 const seen=new Set()
 function visit(code){for(const {id} of pineImports(code)){if(seen.has(id))continue;seen.add(id);const pack=selected.get(id)??available.get(id);if(pack){selected.set(id,pack);visit(pack.source)}else if(builtins.has(id))for(const dep of builtins.get(id).dependencies??[])visit('import '+dep)}}
 visit(source)
 const packs=[...selected.values()];if(!validPineLibraries(packs))throw Error('Pine library source pack limit')
 return packs
}

export async function resolvePineLibraryPacks(source,provided=[],{historical=false}={}){return publicLibraryRegistry().resolve(source,resolveLocalPineLibraries(source,provided),{bundled:catalog,historical})}

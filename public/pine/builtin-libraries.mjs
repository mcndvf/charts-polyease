// Bundled, exact-version source packs. User-provided packs retain precedence.
// The public catalog contains original MPL source, runtime projection and notices.
// Never fetch source on import, change a version, or substitute missing exports.
import catalog from './builtin-libraries.json' with {type:'json'}
const byId=new Map(catalog.map(x=>[x.id,x]))
const imports=source=>[...String(source).matchAll(/^\s*import\s+([A-Za-z_]\w*\/[A-Za-z_]\w*\/[1-9]\d*)(?:\s+as\s+([A-Za-z_]\w*))?\s*(?:\/\/[^\n]*)?$/gm)].map(m=>({id:m[1],alias:m[2]??m[1].split('/')[1]}))
export function resolveBuiltinLibraries(source,packs=[],{historical=false}={}){
 const selected=new Map(packs.map(p=>[p.id,p])),provided=new Set(selected.keys()),used=[]
 const visit=code=>{
  for(const {id,alias} of imports(code)){
   if(provided.has(id))continue
   const lib=byId.get(id)
   if(!lib)continue
   // Do not let the compiler silently map an omitted original export to a
   // builtin of the same name. The unsupported export needs the original pack.
   const names=[...code.matchAll(new RegExp('\\b'+alias+'\\s*\\.\\s*([A-Za-z_]\\w*)\\s*\\(','g'))].map(m=>m[1])
   const missing=names.find(n=>lib.originalExports.includes(n)&&!lib.exports.includes(n))
   if(missing)throw Error("library '"+id+"' export '"+missing+"' is not in the built-in supported subset; supply the exact library source")
   if(selected.has(id))continue
   if(selected.size>=(historical?32:8))throw Error('Pine library source pack limit')
   selected.set(id,{id,source:lib.runtimeSource})
   used.push({id,sha256:lib.runtimeSha256})
   visit(lib.runtimeSource)
  }
 }
 visit(source);for(const p of packs)visit(p.source)
 return {libraries:[...selected.values()],used}
}

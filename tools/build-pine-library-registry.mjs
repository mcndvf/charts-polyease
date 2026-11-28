// Rebuild a content-addressed public registry from reviewed source assets.
// Never crawl TradingView or infer a version from a filename without provenance.
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const sha=s=>createHash('sha256').update(s).digest('hex')
const root=new URL('../public/pine/',import.meta.url),dir=new URL('library-registry/',root)
const builtins=JSON.parse(readFileSync(new URL('builtin-libraries.json',root),'utf8')),extra=JSON.parse(readFileSync(new URL('../services/pine/public-library-sources.json',import.meta.url),'utf8'))
const ids=new Set(),index=[],meta=[]
mkdirSync(dir,{recursive:true});mkdirSync(new URL('packs/',dir),{recursive:true})
const imports=s=>[...s.matchAll(/^\s*import\s+([A-Za-z_][\w-]*\/[A-Za-z_]\w*\/[1-9]\d*)/gm)].map(m=>m[1])
for(const v of [...builtins,...extra]){
 if(ids.has(v.id))throw Error('Duplicate exact library '+v.id)
 ids.add(v.id)
 if(!/^[A-Za-z_][\w-]{0,63}\/[A-Za-z_]\w{0,63}\/[1-9]\d{0,8}$/.test(v.id)||v.license!=='MPL-2.0'||sha(v.source)!==v.sourceSha256||v.runtimeSource&&sha(v.runtimeSource)!==v.runtimeSha256)throw Error('Invalid source '+v.id)
 const originalExports=v.originalExports??[],exports=v.exports??[],runtime=v.runtimeSource??null,sourceOnly=!runtime
 const projections=v.projections??[];for(const p of projections)if(sha(p.source)!==p.sha256||!p.exports.every(e=>originalExports.includes(e))||imports(p.source).length)throw Error('Invalid projection '+v.id)
 const pack={id:v.id,author:v.author,license:v.license,licenseUrl:v.licenseUrl,origin:v.origin,source:v.source,sourceSha256:v.sourceSha256,runtimeSource:runtime,runtimeSha256:v.runtimeSha256??null,...(projections.length?{projections}:{}),...(v.projectionNote?{projectionNote:v.projectionNote}:{}),...(v.publication?{publication:v.publication}:{})}
 const body=JSON.stringify(pack),digest=sha(body),path='packs/'+digest+'.json'
 writeFileSync(new URL(path,dir),body)
 const row={id:v.id,author:v.author,license:v.license,origin:v.origin,path,sha256:digest,sourceSha256:v.sourceSha256,runtimeSha256:v.runtimeSha256??null,originalExports,exports,dependencies:imports(runtime??v.source),originalDependencies:imports(v.source),...(projections.length?{projections:projections.map(p=>({exports:p.exports,sha256:p.sha256}))}:{}),status:sourceOnly?'source-only':v.validation??'builtin',bytes:Buffer.byteLength(body)}
 index.push(row)
 if(builtins.includes(v))meta.push({id:v.id,exports,originalExports,dependencies:imports(runtime??v.source)})
}
index.sort((a,b)=>a.id.localeCompare(b.id))
const body=JSON.stringify({schema:1,libraries:index})
writeFileSync(new URL('index.json',dir),body)
writeFileSync(new URL('builtin-library-metadata.json',root),JSON.stringify(meta))
console.log('Registry',index.length,'versions',index.filter(x=>x.runtimeSha256).length,'runtime candidates',Buffer.byteLength(body),'index bytes')

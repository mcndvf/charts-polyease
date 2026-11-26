import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url)),check=process.argv.includes('--check')
const strictTimezones={name:'resin-guest-timezone-boundary',setup(b){b.onLoad({filter:/\/runtime\/datetime\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),needle='  if (fmt === null) return ms;';if(source.split(needle).length!==2)throw Error('Pinned Resin timezone patch no longer matches');return {contents:source.replace(needle,'  if (fmt === null) throw new Error(\"Unsupported timezone in Resin guest: \" + timezone);'),loader:'ts'}})}}
const guest=await build({plugins:[strictTimezones],absWorkingDir:root,entryPoints:['services/pine/resin-guest.mjs'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2020',minify:true,legalComments:'inline',metafile:true})
if(Object.keys(guest.metafile.inputs).some(x=>!x.startsWith('node_modules/@nullarch/resin/')&&x!=='services/pine/resin-guest.mjs'))throw Error('Unexpected guest dependency')
const license=await readFile(new URL('../node_modules/@nullarch/resin/LICENSE',import.meta.url),'utf8')
const qlicenses=await Promise.all(['quickjs-emscripten-core','@jitl/quickjs-singlefile-browser-release-sync','@jitl/quickjs-ffi-types'].map(x=>readFile(new URL('../node_modules/'+x+'/LICENSE',import.meta.url),'utf8')))
if(!license.includes('Apache License')||!license.includes('Version 2.0'))throw Error('Resin license mismatch')
const banner='/*! Resin 0.4.0 — pinned 62268ab46629aefa6e71334b54d7446cf5803a54\n'+license+'\n'+qlicenses.join('\n')+' */'
if(banner.slice(0,-2).includes('*/'))throw Error('Unsafe license banner')
const out=await build({absWorkingDir:root,entryPoints:['public/pine/resin-worker.mjs'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'inline',metafile:true,banner:{js:banner},define:{__RESIN_GUEST__:JSON.stringify(guest.outputFiles[0].text)}})
if(Object.keys(out.metafile.inputs).some(x=>x.includes('/pinets/')||x.includes('/@nullarch/resin/')))throw Error('Resin or PineTS must not execute in host worker')
const bytes=Buffer.from(out.outputFiles[0].contents),path=new URL('../services/pine/resin-runner.bundle.mjs',import.meta.url)
if(check){if(!bytes.equals(await readFile(path)))throw Error('Resin worker stale')}else await writeFile(path,bytes)
console.log('Resin guest and isolated worker',bytes.length,'bytes')

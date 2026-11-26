import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const license=await readFile(new URL('../node_modules/@opus-aether-ai/pine-transpiler/LICENSE',import.meta.url),'utf8')
if(!license.startsWith('MIT License')||license.includes('*/'))throw Error('MIT parser license mismatch')
const {outputFiles,metafile}=await build({absWorkingDir:root,entryPoints:['public/pine/mit-worker.mjs'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',minify:true,sourcemap:false,legalComments:'inline',metafile:true,banner:{js:'/*! '+license+' */'}})
if(Object.keys(metafile.inputs).some(s=>s.includes('/pinets/')||s.endsWith('/pine/worker.mjs')))throw Error('Legacy PineTS code must not enter public worker')
const out=new URL('../services/pine/mit-runner.bundle.js',import.meta.url),bytes=Buffer.from(outputFiles[0].contents)
if(process.argv.includes('--check')){if(!bytes.equals(await readFile(out)))throw Error('MIT Pine worker bundle is stale')}
else await writeFile(out,bytes)
console.log('MIT Pine worker',bytes.length,'bytes; no PineTS dependency')

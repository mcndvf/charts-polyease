import {build} from 'esbuild'
import {readFile,writeFile,readdir,unlink,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {sharedPageAssets} from './shared-page-assets.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const assets=await sharedPageAssets(new URL('../',import.meta.url))
// Code splitting: modules only reached through import() (migration assistant, referral
// signing, Binance icon map) become content-hashed chunks fetched on first use, so the
// first screen downloads and parses less JavaScript.
const result=await build({absWorkingDir:root,entryPoints:['public/app.js'],bundle:true,splitting:true,outdir:'public',entryNames:'workspace.bundle',chunkNames:'chunks/workspace-[hash]',external:['./exchange.bundle.mjs'],write:false,metafile:true,plugins:[assets.plugin],format:'esm',platform:'browser',target:'es2022',minifySyntax:true,minifyWhitespace:true,legalComments:'inline',banner:{js:'/* Generated from public/app.js by tools/build-workspace.mjs. */'}})
const first=await build({absWorkingDir:root,entryPoints:['public/first-chart-entry.mjs'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',minify:true})
const firstJS=first.outputFiles[0].contents,firstHash=createHash('sha256').update(firstJS).digest('hex').slice(0,20),firstFile=new URL('../public/first-chart.bundle.js',import.meta.url)
const entryPath=root+'public/workspace.bundle.js'
const entry=result.outputFiles.find(f=>f.path===entryPath)
if(!entry)throw Error('Missing workspace entry output')
const chunks=result.outputFiles.filter(f=>f!==entry)
const js=entry.contents,hash=createHash('sha256').update(js).digest('hex').slice(0,20),file=new URL('../public/workspace.bundle.js',import.meta.url),page=new URL('../public/index.html',import.meta.url)
const chunkDir=new URL('../public/chunks/',import.meta.url)
// Chunks the entry imports statically are needed for first paint: preload them in parallel.
const entryMeta=result.metafile.outputs['public/workspace.bundle.js'],staticChunks=(entryMeta?.imports??[]).filter(i=>i.kind==='import-statement'&&i.path.startsWith('public/chunks/')).map(i=>i.path.slice('public/'.length))
const modalHash=createHash('sha256').update(await readFile(new URL('../public/modal-ui.css',import.meta.url))).digest('hex').slice(0,20)
const styleHash=createHash('sha256').update(await readFile(new URL('../public/style.css',import.meta.url))).digest('hex').slice(0,20)
// Unbundled modules loaded later (account/wallet.mjs → i18n/runtime.mjs) must reuse the
// bundle's catalog module instead of downloading catalog.mjs a second time.
const before=await readFile(page,'utf8'),html=before.replace(/<script type="importmap">.*?<\/script>\n?/,'').replace('<meta charset="utf-8">','<meta charset="utf-8">\n'+assets.importMap()).replace(/<script type="module" async src="\/first-chart\.bundle\.js(?:\?v=[^"]+)?"><\/script>\s*/g,'').replace('<script src="/install-meta.js', '<script type="module" async src="/first-chart.bundle.js?v='+firstHash+'"></script>\n  <script src="/install-meta.js').replace(/href="\/style\.css(?:\?v=[^"]+)?"/,'href="/style.css?v='+styleHash+'"').replace(/href="\/modal-ui\.css(?:\?v=[^"]+)?"/,'href="/modal-ui.css?v='+modalHash+'"').replace(/<link rel="modulepreload" href="[^"]+">/g,'').replace('</head>',assets.preloads(result)+staticChunks.map(c=>'<link rel="modulepreload" href="/'+c+'">').join('')+'</head>').replace(/src="\/(?:app|workspace\.bundle)\.js\?v=[^"]+"/,'src="/workspace.bundle.js?v='+hash+'"')
if(!html.includes('src="/workspace.bundle.js?v='+hash+'"'))throw Error('Missing workspace entry')
const wanted=new Set(chunks.map(c=>c.path.slice((root+'public/chunks/').length)))
let existing=[];try{existing=(await readdir(chunkDir)).filter(f=>/^workspace-[A-Za-z0-9]+\.js$/.test(f))}catch{}
if(process.argv.includes('--check')){
 if(!(await readFile(firstFile)).equals(Buffer.from(firstJS)))throw Error('First chart bundle is stale')
 const old=await readFile(file)
 if(!old.equals(Buffer.from(js))||before!==html)throw Error('Workspace bundle is stale: npm run build:workspace')
 for(const c of chunks){let prev=null;try{prev=await readFile(c.path)}catch{};if(!prev?.equals(Buffer.from(c.contents)))throw Error('Workspace chunk is stale: npm run build:workspace')}
 if(existing.some(f=>!wanted.has(f)))throw Error('Stale workspace chunk files: npm run build:workspace')
}else{
 await mkdir(chunkDir,{recursive:true})
 for(const c of chunks)await writeFile(c.path,c.contents)
 for(const f of existing)if(!wanted.has(f))await unlink(new URL(f,chunkDir))
 await writeFile(firstFile,firstJS);await writeFile(file,js);await writeFile(page,html)
}
console.log('Workspace bundle',hash,js.length,'bytes ·',chunks.length,'chunks',chunks.reduce((n,c)=>n+c.contents.length,0),'bytes')

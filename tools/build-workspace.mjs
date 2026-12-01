import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {sharedPageAssets} from './shared-page-assets.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const assets=await sharedPageAssets(new URL('../',import.meta.url))
const result=await build({absWorkingDir:root,entryPoints:['public/app.js'],bundle:true,external:['./exchange.bundle.mjs'],write:false,metafile:true,plugins:[assets.plugin],format:'esm',platform:'browser',target:'es2022',minifySyntax:true,minifyWhitespace:true,legalComments:'inline',banner:{js:'/* Generated from public/app.js by tools/build-workspace.mjs. */'}})
const js=result.outputFiles[0].contents,hash=createHash('sha256').update(js).digest('hex').slice(0,20),file=new URL('../public/workspace.bundle.js',import.meta.url),page=new URL('../public/index.html',import.meta.url)
const modalHash=createHash('sha256').update(await readFile(new URL('../public/modal-ui.css',import.meta.url))).digest('hex').slice(0,20)
const styleHash=createHash('sha256').update(await readFile(new URL('../public/style.css',import.meta.url))).digest('hex').slice(0,20)
const before=await readFile(page,'utf8'),html=before.replace(/href="\/style\.css(?:\?v=[^"]+)?"/,'href="/style.css?v='+styleHash+'"').replace(/href="\/modal-ui\.css(?:\?v=[^"]+)?"/,'href="/modal-ui.css?v='+modalHash+'"').replace(/<link rel="modulepreload" href="[^"]+">/g,'').replace('</head>',assets.preloads(result)+'</head>').replace(/src="\/(?:app|workspace\.bundle)\.js\?v=[^"]+"/,'src="/workspace.bundle.js?v='+hash+'"')
if(!html.includes('src="/workspace.bundle.js?v='+hash+'"'))throw Error('Missing workspace entry')
if(process.argv.includes('--check')){
 const old=await readFile(file)
 if(!old.equals(Buffer.from(js))||before!==html)throw Error('Workspace bundle is stale: npm run build:workspace')
}else{await writeFile(file,js);await writeFile(page,html)}
console.log('Workspace bundle',hash,js.length,'bytes')

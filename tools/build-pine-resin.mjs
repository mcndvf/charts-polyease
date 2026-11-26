import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url)),check=process.argv.includes('--check')
const strictTimezones={name:'resin-guest-timezone-boundary',setup(b){b.onLoad({filter:/\/runtime\/datetime\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),needle='  if (fmt === null) return ms;';if(source.split(needle).length!==2)throw Error('Pinned Resin timezone patch no longer matches');return {contents:source.replace(needle,'  if (fmt === null) throw new Error(\"Unsupported timezone in Resin guest: \" + timezone);'),loader:'ts'}})}}
// The pinned upstream discards alert arguments. Emit them at the actual AST
// call site, including inside UDF/method/conditional statements. No text rewriting
// of the submitted Pine and no evaluation in the browser host.
const alertCodegen={name:'resin-historical-alert-calls',setup(b){
 b.onLoad({filter:/\/transpiler\/codegen\.ts$/},async({path})=>{
  if(!path.includes('/@nullarch/resin/'))return
  let source=await readFile(path,'utf8')
  const stmt='        const nestedPlotArgs = [...stmt.expr.args, ...stmt.expr.kwargs.map((kw) => kw.value)].filter('
  const expr='  if (program.noopStmtCalls.has(expr)) {'
  if(source.split(stmt).length!==2||source.split(expr).length!==2)throw Error('Pinned Resin alert patch mismatch')
  source=source.replace(stmt,'        if (stmt.expr.callee.kind === "Identifier" && ["alert","alertcondition"].includes(stmt.expr.callee.name)) return genCallExpr(stmt.expr, program, funcCtx)+";";\n'+stmt)
  const code=`  if (program.noopStmtCalls.has(expr) && expr.callee.kind === "Identifier" && ["alert","alertcondition"].includes(expr.callee.name)) {
    if (secCtx !== null) throw new Error("Alert in security context is unsupported");
    const name=expr.callee.name;
    const keys=name==="alert"?["message","freq"]:["condition","title","message"];
    if(expr.args.length>keys.length || expr.kwargs.some((kw,i)=>!keys.includes(kw.name)||keys.indexOf(kw.name)<expr.args.length||expr.kwargs.slice(0,i).some(k=>k.name===kw.name)))throw new Error("Invalid historical alert arguments");
    const values=keys.map((key,i)=>expr.args[i]??expr.kwargs.find(kw=>kw.name===key)?.value);
    if(!values[0])throw new Error("Missing historical alert argument");
    if(name==="alertcondition"&&values.slice(1).some(v=>v&&v.kind!=="StringLiteral"))throw new Error("alertcondition title/message must be constant literal in historical mode");
    const args=values.map((v,i)=>v?genExpr(v,program,funcCtx):name==="alert"&&i===1?JSON.stringify("freq_once_per_bar"):JSON.stringify(""));
    return \`$.peHistoricalAlert(\${JSON.stringify(name)},\${expr.line},\${expr.col},\${args.join(",")})\`;
  }
`;
  return {contents:source.replace(expr,code+expr),loader:'ts'}
 })
}}
const explicitEmptyChar={name:'resin-explicit-empty-char',setup(b){b.onLoad({filter:/\/analyzer\/call-expr\.ts$/},async({path})=>{if(!path.includes('/@nullarch/resin/'))return;const source=await readFile(path,'utf8'),needle='ch.kind === "StringLiteral" && ch.value !== "" ? ch.value : "★"';if(source.split(needle).length!==2)throw Error('Pinned Resin char patch mismatch');return {contents:source.replace(needle,'ch.kind === "StringLiteral" ? ch.value : "★"'),loader:'ts'}})}}
const guest=await build({plugins:[strictTimezones,alertCodegen,explicitEmptyChar],absWorkingDir:root,entryPoints:['services/pine/resin-guest.mjs'],bundle:true,write:false,format:'iife',platform:'browser',target:'es2020',minify:true,legalComments:'inline',metafile:true})
if(Object.keys(guest.metafile.inputs).some(x=>!x.startsWith('node_modules/@nullarch/resin/')&&!x.startsWith('node_modules/moment-timezone/')&&!x.startsWith('node_modules/moment/')&&!['services/pine/resin-guest.mjs','services/pine/resin-timezones.mjs'].includes(x)))throw Error('Unexpected guest dependency')
const license=await readFile(new URL('../node_modules/@nullarch/resin/LICENSE',import.meta.url),'utf8')
const qlicenses=await Promise.all(['quickjs-emscripten-core','@jitl/quickjs-singlefile-browser-release-sync','@jitl/quickjs-ffi-types','moment-timezone','moment'].map(x=>readFile(new URL('../node_modules/'+x+'/LICENSE',import.meta.url),'utf8')))
if(!license.includes('Apache License')||!license.includes('Version 2.0'))throw Error('Resin license mismatch')
const banner='/*! Resin 0.4.0 — pinned 62268ab46629aefa6e71334b54d7446cf5803a54\n'+license+'\n'+qlicenses.join('\n')+' */'
if(banner.slice(0,-2).includes('*/'))throw Error('Unsafe license banner')
const out=await build({absWorkingDir:root,entryPoints:['public/pine/resin-worker.mjs'],bundle:true,write:false,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'inline',metafile:true,banner:{js:banner},define:{__RESIN_GUEST__:JSON.stringify(guest.outputFiles[0].text)}})
if(Object.keys(out.metafile.inputs).some(x=>x.includes('/pinets/')||x.includes('/@nullarch/resin/')))throw Error('Resin or PineTS must not execute in host worker')
const bytes=Buffer.from(out.outputFiles[0].contents),path=new URL('../services/pine/resin-runner.bundle.mjs',import.meta.url)
if(check){if(!bytes.equals(await readFile(path)))throw Error('Resin worker stale')}else await writeFile(path,bytes)
console.log('Resin guest and isolated worker',bytes.length,'bytes')

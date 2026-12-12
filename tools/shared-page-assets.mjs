import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
// Large, pure shared modules are fetched once per browser rather than copied
// into every page entry. Preload direct dependencies alongside the entry.
export async function sharedPageAssets(root){
 async function asset(source,target){
  const contents=await readFile(new URL('public/'+source,root));
  const file=new URL('public/'+target,root);
  if(process.argv.includes('--check')){if(!contents.equals(await readFile(file)))throw Error('Stale shared page asset: '+target)}else await writeFile(file,contents);
  return '/'+target+'?v='+createHash('sha256').update(contents).digest('hex').slice(0,20);
 }
 // Use cacheable .js URLs while preserving the pinned original ESM sources.
 const catalog=await asset('i18n/catalog.mjs','i18n/catalog.bundle.js');
 const ta=await asset('vendor/ta-lib-6435b2ad.mjs','vendor/ta-lib-6435b2ad.bundle.js');
 return {plugin:{name:'shared-page-assets',setup(build){
  build.onResolve({filter:/^(?:\.\/catalog\.mjs|\.\/vendor\/ta-lib-6435b2ad\.mjs)$/},args=>{
   if(args.path==='./catalog.mjs'&&args.importer.endsWith('/i18n/runtime.mjs'))return {path:catalog,external:true};
   if(args.path==='./vendor/ta-lib-6435b2ad.mjs'&&args.importer.endsWith('/indicator-extension.mjs'))return {path:ta,external:true};
  });
 }},importMap(){return '<script type="importmap">'+JSON.stringify({imports:{'/i18n/catalog.mjs':catalog}})+'</script>';},preloads(result){const imports=new Set(Object.values(result.metafile.outputs).flatMap(out=>out.imports.map(i=>i.path)));return [catalog,ta].filter(url=>imports.has(url)).map(url=>`<link rel="modulepreload" href="${url}">`).join('');}};
}

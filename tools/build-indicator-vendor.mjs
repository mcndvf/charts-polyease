import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const license=await readFile(new URL('node_modules/@ixjb94/indicators/LICENCE.md',root),'utf8');
const {outputFiles}=await build({stdin:{contents:"export {IndicatorsSync} from '@ixjb94/indicators/dist/core/indicatorsSync.js';",resolveDir:new URL('.',root).pathname},bundle:true,write:false,format:'esm',platform:'neutral',target:'es2022',minify:true,banner:{js:'/*! @ixjb94/indicators 1.2.6 | MIT\n'+license.replace(/\r/g,'').replace(/\*\//g,'* /')+'\n*/'}});
const dest=new URL('public/vendor/ixjb94-indicators.mjs',root),data=Buffer.from(outputFiles[0].contents);
if(process.argv.includes('--check')){if(!data.equals(await readFile(dest)))throw Error('Indicator vendor bundle is stale')}else await writeFile(dest,data);
console.log('Indicator vendor bundle',data.length,'bytes');

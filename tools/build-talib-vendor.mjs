// Generate a fixed, pure-JS bundle from official TA-Lib TypeScript source.
// Source: https://github.com/TA-Lib/ta-lib/tree/6435b2adf5c51ad60d70f2912ab584de0ee86614/ta_codegen/output/ts/library
import {build} from 'esbuild';
import {readFile,writeFile,mkdtemp,rm,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=new URL('../',import.meta.url);
const pinned='6435b2adf5c51ad60d70f2912ab584de0ee86614';
const output=new URL('public/vendor/ta-lib-'+pinned.slice(0,8)+'.mjs',root);
const manifest=new URL('public/vendor/ta-lib-'+pinned.slice(0,8)+'.json',root);
const hash=b=>createHash('sha256').update(b).digest('hex');
if(process.argv.includes('--check')){
 const m=JSON.parse(await readFile(manifest,'utf8'));
 if(m.commit!==pinned||m.sha256!==hash(await readFile(output)))throw Error('TA-Lib vendor hash mismatch');
 console.log('TA-Lib vendor verified',m.entries,'indicators');process.exit(0);
}
const source=process.argv[2];
if(!source)throw Error('Provide extracted pinned TA-Lib ta_codegen/output/ts/library directory');
const src=resolve(source,'src');
const tmp=await mkdtemp(join(tmpdir(),'charts-talib-meta-'));
try{
 const metadata=join(tmp,'metadata.mjs');
 await build({entryPoints:[join(src,'js/abstract/index.ts')],outfile:metadata,bundle:true,minify:true,format:'esm',platform:'neutral',target:'es2022',legalComments:'none'});
 const {Functions,FuncFlags,InputType,InputFlags,OptInputType,OutputFlags}=await import(pathToFileURL(metadata));
 const chosen=new Set('AC ADR ASI AVGDEV AVGPRICE BBW CG CHOP CKSP CMO COPPOCK CRSI CTI DOSC DX ER ERI FRAMA HT_DCPERIOD HT_DCPHASE HT_PHASOR HT_SINE HT_TRENDLINE HT_TRENDMODE IBS IMI KURTOSIS LINEARREG_ANGLE MACDV MAENV MAMA MCGD MEDIAN MEDPRICE PERCENTB PERCENTILE PERCENTRANK PSO ROGERSSATCHELL RVIR RVOL SI SKEW SQZMOM SSF STC SWAK_2PHP SWAK_BP SWAK_BUTTER SWAK_GAUSS SWAK_HP T3 TRANGE TYPPRICE VORTEX WAVETREND WCLPRICE'.split(' '));
 const excluded=new Set(JSON.parse(await readFile(new URL('tools/talib-exclusions.json',root),'utf8')).excluded);
 const files=await readdir(join(src,'func'));
 const entries=[],imports=[],calls=[];
 for(const f of Functions.all()){
  if(!(chosen.has(f.name)||f.hasFlags(FuncFlags.CANDLESTICK))||excluded.has(f.name))continue;
  if(f.inputs.length!==1||f.hasFlags(FuncFlags.DISPLAY_SHIFT)||f.optInputs.length>8)throw Error('Unsupported metadata '+f.name);
  const input=f.inputs[0],fields=input.type===InputType.PRICE?Object.entries(InputFlags).filter(([,v])=>(input.flags&v)!==0).map(([k])=>({PRICE_OPEN:'open',PRICE_HIGH:'high',PRICE_LOW:'low',PRICE_CLOSE:'close',PRICE_VOLUME:'volume'})[k]):input.type===InputType.REAL?['close']:[];
  if(!fields.length||fields.some(k=>!k))throw Error('Unsupported data '+f.name);
  const types=f.optInputs.map(o=>{
   const integer=o.type===OptInputType.INTEGER_RANGE||o.type===OptInputType.INTEGER_LIST;
   if(o.values){const values=o.values.map(v=>v.value).filter(v=>v>=0&&v<=500);return {min:Math.min(...values),max:Math.max(...values),integer,values};}
   return {min:Math.max(0,o.min),max:Math.min(500,o.max),integer};
  });
  const params=f.optInputs.map(o=>o.defaultValue);
  if(params.some((v,i)=>v<types[i].min||v>types[i].max||types[i].values&&!types[i].values.includes(v)))throw Error('Unsupported defaults '+f.name);
  const file=files.find(n=>n.slice(0,-3).toLowerCase()===f.name.replaceAll('_','').toLowerCase());
  if(!file)throw Error('Missing typed source '+f.name);
  const fn=file.slice(0,-3),idx=entries.length,alias='f'+idx,lb='l'+idx;
  imports.push('import {'+fn+' as '+alias+','+fn+'Lookback as '+lb+'} from '+JSON.stringify(join(src,'func',file))+';');
  entries.push({name:f.name,kind:f.name.toLowerCase(),title:f.hint||f.name,category:f.group,main:f.hasFlags(FuncFlags.OVERLAP_STUDY),inputs:fields,params,types,paramNames:f.optInputs.map(o=>o.key),fields:f.outputs.map(o=>f.outputs.length===1?'p0':o.key),outputKeys:f.outputs.map(o=>o.key),figureTypes:f.outputs.map(o=>f.hasFlags(FuncFlags.CANDLESTICK)||(o.flags&OutputFlags.HISTOGRAM)?'bar':'line'),pattern:f.hasFlags(FuncFlags.CANDLESTICK),price:input.type===InputType.PRICE});
  calls.push(JSON.stringify(f.name)+':{calculate:'+alias+',lookback:'+lb+'}');
 }
 const license=await readFile(resolve(source,'LICENSE'),'utf8');
 const result=await build({stdin:{contents:imports.join('\n')+'\nexport const metadata='+JSON.stringify(entries)+';\nexport const functions={'+calls.join(',')+'};',resolveDir:src},bundle:true,write:false,format:'esm',platform:'neutral',target:'es2022',minify:true,legalComments:'none',banner:{js:'/*! TA-Lib official TypeScript 0.8.4, commit '+pinned+' | BSD-3-Clause\n'+license.replace(/\r/g,'').replace(/\*\//g,'* /')+'\n*/'}});
 const data=Buffer.from(result.outputFiles[0].contents);
 await writeFile(output,data);await writeFile(manifest,JSON.stringify({commit:pinned,source:'https://github.com/TA-Lib/ta-lib',license:'BSD-3-Clause',entries:entries.length,sha256:hash(data)},null,2)+'\n');
 console.log('TA-Lib vendor',entries.length,'indicators',data.length,'bytes');
}finally{await rm(tmp,{recursive:true,force:true})}

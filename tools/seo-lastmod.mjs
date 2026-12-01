import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),manifest=resolve(root,'tools/seo-lastmod.json'),sitemap=resolve(root,'public/sitemap.xml'),origin='https://chats.polyease.app';
const pathPattern=/^\/(?:[A-Za-z0-9-]+\/)*$/;
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const digest=async path=>createHash('sha256').update(await readFile(resolve(root,'public',path.slice(1),'index.html'))).digest('hex');
async function load(){return JSON.parse(await readFile(manifest,'utf8'))}
export async function applyLastmod(xml){
 const dates=await load();
 const result=[];
 let offset=0;
 for(const m of xml.matchAll(/<url><loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)){
  const path=m[1].slice(origin.length),entry=dates[path];
  let value=m[0].replace(/<lastmod>[^<]*<\/lastmod>/g,'');
  if(m[1]===origin+path&&pathPattern.test(path)&&entry&&datePattern.test(entry.date)&&entry.sha256===await digest(path))
   value=value.replace('</loc>','</loc><lastmod>'+entry.date+'</lastmod>');
  result.push(xml.slice(offset,m.index),value);offset=m.index+m[0].length;
 }
 result.push(xml.slice(offset));return result.join('');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [mode,date,...paths]=process.argv.slice(2);
 if(mode==='--record'){
  if(!datePattern.test(date)||!paths.length||paths.some(p=>!pathPattern.test(p)))throw Error('Provide a reviewed content update date and exact public paths');
  const dates=await load(),xml=await readFile(sitemap,'utf8');
  for(const path of paths){if(!xml.includes('<loc>'+origin+path+'</loc>'))throw Error('Not in sitemap: '+path);dates[path]={date,sha256:await digest(path)}}
  await writeFile(manifest,JSON.stringify(Object.fromEntries(Object.entries(dates).sort(([a],[b])=>a.localeCompare(b))),null,2)+'\n');
 }else if(mode!=='--check'&&mode!==undefined)throw Error('Unknown lastmod command');
 const xml=await readFile(sitemap,'utf8'),next=await applyLastmod(xml);
 if(mode==='--check'){if(xml!==next)throw Error('Stale sitemap lastmod')}else await writeFile(sitemap,next);
 console.log('Reviewed sitemap lastmod entries:',(next.match(/<lastmod>/g)||[]).length);
}

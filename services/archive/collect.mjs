import {spawn} from 'node:child_process';
import {mkdir,open,readdir,stat,statfs,readFile} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {loadArchive} from '../../public/archive/engine.mjs';
const recorder=join(dirname(fileURLToPath(import.meta.url)),'record.mjs');
export async function collect({coin,seconds,segments,dir,maxBytes=1024*1024*1024,minFreeBytes=10*1024*1024*1024,freeBytes=async path=>{const s=await statfs(path);return s.bavail*s.bsize},record=runRecorder,pause=ms=>new Promise(r=>setTimeout(r,ms)),stopped=()=>false}){
 if(!/^[A-Z0-9][A-Z0-9:_-]{0,39}$/.test(coin??'')||!Number.isInteger(seconds)||seconds<1||seconds>3600||!Number.isInteger(segments)||segments<1||segments>10000||!Number.isSafeInteger(maxBytes)||maxBytes<64*1024*1024||!Number.isSafeInteger(minFreeBytes)||minFreeBytes<0||!dir)throw Error('Invalid collector configuration');
 await mkdir(dir,{recursive:true,mode:0o700});const path=resolve(dir);
 const lock=await open(join(path,'.collector.lock'),'wx',0o600);
 const journalPath=join(path,'segments.jsonl');let journal;
 try{
  journal=await open(journalPath,'a',0o600);
  let total=0;
  for(const name of await readdir(path)){const x=await stat(join(path,name));if(x.isFile())total+=x.size}
  const out=[];let stopReason="segment_limit";
  for(let i=0;i<segments&&!stopped();i++){
   if(total+64*1024*1024>maxBytes){stopReason='archive_budget';break}
   const available=await freeBytes(path);
   if(!Number.isFinite(available)||available<minFreeBytes+64*1024*1024){stopReason='disk_reserve';break}
   const name=coin.replaceAll(':','_')+'-'+Date.now()+'-'+randomUUID()+'.json',file=join(path,name);
   const started=Date.now();let error=null,verified=null;
   try{await record(coin,seconds,file);const s=await stat(file);if(s.size>48e6)throw Error('segment too large');verified=await loadArchive(JSON.parse(await readFile(file,'utf8')));if(verified.payload.coin!==coin)throw Error('segment identity mismatch');total+=s.size}
   catch(e){error=String(e.message).slice(0,200);verified=null;try{total+= (await stat(file)).size}catch{}}
   const entry={file:name,started,finished:Date.now(),hash:verified?.hash??null,records:verified?.payload.records.length??null,endReason:verified?.payload.end_reason??null,error};
   await journal.write(JSON.stringify(entry)+'\n');await journal.sync();out.push(entry);
   if(stopped())break;
   if(i+1<segments)await pause(error?5000:1000);
  }
  return{segments:out,bytes:total,stopped:stopped(),stopReason:stopped()?"requested":stopReason};
 }finally{await journal?.close();await lock.close();const {unlink}=await import('node:fs/promises');await unlink(join(path,'.collector.lock'))}
}
function runRecorder(coin,seconds,file){
 return new Promise((res,rej)=>{const p=spawn(process.execPath,[recorder,coin,String(seconds),file,'--permitted-local-use'],{stdio:['ignore','inherit','inherit']});p.once('error',rej);p.once('exit',(code,signal)=>code===0?res():rej(Error('Recorder exit '+(signal??code))))})
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [coin,s,n,dir,permission]=process.argv.slice(2);
 if(permission!=='--permitted-local-use')throw Error('Usage: node services/archive/collect.mjs BTC 300 12 /private/archive --permitted-local-use');
 let stopping=false;process.on('SIGINT',()=>{stopping=true});process.on('SIGTERM',()=>{stopping=true});
 const result=await collect({coin,seconds:Number(s),segments:Number(n),dir,stopped:()=>stopping});console.log(JSON.stringify({segments:result.segments.length,verified:result.segments.filter(x=>x.hash).length,bytes:result.bytes,stopped:result.stopped,stopReason:result.stopReason}));if(result.segments.some(x=>x.error))process.exitCode=1;
}


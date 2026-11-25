import {createLocalHistory} from '../services/data/local-history.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
process.umask(0o077);
const [database,op,...args]=process.argv.slice(2);
if(!database||!['import','list','export','aggregate'].includes(op))throw Error('Usage: node tools/local_history.mjs /private/history.sqlite import FILE | list | export SERIES ASOF_MS OUT | aggregate SERIES ASOF_MS PERIOD OUT');
const db=createLocalHistory({database});
try{
 if(op==='import'){if(args.length!==1)throw Error('Specify input file');console.log(JSON.stringify(await db.add(readFileSync(args[0],'utf8'))))}
 else if(op==='list'){console.log(JSON.stringify(db.list(),null,2))}
 else{
  const [series,time,periodOrOut,out]=args,t=Number(time);
  if(op==='export'){const r=db.asOf(series,t);if(!r)throw Error('No available version');writeFileSync(periodOrOut,r.raw,{flag:'wx',mode:0o600});console.log(JSON.stringify({captured:r.captured,digest:r.digest}))}
  else{const r=await db.aggregate(series,t,periodOrOut);if(!r.rows.length)throw Error('No complete buckets');writeFileSync(out,JSON.stringify(r),{flag:'wx',mode:0o600});console.log(JSON.stringify(r.derivation))}
 }
}finally{db.close()}

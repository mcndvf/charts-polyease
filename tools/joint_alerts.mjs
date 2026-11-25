import {createJointAlertStore} from '../services/alerts/joint-local.mjs';
import {readFileSync,statSync} from 'node:fs';
process.umask(0o077);
const [database,operation,path]=process.argv.slice(2);
if(!database||!['add','events','poll','watch'].includes(operation))throw Error('Usage: node tools/joint_alerts.mjs DB add RULE.json | events | poll BUNDLE.json | watch BUNDLE.json');
const db=createJointAlertStore({database});
function read(max){if(!path||statSync(path).size>max)throw Error('File missing or exceeds size limit');return readFileSync(path,'utf8')}
let running=false;
async function poll(){if(running)return;running=true;try{console.log(JSON.stringify(await db.poll(read(32e6))))}catch(e){console.error(e.message);if(operation!=='watch')process.exitCode=1}finally{running=false}}
if(operation==='watch'){
 // Explicit opt-in foreground process, no network, one poll per minute.
 await poll();setInterval(poll,60000);
}else try{
 if(operation==='add')console.log(db.add(JSON.parse(read(16384))));
 else if(operation==='events')console.log(JSON.stringify(db.events(),null,2));
 else await poll();
}finally{db.close()}

import {createJointAlertStore} from '../services/alerts/joint-local.mjs';
import {createLocalHistory} from '../services/data/local-history.mjs';
import {buildJointBundle} from '../services/alerts/joint-history.mjs';
import {readFileSync,statSync} from 'node:fs';
process.umask(0o077);
const [database,operation,path]=process.argv.slice(2);
if(!database||!['add','events','poll','watch','poll-history','watch-history'].includes(operation))throw Error('Usage: node tools/joint_alerts.mjs DB add RULE.json | events | poll BUNDLE.json | watch BUNDLE.json | poll-history CONFIG.json | watch-history CONFIG.json');
const db=createJointAlertStore({database});
function read(max){if(!path||statSync(path).size>max)throw Error('File missing or exceeds size limit');return readFileSync(path,'utf8')}
let running=false;
const fromHistory=operation.endsWith('-history'),watching=operation.startsWith('watch');
async function currentBundle(){
 if(!fromHistory)return read(32e6);
 const c=JSON.parse(read(32768));
 if(typeof c.historyDatabase!=='string'||!Array.isArray(c.chainFiles)||c.chainFiles.length>24||!Array.isArray(c.archiveFiles)||c.archiveFiles.length>24)throw Error('Invalid history input config');
 const files=[...c.chainFiles,...c.archiveFiles];
 if(files.reduce((n,f)=>n+statSync(f).size,0)>24e6)throw Error('Input file budget exceeded');
 statSync(c.historyDatabase);
 const history=createLocalHistory({database:c.historyDatabase});
 try{return await buildJointBundle(history,c.series,c.chainFiles.map(f=>readFileSync(f,'utf8')),c.archiveFiles.map(f=>readFileSync(f,'utf8')))}finally{history.close()}
}

async function poll(){if(running)return;running=true;try{console.log(JSON.stringify(await db.poll(await currentBundle())))}catch(e){console.error(e.message);if(!watching)process.exitCode=1}finally{running=false}}
if(watching){
 // Explicit opt-in foreground process, no network, one poll per minute.
 await poll();setInterval(poll,60000);
}else try{
 if(operation==='add')console.log(db.add(JSON.parse(read(16384))));
 else if(operation==='events')console.log(JSON.stringify(db.events(),null,2));
 else await poll();
}finally{db.close()}

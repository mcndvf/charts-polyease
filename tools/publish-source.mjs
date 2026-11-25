import {execFileSync} from 'node:child_process';
import {mkdir,writeFile,rename} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[a-f0-9]{40}$/.test(revision)||execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim())throw Error('Publish a clean committed checkout only');
const dir='private-source-archives';await mkdir(dir,{recursive:true,mode:0o700});
const zip=execFileSync('git',['archive','--format=zip','--prefix=charts-polyease/','HEAD'],{maxBuffer:32*1024*1024});
const hash=createHash('sha256').update(zip).digest('hex');
const filename='charts-polyease-source-'+revision+'.zip';
const checksum=filename+'.sha256';
async function atomic(name,body){const temp=join(dir,name+'.tmp');await writeFile(temp,body);await rename(temp,join(dir,name))}
await atomic(filename,zip);
await atomic(checksum,hash+'  '+filename+'\n');
// Retain internal legacy archive names for compatibility; never publish to web root.
await atomic('charts-polyease-source.zip',zip);
await atomic('charts-polyease-source.zip.sha256',hash+'  charts-polyease-source.zip\n');
await atomic('current.json',JSON.stringify({revision,filename,checksum,sha256:hash},null,2)+'\n');
console.log(JSON.stringify({revision,filename,checksum,sha256:hash}));

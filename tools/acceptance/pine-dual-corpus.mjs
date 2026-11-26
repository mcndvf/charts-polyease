import {readFile,readdir} from 'node:fs/promises'
import {runResinHistory} from '../../services/pine/resin-runner.bundle.mjs'
import {runMitIndicator} from '../../public/pine/mit-worker.mjs'
const root='node_modules/@opus-aether-ai/pine-transpiler/fixtures',dataset=await readFile('public/pine/fixture.json','utf8')
let passed=0,total=0
for(const file of [...(await readdir(root)).filter(x=>x.endsWith('.pine')),...(await readdir(root+'/feature-matrix')).filter(x=>x.endsWith('.pine')).map(x=>'feature-matrix/'+x)]){
 const source=await readFile(root+'/'+file,'utf8'),mode=/^strategy\(/m.test(source)?'advanced-strategy':'indicator'
 let r=await runMitIndicator({source,dataset,mode}),engine='MIT'
 if(r.execution!=='passed'){r=await runResinHistory({source,dataset,mode:'resin-history'});engine='Resin'}
 total++;if(r.execution==='passed')passed++
 console.log(file+' '+engine+' '+r.execution+(r.error?' — '+r.error:''))
}
console.log('DUAL_ENGINE_FIXTURES '+passed+'/'+total)

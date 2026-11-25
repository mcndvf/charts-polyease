import {exportPrivateHistory,exportMultiPeriodHistory} from '../services/v3/private-history.mjs';
import {join} from 'node:path';
import {writeFile} from 'node:fs/promises';
const [dir,coin,out,period='1h']=process.argv.slice(2);
if(!dir||!coin||!out)throw Error('Usage: node tools/v3-private-history.mjs PRIVATE_RESEARCH_DIR BTC|ETH|SOL|HYPE OUTPUT.json [1h|1m|multi]');
const opts={database:join(dir,period==='1h'?'history.sqlite':'v3-minute.sqlite'),stabilityDir:join(dir,'stability-v3'),coin};
const data=period==='multi'?await exportMultiPeriodHistory(opts):await exportPrivateHistory({...opts,period});
await writeFile(out,JSON.stringify(data),{flag:'wx',mode:0o600});
console.log(JSON.stringify({asset:coin,coverage:data.coverage,stabilitySnapshots:data.stabilitySnapshots,evaluations:data.evaluationTimes.length}));

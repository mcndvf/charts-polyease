import test from 'node:test'
import assert from 'node:assert/strict'
import {createIdleClock,idleLimit} from '../public/idle-session.mjs'
function fixture(wallet=false){let t=0,job=null,blocked=false,paused=[],resumes=0
 const clock=createIdleClock({wallet,now:()=>t,setTimer:(fn,ms)=>{job={fn,at:t+ms};return 1},clearTimer:()=>{job=null},canPause:()=>!blocked,onPause:m=>paused.push(m),onResume:()=>resumes++})
 return {clock,paused,get resumes(){return resumes},block:v=>{blocked=v},advance(ms){t+=ms;if(job&&job.at<=t){const f=job.fn;job=null;f()}},get scheduled(){return job?.at}}
}
test('free idles at exactly 20m, wallet at 30m; only explicit resume wakes',()=>{
 for(const [wallet,minutes] of [[false,20],[true,30]]){const f=fixture(wallet);assert.equal(idleLimit(wallet),minutes*60000);f.advance(minutes*60000-1);assert.equal(f.clock.sleeping,false);f.advance(1);assert.deepEqual(f.paused,[minutes]);f.clock.activity();f.clock.check();f.clock.setWallet(!wallet);assert.equal(f.clock.sleeping,true);assert.equal(f.scheduled,undefined);assert.equal(f.clock.resume(),true);assert.equal(f.resumes,1);assert.equal(f.clock.resume(),false)}
})
test('interaction resets deadline; wallet entitlement changes do not manufacture activity',()=>{const f=fixture();f.advance(19*60000);f.clock.activity();f.advance(19*60000);f.clock.setWallet(true);f.advance(10*60000);assert.equal(f.clock.sleeping,false);f.advance(60000);assert.deepEqual(f.paused,[30])})
test('sleep is deferred during an in-flight transaction and resumes only after it completes',()=>{const f=fixture(true);f.block(true);f.advance(31*60000);assert.equal(f.clock.sleeping,false);f.block(false);f.advance(1000);assert.deepEqual(f.paused,[30])})

test('a hidden tab pauses after two minutes without the dialog and resumes when visible',()=>{
 let t=0;const jobs=new Map();let id=0
 const setTimer=(fn,ms)=>{jobs.set(++id,{fn,at:t+ms});return id},clearTimer=x=>jobs.delete(x)
 const run=to=>{t=to;for(const [k,j] of [...jobs].sort((a,b)=>a[1].at-b[1].at))if(j.at<=t&&jobs.has(k)){jobs.delete(k);j.fn()}}
 const calls=[];let open=false
 const clock=createIdleClock({now:()=>t,setTimer,clearTimer,canPause:()=>true,canHide:()=>!open,onPause:(m,why)=>calls.push('pause:'+why),onResume:why=>calls.push('resume:'+why)})
 clock.visibility(true);run(119000);assert.deepEqual(calls,[])
 run(120000);assert.deepEqual(calls,['pause:hidden']);assert.equal(clock.reason,'hidden')
 clock.visibility(false);assert.deepEqual(calls,['pause:hidden','resume:hidden']);assert.equal(clock.sleeping,false)
 // Back to visible before the delay: nothing happens.
 clock.visibility(true);run(t+60000);clock.visibility(false);run(t+120000);assert.equal(calls.length,2)
 // An open dialog (order ticket, follow review) keeps the tab live; it is retried later.
 open=true;clock.visibility(true);run(t+120000);assert.equal(calls.length,2);open=false;run(t+30000);assert.deepEqual(calls.slice(2),['pause:hidden'])
 clock.visibility(false)
 // An idle sleep is not lifted by visibility: it still needs the user's click.
 run(t+30*60000);const idle=calls.at(-1);assert.equal(idle,'pause:idle');clock.visibility(true);clock.visibility(false);assert.equal(calls.at(-1),'pause:idle');assert.equal(clock.sleeping,true)
 clock.close()
})

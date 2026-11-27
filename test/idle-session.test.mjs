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

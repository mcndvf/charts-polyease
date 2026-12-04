import test from 'node:test'
import assert from 'node:assert/strict'
import {onboardingSteps,shouldShowOnboarding,markFollowSubmitted,ONBOARDING_KEY} from '../public/follow-onboarding.mjs'
test('onboarding steps follow real state and disappear when done or dismissed',()=>{
 assert.deepEqual(onboardingSteps({follows:[],submitted:false}).map(s=>s.done),[false,false,false])
 assert.deepEqual(onboardingSteps({follows:[{open_since:null}],submitted:false}).map(s=>s.done),[true,false,false])
 const all=onboardingSteps({follows:[{open_since:1}],submitted:true})
 assert.equal(shouldShowOnboarding(all,{}),false)
 assert.equal(shouldShowOnboarding(onboardingSteps({follows:[],submitted:false}),{dismissed:true}),false)
 const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
 markFollowSubmitted(storage);assert.equal(JSON.parse(mem.get(ONBOARDING_KEY)).submitted,true)
})

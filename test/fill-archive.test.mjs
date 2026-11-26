import test from 'node:test'
import assert from 'node:assert/strict'
import {createFillArchive,archiveEnabled,setArchiveEnabled} from '../public/fill-archive.mjs'
test('archive is off by default and flag round-trips',()=>{
  const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
  assert.equal(archiveEnabled(st),false);setArchiveEnabled(true,st);assert.equal(archiveEnabled(st),true);setArchiveEnabled(false,st);assert.equal(archiveEnabled(st),false)
})
test('disabled or missing IndexedDB never throws',async()=>{
  assert.deepEqual(await createFillArchive({idb:null,enabled:()=>true}).load('0xabc'),[])
  assert.deepEqual(await createFillArchive({idb:{},enabled:()=>false}).load('0xabc'),[])
  await createFillArchive({idb:{open(){throw Error('x')}},enabled:()=>true}).save('0xabc',[])
})

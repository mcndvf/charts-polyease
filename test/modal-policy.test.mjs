import test from 'node:test'
import assert from 'node:assert/strict'
import {installModalPolicy,dismissModal,topModal,configureDialogActions} from '../public/modal-policy.mjs'
class FakeDialog extends EventTarget{
 constructor(){super();this.open=true;this.closed=0;this.busy=false}
 getBoundingClientRect(){return {left:10,right:110,top:10,bottom:110}}
 hasAttribute(name){return name==='data-modal-busy'&&this.busy}
 contains(){return false}
 close(){this.open=false;this.closed++;this.dispatchEvent(new Event('close'))}
}
const pointer=(type,x,y,target)=>{const e=new Event(type,{cancelable:true});Object.defineProperties(e,{clientX:{value:x},clientY:{value:y},target:{value:target},pointerId:{value:1},button:{value:0}});return e}
const gesture=(d,x,y,u=x,v=y)=>{d.dispatchEvent(pointer('pointerdown',x,y,d));d.dispatchEvent(pointer('pointerup',u,v,d));d.dispatchEvent(pointer('click',u,v,d))}
globalThis.document={activeElement:null,body:{}}
test('outside click only closes after both ends of same non-drag gesture outside',()=>{
 const d=new FakeDialog();installModalPolicy(d)
 gesture(d,0,0,50,50);assert.equal(d.closed,0)
 gesture(d,50,50,0,0);assert.equal(d.closed,0)
 gesture(d,0,0,0,150);assert.equal(d.closed,0)
 gesture(d,0,0);assert.equal(d.closed,1)
})
test('trade confirmation blocks outside but explicit close works; busy blocks all dismiss paths',()=>{
 const d=new FakeDialog();let busy=true;installModalPolicy(d,{outside:false,canCancel:()=>!busy})
 gesture(d,0,0);d.dispatchEvent(new Event('cancel',{cancelable:true}));assert.equal(dismissModal(d),false);assert.equal(d.closed,0)
 busy=false;gesture(d,0,0);assert.equal(d.closed,0);assert.equal(dismissModal(d),true);assert.equal(d.closed,1)
})
test('nested open order and reusable dialog remain independent',()=>{
 const parent=new FakeDialog(),child=new FakeDialog();installModalPolicy(parent);installModalPolicy(child)
 assert.equal(topModal(),child);assert.equal(dismissModal(parent),false);child.dispatchEvent(new Event('cancel',{cancelable:true}))
 assert.equal(child.closed,1);assert.equal(parent.closed,0);assert.equal(topModal(),parent)
 gesture(parent,0,0);assert.equal(parent.closed,1);parent.open=true;installModalPolicy(parent)
 gesture(parent,0,0);assert.equal(parent.closed,2)
})
test('migration busy and idle exceptions cannot dismiss',()=>{
 const d=new FakeDialog();installModalPolicy(d);d.busy=true;assert.equal(dismissModal(d),false);d.busy=false;d.close()
 const idle=new FakeDialog();installModalPolicy(idle,{outside:false,escape:false,canCancel:()=>false})
 gesture(idle,0,0);idle.dispatchEvent(new Event('cancel',{cancelable:true}));assert.equal(dismissModal(idle),false);assert.equal(idle.closed,0);idle.close()
})

test('reused dialog distinguishes read-only close from a real confirm action',()=>{
 const d=new FakeDialog();d.dataset={}
 const confirm={},cancel={}
 installModalPolicy(d)
 assert.equal(configureDialogActions(d,confirm,cancel,{onConfirm:null}),true)
 assert.equal(cancel.hidden,true);assert.equal(confirm.type,'button');assert.equal(confirm.textContent,'Close')
 confirm.onclick();assert.equal(d.closed,1)
 d.open=true;installModalPolicy(d)
 assert.equal(configureDialogActions(d,confirm,cancel,{onConfirm:()=>{}}),false)
 assert.equal(cancel.hidden,false);assert.equal(confirm.type,'submit');assert.equal(confirm.textContent,'Confirm');assert.equal(confirm.onclick,null)
 assert.equal(d.closed,1);dismissModal(d)
})
test('async dismissal runs once while a confirmation is pending',async()=>{
 const d=new FakeDialog();let release,calls=0
 installModalPolicy(d,{onCancel:()=>{calls++;return new Promise(r=>{release=r})}})
 assert.equal(dismissModal(d),true);assert.equal(dismissModal(d),false);assert.equal(calls,1)
 release();await new Promise(r=>setImmediate(r));assert.equal(dismissModal(d),true);assert.equal(calls,2)
 release();d.close()
})

test('queued close event from a reused dialog cannot remove its new dismissal policy',()=>{
 const d=new FakeDialog();installModalPolicy(d);d.open=false;d.open=true;installModalPolicy(d)
 d.dispatchEvent(new Event('close'))
 assert.equal(topModal(),d);assert.equal(dismissModal(d),true);assert.equal(d.closed,1)
})

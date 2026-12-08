import test from 'node:test'
import assert from 'node:assert/strict'
import {freezePortfolioShare,portfolioShareCard,renderPortfolioCard} from '../public/portfolio-share.mjs'
import {createChartShareDialog} from '../public/chart-share-dialog.mjs'

const from=Date.UTC(2026,10,2,12),to=Date.UTC(2026,10,3,12)
const address='0x'+'a'.repeat(40)
const fixture=()=>({period:'24h',scope:'sub',name:'Private account name',address,from,to,capturedAt:to+60000,
 roiMethod:'Modified Dietz',roi:-7.25,pnl:-713.48,equity:9127.19,stale:true,
 series:[{time:from,pnl:0,roi:0},{time:to,pnl:-713.48,roi:-7.25}]})
const palette={bg:'white',panel:'grey',text:'black',muted:'navy',line:'silver',up:'green',down:'red'}
function canvasRecorder(){
 const labels=[],strokes=[]
 const context={fillText:value=>labels.push(value),fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){strokes.push(this.strokeStyle)}}
 const canvas={getContext:()=>context,toDataURL:()=>'data:image/png;base64,AA=='}
 return {labels,strokes,canvas,documentRef:{createElement:()=>canvas}}
}

test('private ROI card freezes scoped inputs, dates and signed return on a fixed canvas',()=>{
 const original=fixture(),snapshot=freezePortfolioShare(original)
 original.series.at(-1).roi=512;original.address='different'
 const card=portfolioShareCard(snapshot)
 const recorder=canvasRecorder()
 const canvas=renderPortfolioCard(card,palette,recorder.documentRef)
 assert.equal(canvas.width,1600);assert.equal(canvas.height,900)
 const all=[card.text,...recorder.labels].join('\n')
 assert.match(all,/-7\.25%/);assert.match(all,/Modified Dietz/);assert.match(all,/Stale/)
 assert.match(all,/2026-11-02 12:00 UTC/);assert.match(all,/2026-11-03 12:00 UTC/)
 assert.ok(!/713|127\.19|USD|0x|Private account name|512/.test(all),all)
 assert.deepEqual(card.series,[[from,0],[to,-7.25]])
 assert.equal(recorder.strokes.at(-1),'red')
})

test('amount, equity and address are independent opt-ins on canvas and in the caption',()=>{
 const snapshot=freezePortfolioShare(fixture())
 for(const amount of [false,true])for(const equity of [false,true])for(const addressOn of [false,true]){
  const card=portfolioShareCard(snapshot,{amount,equity,address:addressOn})
  const recorder=canvasRecorder();renderPortfolioCard(card,palette,recorder.documentRef)
  for(const output of [card.text,recorder.labels.join('\n')]){
   assert.equal(output.includes('-713.48 USD'),amount)
   assert.equal(output.includes('9,127.19 USD'),equity)
   assert.equal(output.includes(address),addressOn)
   assert.ok(!output.includes('Private account name'))
  }
  assert.deepEqual(card.series.at(-1),[to,amount?-713.48:-7.25])
 }
})

test('missing return requires an explicit net amount choice, including when net P&L is exactly zero',()=>{
 const snapshot=freezePortfolioShare({...fixture(),roi:null,pnl:0})
 const privateCard=portfolioShareCard(snapshot,{equity:true,address:true})
 assert.equal(privateCard.shareable,false)
 assert.match(privateCard.text,/ROI Unavailable/);assert.deepEqual(privateCard.series,[])
 const chosen=portfolioShareCard(snapshot,{amount:true})
 assert.equal(chosen.shareable,true);assert.match(chosen.text,/0 USD/)
 assert.ok(!chosen.text.includes('0%'));assert.ok(!chosen.text.includes('Unavailable'));assert.equal(chosen.metrics.length,1)
 assert.equal(portfolioShareCard(freezePortfolioShare({...fixture(),pnl:null,roi:null}),{amount:true}).shareable,false)
 const gain=portfolioShareCard(freezePortfolioShare({...fixture(),roi:4.5,series:[{time:from,roi:0},{time:to,roi:4.5}]}))
 const recorder=canvasRecorder();renderPortfolioCard(gain,palette,recorder.documentRef)
 assert.match(gain.text,/\+4.5%/);assert.equal(recorder.strokes.at(-1),'green')
})

class Element extends EventTarget{
 dataset={};children=[];value='';open=false
 append(...nodes){this.children.push(...nodes)}
 after(el){this.next=el}
 closest(){return this.group}
 querySelector(){return new Element()}
 remove(){this.removed=true}
 removeAttribute(k){delete this[k]}
 hasAttribute(){return false}
 showModal(){this.open=true}
 close(){this.open=false;this.dispatchEvent(new Event('close'))}
}

test('common dialog resets export choices, invalidates opted-out files and gates X and save together',t=>{
 const elements=new Map()
 const el=key=>{
  if(!elements.has(key))elements.set(key,new Element())
  return elements.get(key)
 }
 const group=new Element()
 el('markers').group=group
 const recorder=canvasRecorder()
 const document={documentElement:{lang:'en'},getElementById:id=>el(id.slice('chart-share-'.length)),
  createElement:tag=>tag==='canvas'?recorder.canvas:new Element(),body:{}}
 const oldDocument=globalThis.document,oldStyle=globalThis.getComputedStyle
 globalThis.document=document;globalThis.getComputedStyle=()=>({getPropertyValue:()=>'black'})
 t.after(()=>{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument
  if(oldStyle===undefined)delete globalThis.getComputedStyle;else globalThis.getComputedStyle=oldStyle})
 const show=createChartShareDialog({t:s=>s,mobileWorkspace:()=>true})
 const original=fixture();original.roi=null
 show.portfolio(original)
 const input=(i)=>group.next.children[i].children[0]
 const change=(i,v)=>{input(i).checked=v;input(i).onchange()}
 const assertBlocked=()=>{assert.equal(el('confirm').disabled,true);assert.equal(el('open').href,undefined);assert.equal(el('save').href,undefined)}
 assertBlocked()
 assert.match(el('status').textContent,/ROI.*Unavailable/)
 original.pnl=125;change(0,true)
 assert.equal(el('confirm').disabled,false)
 const url=el('save').href;assert.ok(url.startsWith('blob:'))
 assert.match(new URL(el('open').href).searchParams.get('text'),/-713.48 USD/)
 change(0,false);assertBlocked();assert.ok(!el('text').value.includes('713.48'))
 change(2,true);assertBlocked()
 change(0,true)
 assert.ok(el('save').href!==url)
 el('dialog').close()
 assert.equal(el('text').value,'');assert.ok(group.next.removed)
 show.portfolio(fixture());assert.deepEqual([0,1,2].map(i=>input(i).checked),[false,false,false])
 assert.ok(!el('text').value.includes(address))
 const pending={...fixture(),owner:address,scope:'all',roi:null,ledgerPending:true}
 show.portfolio(pending);assertBlocked()
 assert.match(el('text').value,/ROI Syncing/)
 assert.equal(el('text').readOnly,true)
 change(1,true)
 const initialImage=el('preview').src
 const ready={...pending,roi:4.21,pnl:154.74,equity:5364.42,ledgerPending:false}
 for(const mismatch of [{owner:'other'},{scope:'sub'},{period:'7d'},{address:'0x'+'b'.repeat(40)}]){
  show.updatePortfolio({...ready,...mismatch});assertBlocked()
 }
 show.updatePortfolio(ready)
 assert.equal(el('confirm').disabled,false)
 assert.equal(el('text').readOnly,false)
 assert.notEqual(el('preview').src,initialImage)
 assert.match(el('text').value,/\+4\.21%/)
 assert.match(el('text').value,/5,364\.42 USD/)
 assert.ok(!el('text').value.includes('154.74'))
 assert.ok(!el('text').value.includes(address))
 assert.deepEqual([0,1,2].map(i=>input(i).checked),[false,true,false])
 show.updatePortfolio({...ready,roi:99});assert.match(el('text').value,/4\.21%/)
 el('dialog').close();show.updatePortfolio(ready);assert.equal(el('dialog').open,false)
 show.portfolio(pending);change(0,true)
 el('text').value='My edited amount-only draft'
 show.updatePortfolio(ready);assert.equal(el('text').value,'My edited amount-only draft')
 el('dialog').close()
 show({canvas:recorder.canvas},null,'market.png','Market caption',null)
 assert.ok(group.next.removed);assert.equal(el('text').value,'Market caption')
 assert.equal(el('save').download,'market.png');el('dialog').close()
})

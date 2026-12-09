import test from 'node:test'
import assert from 'node:assert/strict'
import {freezePortfolioShare,portfolioShareCard,renderPortfolioCard} from '../public/portfolio-share.mjs'
import {createChartShareDialog} from '../public/chart-share-dialog.mjs'

const from=Date.UTC(2026,10,2,12),to=Date.UTC(2026,10,3,12)
const address='0x'+'a'.repeat(40)
const fixture=()=>({period:'24h',scope:'sub',name:'Private account name',address,from,to,capturedAt:to+60000,
 roiMethod:'Modified Dietz',roi:-7.25,pnl:-713.48,equity:9127.19,stale:true,
 series:[{time:from,pnl:0,roi:0,equity:9840.67},{time:to,pnl:-713.48,roi:-7.25,equity:9127.19}]})
const palette={bg:'white',panel:'grey',text:'black',muted:'navy',line:'silver',up:'green',down:'red'}
function canvasRecorder(){
 const labels=[],strokes=[],paths=[];let path=[]
 const context={fillText:value=>labels.push(value),fillRect(){},beginPath(){path=[]},moveTo(x,y){path.push(['M',x,y])},lineTo(x,y){path.push(['L',x,y])},stroke(){strokes.push(this.strokeStyle);paths.push(path)}}
 const canvas={getContext:()=>context,toDataURL:()=>'data:image/png;base64,AA=='}
 return {labels,strokes,paths,canvas,documentRef:{createElement:()=>canvas}}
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

test('selected headline, unit, caption and curve endpoint are identical; money requires consent',()=>{
 const snapshot=freezePortfolioShare(fixture())
 for(const measure of ['pnl','equity','roi'])for(const amount of [false,true])for(const equity of [false,true])for(const addressOn of [false,true]){
  const card=portfolioShareCard(snapshot,{measure,amount,equity,address:addressOn})
  const recorder=canvasRecorder();renderPortfolioCard(card,palette,recorder.documentRef)
  const allowed=measure==='roi'||(measure==='pnl'?amount:equity)
  assert.equal(card.shareable,true);assert.equal(card.showValues,allowed)
  assert.equal(card.metrics.length,1)
  assert.deepEqual(card.series,snapshot.series.map(p=>[p.time,p[measure]]))
  for(const output of [card.text,recorder.labels.join('\n')]){
   assert.equal(output.includes('-713.48 USD'),measure==='pnl'&&amount)
   assert.equal(output.includes('9,127.19 USD'),measure==='equity'&&equity)
   assert.equal(output.includes('-7.25%'),measure==='roi')
   assert.equal(output.includes(address),addressOn)
   assert.ok(!output.includes('Private account name'))
  }
  assert.equal(card.method,measure==='roi'?'Modified Dietz':null)
 }
 for(const measure of ['pnl','equity']){
  const card=portfolioShareCard(freezePortfolioShare({...fixture(),measure}),{amount:true,equity:true})
  assert.equal(card.measure,measure);assert.equal(card.series.at(-1)[1],snapshot[measure])
 }
})

test('hidden amounts retain identical curves and remove every monetary tick and endpoint label',()=>{
 const snapshot=freezePortfolioShare(fixture())
 for(const measure of ['pnl','equity']){
  const hidden=portfolioShareCard(snapshot,{measure})
  const shown=portfolioShareCard(snapshot,{measure,amount:true,equity:true})
  const a=canvasRecorder(),b=canvasRecorder()
  renderPortfolioCard(hidden,palette,a.documentRef);renderPortfolioCard(shown,palette,b.documentRef)
  assert.equal(hidden.shareable,true);assert.equal(hidden.showValues,false)
  assert.deepEqual(a.paths,b.paths)
  assert.ok(a.paths.at(-1).some(p=>p[0]==='L'))
  const privateLabels=[hidden.text,...a.labels].join('\n')
  assert.match(privateLabels,/Amount hidden/)
  assert.ok(!/713|9,127|9,840|9840|9127/.test(privateLabels),privateLabels)
  for(const tick of shown.series.map(p=>shown.formatTick(p[1])))assert.ok(!a.labels.includes(tick))
  assert.ok(!a.labels.includes(shown.metrics[0].value))
  const broken=portfolioShareCard(freezePortfolioShare({...fixture(),[measure]:42}),{measure})
  assert.equal(broken.shareable,false);assert.deepEqual(broken.series,[])
 }
})

test('zero is valid, incomplete or mismatched endpoints cannot be shared',()=>{
 const snapshot=freezePortfolioShare({...fixture(),roi:null,pnl:0,series:[{time:from,pnl:0},{time:to,pnl:0}]})
 assert.equal(portfolioShareCard(snapshot,{measure:'roi'}).shareable,false)
 const chosen=portfolioShareCard(snapshot,{measure:'pnl',amount:true})
 assert.equal(chosen.shareable,true);assert.match(chosen.text,/0 USD/)
 for(const measure of ['pnl','equity','roi']){
  const bad=freezePortfolioShare({...fixture(),[measure]:42})
  const card=portfolioShareCard(bad,{measure,amount:true,equity:true})
  assert.equal(card.shareable,false);assert.deepEqual(card.series,[])
  assert.ok(!card.text.includes('42'))
 }
 const gain=portfolioShareCard(freezePortfolioShare({...fixture(),roi:4.5,series:[{time:from,roi:0},{time:to,roi:4.5}]}))
 const recorder=canvasRecorder();renderPortfolioCard(gain,palette,recorder.documentRef)
 assert.match(gain.text,/\+4.5%/);assert.equal(recorder.strokes.at(-1),'green')
})

test('30-day ROI share expands observed coverage while preserving dates and internal gaps',()=>{
 const first=from+(to-from)*0.75,missing=from+(to-from)*0.85,last=from+(to-from)*0.95
 const card=portfolioShareCard(freezePortfolioShare({...fixture(),period:'30d',roi:47.04,series:[
  {time:from,equity:0,pnl:0},
  {time:first,equity:100,roi:-10},
  {time:missing,equity:0,roi:null},
  {time:last,equity:100,roi:50},
  {time:to,equity:110,roi:47.04}
 ]}))
 assert.equal(card.shareable,true)
 assert.deepEqual(card.plotSeries,[[from,null],[first,-10],[missing,null],[last,50],[to,47.04]])
 const recorder=canvasRecorder();renderPortfolioCard(card,palette,recorder.documentRef)
 const trace=recorder.paths.at(-1)
 assert.deepEqual(trace.map(p=>p[0]),['M','M','L'])
 assert.equal(trace[0][1],240)
 assert.equal(card.from,from);assert.equal(card.to,to);assert.equal(card.plotFrom,first)
 assert.equal(trace[1][1],240+1078*(last-first)/(to-first))
 assert.equal(trace.at(-1)[1],1318)
 assert.ok(recorder.labels.includes('-10%'))
 assert.ok(recorder.labels.includes('+50%'))
 assert.ok(recorder.labels.includes('+47.04%'))
 assert.ok(recorder.labels.some(s=>s.startsWith('Curve: ')))
 assert.ok(recorder.labels.some(s=>s.startsWith('Statistics: ')))
 assert.ok(card.text.includes(card.plotCoverage));assert.ok(card.text.includes(card.periodCoverage))
 for(const period of ['24h','7d','all']){
  const other=portfolioShareCard(freezePortfolioShare({...fixture(),period,roi:47.04,series:[{time:from,equity:0},{time:first,roi:-10},{time:to,roi:47.04}]}))
  const r=canvasRecorder();renderPortfolioCard(other,palette,r.documentRef)
  assert.equal(other.plotFrom,from);assert.equal(other.plotCoverage,null);assert.equal(r.paths.at(-1)[0][1],240+1078*0.75)
 }
 assert.ok(!recorder.labels.some(s=>s.includes('USD')))
})

class Element extends EventTarget{
 dataset={};children=[];value='';open=false;style={}
 setAttribute(k,v){this[k]=v}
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
 const original={...fixture(),measure:'pnl',roi:null}
 show.portfolio(original)
 const input=i=>group.next.children[i+1].children[0]
 const radio=i=>group.next.children[0].children[i].children[0]
 const select=i=>{for(let j=0;j<3;j++)radio(j).checked=j===i;radio(i).onchange()}
 const change=(i,v)=>{input(i).checked=v;input(i).onchange()}
 const assertReady=()=>{assert.equal(el('copy').disabled,false);assert.equal(el('link').disabled,false);assert.equal(el('save').hidden,false);assert.equal(el('open').hidden,false);assert.ok(el('save').href.startsWith('blob:'));assert.equal(new URL(el('open').href).hostname,'x.com')}
 const assertBlocked=()=>{assert.equal(el('copy').disabled,true);assert.equal(el('link').disabled,true);assert.equal(el('text').readOnly,true);assert.equal(el('open').href,undefined);assert.equal(el('save').href,undefined)}
 assert.equal(radio(0).checked,true);assertReady();assert.match(el('text').value,/Amount hidden/);assert.ok(el('save').href.startsWith('blob:'))
 original.pnl=125;change(0,true)
 assertReady()
 const url=el('save').href;assert.ok(url.startsWith('blob:'))
 assert.match(new URL(el('open').href).searchParams.get('text'),/-713.48 USD/)
 select(1);assertReady();assert.match(el('text').value,/Amount hidden/);change(1,true)
 assert.match(el('text').value,/9,127.19 USD/);assert.ok(!el('text').value.includes('713.48'))
 select(2);assertBlocked()
 select(0);change(0,false);assertReady();assert.ok(!el('text').value.includes('713.48'));assert.ok(!new URL(el('open').href).searchParams.get('text').includes('713.48'))
 change(2,true);assertReady();change(0,true)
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
 const ready={...pending,roi:4.21,pnl:154.74,equity:5364.42,ledgerPending:false,series:[{time:from,roi:0,pnl:0,equity:5209.68},{time:to,roi:4.21,pnl:154.74,equity:5364.42}]}
 for(const mismatch of [{owner:'other'},{scope:'sub'},{period:'7d'},{address:'0x'+'b'.repeat(40)}]){
  show.updatePortfolio({...ready,...mismatch});assertBlocked()
 }
 show.updatePortfolio(ready)
 assertReady()
 assert.equal(el('text').readOnly,false)
 assert.notEqual(el('preview').src,initialImage)
 assert.match(el('text').value,/\+4\.21%/)
 assert.ok(!el('text').value.includes('5,364.42'))
 assert.ok(!el('text').value.includes('154.74'))
 assert.ok(!el('text').value.includes(address))
 assert.deepEqual([0,1,2].map(i=>input(i).checked),[false,true,false])
 select(1);assert.match(el('text').value,/5,364.42 USD/)
 select(2);show.updatePortfolio({...ready,roi:99});assert.match(el('text').value,/4\.21%/)
 el('dialog').close();show.updatePortfolio(ready);assert.equal(el('dialog').open,false)
 show.portfolio(pending);select(0);change(0,true)
 el('text').value='My edited amount-only draft'
 show.updatePortfolio(ready);assert.equal(el('text').value,'My edited amount-only draft')
 el('dialog').close()
 show({canvas:recorder.canvas},null,'market.png','Market caption',null)
 assert.ok(group.next.removed);assert.equal(el('text').value,'Market caption')
 assert.equal(el('save').download,'market.png');el('dialog').close()
})

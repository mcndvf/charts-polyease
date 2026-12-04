// Run: npm i --no-save linkedom@0.18 && node tools/acceptance/follow-safety-dom.mjs "$PWD"
// DOM acceptance for the follow ticket with simulated feeds. No network, no exchange.
import {parseHTML} from 'linkedom'
import assert from 'node:assert/strict'
const {window,document}=parseHTML('<!doctype html><html><body></body></html>')
const proto=window.HTMLElement.prototype
Object.defineProperty(proto,'open',{get(){return this.hasAttribute('open')},set(v){v?this.setAttribute('open',''):this.removeAttribute('open')},configurable:true})
const S=window.HTMLSelectElement.prototype
Object.defineProperty(S,'value',{get(){const o=[...this.querySelectorAll('option')];return (o.find(x=>x.hasAttribute('selected'))??o[0])?.value??''},set(v){for(const o of this.querySelectorAll('option'))o.toggleAttribute('selected',o.value===String(v))},configurable:true})
Object.defineProperty(S,'options',{get(){return [...this.querySelectorAll('option')]},configurable:true})
const O=window.HTMLOptionElement.prototype
Object.defineProperty(O,'value',{get(){return this.getAttribute('value')??this.textContent},set(v){this.setAttribute('value',v)},configurable:true})
const I=window.HTMLInputElement.prototype
Object.defineProperty(I,'value',{get(){return this.getAttribute('value')??''},set(v){this.setAttribute('value',String(v))},configurable:true})
Object.defineProperty(I,'checked',{get(){return this.hasAttribute('checked')},set(v){this.toggleAttribute('checked',!!v)},configurable:true})
proto.showModal=function(){this.setAttribute('open','')}
proto.close=function(){if(!this.hasAttribute('open'))return;this.removeAttribute('open');this.dispatchEvent(new window.Event('close'))}
Object.assign(globalThis,{window,document,Event:window.Event,HTMLElement:window.HTMLElement,Node:window.Node,addEventListener:()=>{},removeEventListener:()=>{}})
globalThis.location={href:'',pathname:'/',search:''}
const mem=new Map();const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v))}
const root=process.argv[2]
const {openLeaderFollow}=await import(root+'/public/leader-follow-ui.mjs')
const now=Date.now(),A='0x'+'a'.repeat(40),L='0x'+'b'.repeat(40)
const ownFeed={active:true,master:'0xme',status:()=>({accounts:1,discoveryPending:false,catalogError:false,positionErrors:0,positionReady:1}),accounts:()=>[{address:A,name:null,positionAt:Date.now(),ordersAt:Date.now(),positions:[],orders:[],portfolio:{value:21.8,at:Date.now()}}]}
const lpos={account:L,coin:'BTC',size:-40,entryPx:58400.7,positionValue:2080000,unrealizedPnl:256000,leverage:{value:18,type:'cross'},liquidationPx:80000}
const leaderFeed={active:true,status:()=>({accounts:1,discoveryPending:false,catalogError:false,positionErrors:0,positionReady:1}),positions:c=>c==='BTC'?[lpos]:[],accounts:()=>[{address:L,positions:[lpos],portfolio:{value:1100000,at:Date.now()},ordersAt:Date.now()}]}
let leverage=18;const calls={prepare:[],lev:[],watch:[],events:[]}
const opts={draft:{kind:'position',coin:'BTC',wallet:L},leaderFeed,ownFeed,mark:()=>52000,lang:'zh-Hans',storage,notify:()=>{},positionProtection:()=>({status:'ready',tp:[],sl:[]}),
 capacity:async()=>({mark:52000,szDecimals:5,leverage,leverageType:'cross',max:[400,400],sizes:[0.0077,0.0077],buffer:1.012,available:[21.8,21.8]}),readBook:null,
 prepare:async(d,p)=>{calls.prepare.push(p);return false},adjustLeverage:async(...a)=>{calls.lev.push(a);leverage=a[3]},watchWallet:async a=>{calls.watch.push(a);return {telegramLinked:false}},track:e=>calls.events.push(e)}
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const dlg=()=>document.querySelector('.leader-follow-dialog')
const text=()=>dlg().textContent
const choose=v=>{const r=dlg().querySelector('input[name="leader-late-entry"][value="'+v+'"]');r.checked=true;r.onchange()}
const go=()=>[...dlg().querySelectorAll('button.primary')].at(-1)
openLeaderFollow(opts);await wait(50)
// 1. Late entry: explicit choice, watching is the default.
const late=dlg().querySelector('.leader-late-entry')
assert.ok(!late.hidden,'late box visible');assert.match(text(),/你比领头晚了 10\.96%/)
assert.equal(dlg().querySelector('input[value="watch"]').checked,true)
assert.match(go().textContent,/关注该钱包的新开仓/);assert.equal(go().disabled,false)
// 2. Market follow: leverage above the 5x cap blocks with a one-click fix.
choose('market');await wait(3200);opts.capacity&&null;await wait(50)
assert.match(text(),/高于跟单上限 5×/,'leverage cap message')
const fix=dlg().querySelector('.leader-leverage-fix');assert.ok(!fix.hidden);assert.match(fix.textContent,/将杠杆调至 5×/)
assert.equal(go().disabled,true)
assert.match(text(),/仓位占权益 \d+%/)
await fix.onclick();await wait(3200)
assert.deepEqual(calls.lev[0].slice(0,2),[A,'BTC']);assert.equal(calls.lev[0][3],5)
// 3. With 5x the stop is sent with the market order (short: above price) and the loss is shown.
assert.match(text(),/止损（随开仓提交）57,?200 · -10\.00%/)
const more=dlg().querySelector('.leader-follow-more');assert.ok(more&&!more.open,'details collapsed');assert.match(more.textContent,/可交易上限/);assert.ok(!more.textContent.includes('止损（随开仓提交）'))
assert.equal(go().disabled,false,'review enabled');await go().onclick();await wait(20)
const p=calls.prepare.at(-1);assert.equal(p.mode,'market');assert.ok(Math.abs(p.sl-57200)<1e-6,'stop '+p.sl);assert.equal(p.side,'short')
// 4. Resting at the leader entry: GTC at 58400.7, no attached stop.
choose('leader');await wait(1600)
assert.match(text(),/限价单无法附带止损/);assert.match(text(),/可能长期不成交/)
await go().onclick();await wait(20)
const q=calls.prepare.at(-1);assert.equal(q.mode,'limit');assert.equal(q.price,58401);assert.equal(q.sl,null)
// 5. Watch path calls the follow API and records the funnel.
choose('watch');await wait(50);await go().onclick();await wait(20)
assert.deepEqual(calls.watch,[L]);assert.equal(dlg()?.open??false,false)
for(const e of ['follow_open','follow_choice_market','follow_leverage_fix','follow_preview','follow_choice_leader','follow_choice_watch','follow_watch'])assert.ok(calls.events.includes(e),e)
console.log('follow ticket DOM acceptance: 5/5 scenarios passed')
process.exit(0)

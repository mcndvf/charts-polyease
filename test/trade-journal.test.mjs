import test from 'node:test'
import assert from 'node:assert/strict'
import {validJournalEntry,validJournal,normalizeTags,makeEntry,upsertEntry,removeEntry,entryFor,allTags,tagReview,exportJournal,importJournal,JOURNAL_LIMITS} from '../public/trade-journal.mjs'
import {validWorkspace,workspaceJSON} from '../public/workspace.mjs'
import {buildTrades} from '../public/trade-ledger.mjs'
const acct='0x'+'1'.repeat(40),T=Date.UTC(2026,10,20)
const trade={id:acct+':ETH:101',account:acct,coin:'ETH',openedAt:T}
const drawing={id:'d1',name:'horizontalStraightLine',points:[{timestamp:T,value:2000}]}
const baseWorkspace=()=>({layout:1,watch:['BTC'],panes:[{coin:'ETH',period:'1h',indicators:[],drawingsByMarket:{}}],theme:'dark',syncSymbol:false,syncPeriod:false,syncCursor:false,syncRange:false})
test('tags are trimmed, deduplicated and limited; notes are capped',()=>{
 assert.deepEqual(normalizeTags('突破, 追高，突破  ,, 计划内'),['突破','追高','计划内']);assert.equal(normalizeTags(Array.from({length:20},(_,i)=>'t'+i)).length,JOURNAL_LIMITS.tags)
 assert.equal(normalizeTags(['x'.repeat(40)])[0].length,JOURNAL_LIMITS.tag);assert.equal(makeEntry(trade,{note:'a'.repeat(900)}).note.length,JOURNAL_LIMITS.note)
})
test('an entry stores note, tags and the drawings on the chart at that moment',()=>{
 const e=makeEntry(trade,{note:'第一次减仓后离场过早',tags:['过早离场'],drawings:[drawing],period:'15m',now:5})
 assert.ok(validJournalEntry(e));assert.deepEqual(e.drawings,[drawing]);assert.notEqual(e.drawings[0],drawing)
 assert.equal(validJournalEntry({...e,period:'7m'}),false);assert.equal(validJournalEntry({...e,id:'bad'}),false);assert.equal(validJournalEntry({...e,extra:1}),false)
 assert.equal(validJournalEntry({...e,account:'0x'+'2'.repeat(40)}),false)
})
test('saving replaces by id, empty entries delete, and the list cannot outgrow its budget',()=>{
 let list=[];list=upsertEntry(list,makeEntry(trade,{note:'a',now:1}));list=upsertEntry(list,makeEntry(trade,{note:'b',now:2}));assert.equal(list.length,1);assert.equal(list[0].note,'b')
 assert.equal(upsertEntry(list,makeEntry(trade,{now:3})).length,0);assert.deepEqual(removeEntry(list,trade.id),[])
 let big=[];assert.throws(()=>{for(let i=0;i<400;i++)big=upsertEntry(big,makeEntry({...trade,id:acct+':ETH:'+i,openedAt:i},{note:'x'.repeat(500),tags:['a']}))},/journal_full/)
 assert.ok(big.length<=JOURNAL_LIMITS.entries);assert.ok(validJournal(big))
})
test('tag review reuses ledger totals for tagged trades and counts trades outside loaded history',()=>{
 let n=0;const f=(side,price,size,time,start,pnl=0)=>({key:acct+':'+(++n+100),account:acct,name:null,coin:'ETH',time,price,size,side,dir:'',pnl,fee:1,startPosition:start})
 const {trades}=buildTrades([f('B',1,1,T,0),f('A',2,1,T+1000,1,10),f('B',1,1,T+5000,0),f('A',.5,1,T+6000,1,-4)],{now:T+1e6})
 const a=trades.find(t=>t.net>0),b=trades.find(t=>t.net<0)
 let list=upsertEntry([],makeEntry(a,{tags:['突破']}));list=upsertEntry(list,makeEntry(b,{tags:['突破','追高']}));list=upsertEntry(list,makeEntry({...a,id:acct+':ETH:999',openedAt:1},{tags:['突破']}))
 const r=tagReview(list,trades,'突破');assert.equal(r.trades.length,2);assert.equal(r.missing,1);assert.equal(r.summary.wins,1);assert.equal(r.summary.losses,1);assert.equal(r.summary.net,a.net+b.net)
 assert.deepEqual(allTags(list).map(x=>x.tag),['突破','追高']);assert.equal(entryFor(list,a).id,a.id)
})
test('export and import round-trip, newer entry wins, bad files are rejected whole',()=>{
 const a=makeEntry(trade,{note:'old',now:1}),b=makeEntry(trade,{note:'new',now:2}),c=makeEntry({...trade,id:acct+':BTC:5',coin:'BTC'},{note:'c',now:3})
 const merged=importJournal(exportJournal([b,c]),[a]);assert.equal(merged.length,2);assert.equal(merged.find(e=>e.id===trade.id).note,'new')
 assert.throws(()=>importJournal('nope',[]),/invalid_journal_file/);assert.throws(()=>importJournal(JSON.stringify({schema:'charts.trade_journal.v1',entries:[{id:'x'}]}),[]),/invalid_journal_file/)
})
test('the saved workspace accepts a valid journal (so account sync carries it) and rejects a corrupt one',()=>{
 const e=makeEntry(trade,{note:'ok',tags:['a'],drawings:[drawing]}),w={...baseWorkspace(),tradeJournal:[e]}
 assert.ok(validWorkspace(w));assert.ok(workspaceJSON(w).includes('tradeJournal'));assert.equal(validWorkspace({...baseWorkspace(),tradeJournal:[{...e,note:5}]}),false)
 assert.equal(validWorkspace({...baseWorkspace(),tradeJournal:[{...e,drawings:[{id:'x'}]}]}),false);assert.ok(validWorkspace(baseWorkspace()))
})

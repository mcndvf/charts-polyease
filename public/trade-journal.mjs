import {intervals} from './market.mjs'
import {summarizeTrades} from './trade-ledger.mjs'
// "Why I made this trade": a short note, tags and the drawings on the chart at that moment.
// Stored in the saved workspace, so it follows the user through the existing account sync.
export const JOURNAL_LIMITS=Object.freeze({entries:300,note:600,tags:8,tag:24,drawings:32,bytes:64*1024})
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)
const idPattern=/^0x[0-9a-f]{40}:.{1,80}:[0-9]{1,20}$/
const keys=['id','account','coin','openedAt','tags','note','savedAt','period','drawings']
export function validJournalEntry(e,validDrawings=()=>true){
 return record(e)&&Object.keys(e).every(k=>keys.includes(k))&&typeof e.id==='string'&&idPattern.test(e.id)&&/^0x[0-9a-f]{40}$/.test(e.account??'')&&e.id.startsWith(e.account+':')&&
  typeof e.coin==='string'&&e.coin.length>0&&e.coin.length<=64&&Number.isSafeInteger(e.openedAt)&&e.openedAt>=0&&Number.isSafeInteger(e.savedAt)&&e.savedAt>=0&&
  typeof e.note==='string'&&e.note.length<=JOURNAL_LIMITS.note&&Array.isArray(e.tags)&&e.tags.length<=JOURNAL_LIMITS.tags&&new Set(e.tags).size===e.tags.length&&
  e.tags.every(x=>typeof x==='string'&&x.length>0&&x.length<=JOURNAL_LIMITS.tag&&x.trim()===x)&&(e.period===undefined||Object.hasOwn(intervals,e.period))&&
  (e.drawings===undefined||Array.isArray(e.drawings)&&e.drawings.length<=JOURNAL_LIMITS.drawings&&validDrawings(e.drawings))
}
export function validJournal(list,validDrawings){
 return Array.isArray(list)&&list.length<=JOURNAL_LIMITS.entries&&new Set(list.map(e=>e?.id)).size===list.length&&list.every(e=>validJournalEntry(e,validDrawings))&&
  new TextEncoder().encode(JSON.stringify(list)).length<=JOURNAL_LIMITS.bytes
}
export function normalizeTags(input){
 const raw=Array.isArray(input)?input:String(input??'').split(/[,，、\n]+/)
 const out=[];for(const x of raw){const tag=String(x).trim().slice(0,JOURNAL_LIMITS.tag);if(tag&&!out.includes(tag))out.push(tag)}
 return out.slice(0,JOURNAL_LIMITS.tags)
}
export function makeEntry(trade,{note='',tags=[],drawings,period,now=Date.now()}={}){
 const e={id:trade.id,account:trade.account,coin:trade.coin,openedAt:trade.openedAt,tags:normalizeTags(tags),note:String(note).slice(0,JOURNAL_LIMITS.note),savedAt:now}
 if(period&&Object.hasOwn(intervals,period))e.period=period
 if(Array.isArray(drawings)&&drawings.length)e.drawings=structuredClone(drawings.slice(0,JOURNAL_LIMITS.drawings))
 return e
}
// Returns a new list or throws journal_full / invalid_journal_entry; never mutates the saved list.
export function upsertEntry(list,entry,validDrawings){
 if(!validJournalEntry(entry,validDrawings))throw Error('invalid_journal_entry')
 const next=[entry,...list.filter(e=>e.id!==entry.id)]
 if(!entry.note&&!entry.tags.length&&!entry.drawings?.length)return list.filter(e=>e.id!==entry.id)
 if(!validJournal(next,validDrawings))throw Error('journal_full')
 return next
}
export const removeEntry=(list,id)=>list.filter(e=>e.id!==id)
export const entryFor=(list,trade)=>list.find(e=>e.id===trade.id)??list.find(e=>e.account===trade.account&&e.coin===trade.coin&&e.openedAt===trade.openedAt)
export const allTags=list=>{const n=new Map();for(const e of list)for(const t of e.tags)n.set(t,(n.get(t)??0)+1);return [...n].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([tag,count])=>({tag,count}))}
// Trades that carry a tag, with the same totals as the main ledger. Trades missing from loaded history are counted, not guessed.
export function tagReview(list,trades,tag){
 const ids=new Set(list.filter(e=>e.tags.includes(tag)).map(e=>e.id)),found=trades.filter(t=>ids.has(t.id)||list.some(e=>e.tags.includes(tag)&&e.account===t.account&&e.coin===t.coin&&e.openedAt===t.openedAt))
 return {tag,trades:found,missing:Math.max(0,ids.size-found.length),summary:summarizeTrades(found)}
}
export const exportJournal=list=>JSON.stringify({schema:'charts.trade_journal.v1',entries:list},null,1)
export function importJournal(text,current,validDrawings){
 let data;try{data=JSON.parse(text)}catch{throw Error('invalid_journal_file')}
 if(data?.schema!=='charts.trade_journal.v1'||!Array.isArray(data.entries))throw Error('invalid_journal_file')
 const merged=new Map(current.map(e=>[e.id,e]))
 for(const e of data.entries){if(!validJournalEntry(e,validDrawings))throw Error('invalid_journal_file');const old=merged.get(e.id);if(!old||old.savedAt<=e.savedAt)merged.set(e.id,e)}
 const next=[...merged.values()].sort((a,b)=>b.savedAt-a.savedAt)
 if(!validJournal(next,validDrawings))throw Error('journal_full')
 return next
}

// Immutable observed closed input history. Current bounded feed windows may
// roll forward without changing a transform's seed. A late backfill or
// correction starts an explicitly retained revision instead of silently
// rewriting an earlier confirmed result.
import {sameCandle} from './market.mjs'
export const PROJECTION_LIMIT=5000
export function mergeProjectionHistory(previous,incoming,{limit=PROJECTION_LIMIT,rollover=false}={}){
 if(!Array.isArray(incoming)||!Number.isInteger(limit)||limit<1||incoming.some((r,i)=>!Number.isSafeInteger(r.timestamp)||i&&r.timestamp<=incoming[i-1].timestamp))throw Error('Invalid projection input')
 if(!previous?.rows?.length){
  return {rows:incoming.slice(-limit),revision:0,change:'initial',overflow:Math.max(0,incoming.length-limit),seenThrough:incoming.at(-1)?.timestamp,previous:null}
 }
 incoming=incoming.filter(r=>previous.retiredBefore===undefined||r.timestamp>=previous.retiredBefore)
 const map=new Map(previous.rows.map(r=>[r.timestamp,r])),last=previous.rows.at(-1).timestamp
 let correction=false,backfill=false
 for(const row of incoming){
  const old=map.get(row.timestamp)
  if(old&&!sameCandle(old,row))correction=true
  else if(!old&&row.timestamp<=last)backfill=true
  map.set(row.timestamp,row)
 }
 if(correction||backfill){
  const rows=[...map.values()].sort((a,b)=>a.timestamp-b.timestamp)
  return {rows:rows.slice(-limit),revision:previous.revision+1,change:correction?'corrected input':'historical backfill',overflow:Math.max(0,rows.length-limit),seenThrough:rows.at(-1)?.timestamp,retiredBefore:previous.retiredBefore,previous}
 }
 const added=incoming.filter(r=>r.timestamp>(previous.seenThrough??last)),capacity=Math.max(0,limit-previous.rows.length)
 if(!added.length)return {...previous,previous:null,change:'unchanged'}
 if(rollover&&added.length>capacity){const rows=[...previous.rows.slice(-Math.max(1,Math.floor(limit/2))),...added].slice(-limit);return {rows,revision:previous.revision+1,change:'capacity rollover',overflow:0,seenThrough:added.at(-1).timestamp,retiredBefore:rows[0].timestamp,previous}}
 return {rows:[...previous.rows,...added.slice(0,capacity)],revision:previous.revision,change:'append',overflow:(previous.overflow??0)+Math.max(0,added.length-capacity),seenThrough:added.at(-1).timestamp,retiredBefore:previous.retiredBefore,previous:null}
}

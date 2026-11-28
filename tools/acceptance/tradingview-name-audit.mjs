import {TV_INVENTORY} from './tradingview-name-inventory.mjs'
import {nameMapping,migrationPeriod} from '../../public/migrate/name-map.mjs'
import {indicatorDefinitions} from '../../public/indicators.mjs'
import {DRAWING_TOOLS} from '../../public/workspace.mjs'
import {CHART_TYPES} from '../../public/chart-types.mjs'
import {writeFileSync} from 'node:fs'
export function inventoryMapping(category,item){
 let name=item.name,type='indicator'
 if(category==='financials')return {status:'data_source_required',target:'',detail:'Financial identifier '+item.id+'; no verified Pine financial-series migration'}
 if(category==='strategies')return {status:'source_required',target:'Pine strategy',detail:'Import authorized source and execute; never replace strategy with similarly named indicator'}
 if(category==='resolutions'){
  try{const p=migrationPeriod(name);return {status:'exact',target:p.customMinutes?p.customMinutes+'m (1m aggregation)':p.period,detail:'Chart resolution; monitoring may have stricter limits'}}
  catch{return {status:'confirm',target:'supported resolution',detail:'No equal native resolution; user must choose a different one'}}
 }
 if(category==='charts')type='chart'
 if(category==='alertOperators')type='operator'
 if(category.startsWith('drawing'))type='drawing'
 if(category==='candlestickArticles')name=name.split(':')[0]
 if(category==='drawingArticles')name=name.replace(/ drawing tools?$/i,'')
 const m=nameMapping(type,name)
 if(m.target){
  const registry=type==='indicator'?indicatorDefinitions:type==='drawing'?DRAWING_TOOLS:type==='chart'?CHART_TYPES:null
  if(registry&&!Object.hasOwn(registry,m.target))throw Error('Unknown target '+m.target)
  return {...m,detail:m.status==='confirm'?'Explicit user confirmation; formula, data, geometry or settings may differ':'Name/format equivalence; existing validator still required'}
 }
 if(category==='patterns'||category==='candlestickArticles')return {status:'source_required',target:'',detail:'No verified direct detector; do not substitute a manual drawing or opposite-direction signal'}
 if(category==='profiles'||category==='tpo'||/volume profile|time price opportunity/i.test(name)){
  const target=/fixed range/i.test(name)?'PE_VolumeProfile':/anchored/i.test(name)?'PE_AnchoredProfile':/session volume profile/i.test(name)?'svp':/time price opportunity/i.test(name)?'tpo':''
  return {status:target?'different_item_type':'unsupported',target,detail:'Indicator and drawing/chart type are different objects; no automatic cross-type replacement'}
 }
 return {status:'unsupported',target:'',detail:'No verified migration-equivalent destination; preserve in report, not a silent replacement'}
}
export function auditRows(){return Object.entries(TV_INVENTORY).flatMap(([category,items])=>items.map(item=>({category,...item,...inventoryMapping(category,item)})))}
if(process.argv.includes('--write')){
 const rows=auditRows(),summary={}
 for(const r of rows){const s=summary[r.category]??={total:0};s.total++;s[r.status]=(s[r.status]??0)+1}
 const esc=v=>String(v??'').replaceAll('|','\\|').replaceAll('\n',' ')
 const table=rows.map(r=>'| '+[r.category,r.name,r.id??'',r.status,r.target,r.detail,r.source].map(esc).join(' | ')+' |').join('\n')
 writeFileSync(new URL('../../docs/tradingview-name-mapping-20261128.md',import.meta.url),'# TradingView public-name migration inventory — 2026-11-28\n\nOfficial public documentation snapshot, not a private account export or proof of formula parity. Includes overlapping help articles/library entries, so counts are source rows, not unique products. Exact = name/format alias; confirm = requires explicit user acceptance; source_required = authorized Pine source and real verification; data_source_required = unavailable financial-series migration; different_item_type = related functionality, no silent conversion; unsupported = no verified target.\n\n'+Object.entries(summary).map(([k,v])=>'- '+k+': '+JSON.stringify(v)).join('\n')+'\n\n| Category | Official name | Financial ID | Status | CHATS target | Notes | Source |\n|---|---|---|---|---|---|---|\n'+table+'\n')
 console.log(JSON.stringify({total:rows.length,summary},null,2))
}

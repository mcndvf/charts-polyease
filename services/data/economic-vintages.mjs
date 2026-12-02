import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseCSV} from '../../public/macro/data.mjs';

const IDS=Object.freeze({'BLS:CUUR0000SA0':'CPIAUCNS','BLS:CUSR0000SA0':'CPIAUCSL','BLS:LNS14000000':'UNRATE','BLS:CES0000000001':'PAYEMS'});
const DAY=86400000, HOUR=3600000;
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export const VINTAGE_CLOCK='next_utc_day_08:00';
export const vintageAvailability=d=>Date.parse(d+'T00:00:00Z')+DAY+8*HOUR;
const file=name=>new URL('./alfred-vintages/'+name,import.meta.url);
const cache=new Map();
let manifest;
export function parseEconomicVintages(raw,series){
 if(!Object.values(IDS).includes(series))throw Error('unregistered economic vintage');
 const entries=parseCSV(raw),byPeriod=new Map();
 for(const r of entries){
  const {period_start_date:p,realtime_start_date:start,realtime_end_date:end}=r;
  if(!date(p)||!p.endsWith('-01')||!date(start)||p>=start||end!==''&&(!date(end)||end<start)||!Object.hasOwn(r,series))throw Error('invalid economic vintage identity');
  const value=r[series]===''||r[series]==='.'?null:Number(r[series]);
  if(value!==null&&(!Number.isFinite(value)||value<0||series==='UNRATE'&&value>100))throw Error('invalid vintage value');
  const list=byPeriod.get(p)??[];
  list.push({period:p.slice(0,7),start,end:end||null,value});byPeriod.set(p,list);
 }
 if(!entries.length||entries.length>20000)throw Error('invalid vintage row count');
 for(const list of byPeriod.values()){
  list.sort((a,b)=>a.start.localeCompare(b.start));
  for(let i=1;i<list.length;i++)if(!list[i-1].end||list[i-1].end>=list[i].start)throw Error('overlapping economic vintages');
 }
 return [...byPeriod.values()].flat();
}
export function readEconomicVintage(id){
 const series=IDS[id];if(!series)return null;
 if(cache.has(id))return cache.get(id);
 manifest??=JSON.parse(readFileSync(file('manifest.json'),'utf8'));
 const meta=manifest[series],raw=readFileSync(file(series+'.csv'),'utf8');
 if(!meta||createHash('sha256').update(raw).digest('hex')!==meta.sha256)throw Error('economic vintage archive checksum mismatch');
 const rows=parseEconomicVintages(raw,series);
 const data={series,meta,rows};cache.set(id,data);return data;
}
export function economicVintagePoints(archive,{before=Infinity,asOf=Infinity,transform}={}){
 if(!archive)return [];
 const {rows,series}=archive;
 if(transform!==undefined&&(transform!=='monthly_change_persons'||series!=='PAYEMS'))throw Error('unsupported vintage transform');
 const dates=[...new Set(rows.map(r=>r.start))].sort(),points=[];
 for(const day of dates){
  const availableAt=vintageAvailability(day);
  if(availableAt>=before||availableAt>asOf)continue;
  const active=rows.filter(r=>r.start<=day&&(!r.end||r.end>=day)).sort((a,b)=>a.period.localeCompare(b.period));
  const last=active.at(-1);if(!last)continue;
  let value=last.value;
  if(transform){
   const prev=active.at(-2),d=new Date(last.period+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()-1);
   value=prev?.period===d.toISOString().slice(0,7)&&prev.value!==null&&last.value!==null?Math.round((last.value-prev.value)*1000):null;
  }
  const old=points.at(-1),status=value===null?'missing':null;
  if(!old||old.period!==last.period||old.value!==value||old.status!==status)points.push({availableAt,period:last.period,value,status,origin:'ALFRED',vintageDate:day});
 }
 return points;
}

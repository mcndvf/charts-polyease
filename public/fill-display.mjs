// Keep the raw exchange fills for chart markers and position reconstruction.
// Only combine same-order, same-time, same-direction fills for display/export.
const decimal=x=>Number(x.toPrecision(15))
export function displayFills(fills){
 const groups=new Map()
 for(const f of fills){
  const k=f.oid!=null&&f.dir?JSON.stringify([f.account,f.coin,f.oid,f.time,f.side,f.dir,f.feeToken]):f.key
  const g=groups.get(k)
  if(!g){groups.set(k,{...f,notional:decimal(f.price*f.size),fillCount:1});continue}
  g.size=decimal(g.size+f.size);g.notional=decimal(g.notional+f.price*f.size);g.price=g.notional/g.size
  g.pnl=g.pnl==null||f.pnl==null?null:decimal(g.pnl+f.pnl)
  g.fee=g.fee==null||f.fee==null?null:decimal(g.fee+f.fee);g.fillCount++
 }
 return [...groups.values()].sort((a,b)=>b.time-a.time||String(b.key).localeCompare(String(a.key)))
}
export const fillNet=f=>Number.isFinite(f.pnl)&&Number.isFinite(f.fee)&&f.feeToken==='USDC'?decimal(f.pnl-f.fee):null
export const fillMarket=coin=>coin==='xyz:SKHX'?'SKHYNIX · xyz':coin.includes(':')?coin.split(':').slice(1).join(':')+' · '+coin.split(':')[0]:coin
export const fillDirection=f=>({'Open Long':'开多','Close Long':'平多','Open Short':'开空','Close Short':'平空','Long > Short':'多转空','Short > Long':'空转多','Buy':'买','Sell':'卖'})[f.dir]??(f.dir|| (f.side==='B'?'买':'卖'))
// Quote text and neutralize spreadsheet formula prefixes in untrusted labels.
const csvCell=x=>{const raw=String(x??''),safe=typeof x==='string'&&/^[=+\-@\t\r\n]/.test(raw)?"'"+raw:raw;return '"'+safe.replace(/"/g,'""')+'"'}
export function fillsCsv(fills){
 const rows=[['Time (UTC)','Market','Market ID','Account','Direction','Price','Size','Trade value','Fee','Fee token','Gross PNL','Closed PNL (USDC)','Raw fills'],...fills.map(f=>[new Date(f.time).toISOString(),fillMarket(f.coin),f.coin,f.account,f.dir||f.side,f.price,f.size,f.notional,f.fee,f.feeToken,f.pnl,fillNet(f),f.fillCount])]
 return rows.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n'
}

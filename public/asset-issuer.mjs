// Exact underlying issuer snapshot; source is the company's dated unaudited
// consolidated earnings release, never an inferred value from perpetual quotes.
export const NBIS_Q3_SOURCE='https://assets.nebius.com/assets/e2ac679c-fc62-4799-ba0e-6611e59c6863/Nebius-2026-Q3.pdf'
export function issuerSnapshot(coin,cik,now=Date.now()){
 if(!['xyz:NBIS','io:NBIS'].includes(coin)||cik!=='0001513845'||now<Date.parse('2026-11-12T13:00:00Z'))return null
 const end='2026-09-30',start='2026-07-01',filed='2026-11-12'
 const quarter=(value,unit='USD',yoy=null)=>({value,unit,start,end,filed,yoy})
 const point=(value,unit='USD')=>({value,unit,end,filed})
 return {source:NBIS_Q3_SOURCE,filed,end,quarterly:{
  revenue:quarter(980800000,'USD',571),
  income:quarter(-37500000),
  eps:quarter(-0.13,'USD/shares'),
  cash:point(7425600000),
  debt:point(14190800000),
  cashFlow:quarter(-273000000),
  capex:quarter(7300400000),
  freeCashFlow:quarter(-7573400000),
  operatingMargin:quarter(50.4/980.8*100,'%'),
  shares:point(292902405,'shares')
 }}
}

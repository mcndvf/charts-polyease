// Parses the TradingView-style interval typed on the chart.
export function parseIntervalInput(text){
 const m=String(text).trim().toLowerCase().match(/^(\d{1,4})\s*(m|min|h|d|w)?$/);if(!m)return null
 const n=Number(m[1]),unit=m[2]??'m',minutes=unit==='h'?n*60:unit==='d'?n*1440:unit==='w'?n*10080:n
 const named={1:'1m',5:'5m',15:'15m',60:'1h',240:'4h',1440:'1d',10080:'1w'}[minutes]
 return named?{period:named}:minutes>=2&&minutes<=1440?{custom:minutes}:null
}

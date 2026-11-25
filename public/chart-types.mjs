// ChartSpec v2: time-based price presentation, not a different execution feed.
export const CHART_TYPES=Object.freeze({
 candles:'普通K线',hollow:'空心K线',bars:'OHLC 美国线',line:'折线',markers:'折线（末价标记）',area:'面积图',heikin:'Heikin Ashi 平均K线'
});
export const DEFAULT_CHART=Object.freeze({type:'candles',scale:'normal',side:'right',reverse:false});
export function validChartSpec(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).every(k=>['type','scale','side','reverse','up','down','line'].includes(k))&&Object.hasOwn(CHART_TYPES,s.type)&&['normal','percentage','log'].includes(s.scale)&&['left','right'].includes(s.side)&&typeof s.reverse==='boolean'&&['up','down','line'].every(k=>s[k]===undefined||/^#[0-9a-f]{6}$/i.test(s[k]));
}
export function chartSpec(s){return validChartSpec(s)?{...s}:{...DEFAULT_CHART}}
export function rendererStyles(s){
 if(!validChartSpec(s))throw Error('Invalid chart settings');
 const type={candles:'candle_solid',hollow:'candle_up_stroke',bars:'ohlc',line:'area',markers:'area',area:'area',heikin:'candle_solid'}[s.type];
 const bar={};
 for(const [dir,col] of [['up',s.up],['down',s.down]])if(col){bar[dir+'Color']=col;bar[dir+'BorderColor']=col;bar[dir+'WickColor']=col}
 return {candle:{type,bar,area:{value:'close',smooth:false,lineColor:s.line??'#548bf5',backgroundColor:s.type==='area'?[{offset:0,color:'#548bf544'},{offset:1,color:'#548bf500'}]:'transparent',point:{show:s.type==='markers'}}},yAxis:{type:s.scale,position:s.side,reverse:s.reverse}};
}
export function heikinRows(rows,interval){
 let prev,sourceTime;
 return rows.map(r=>{
  if(sourceTime!==undefined&&r.timestamp-sourceTime!==interval)prev=undefined;
  const close=(r.open+r.high+r.low+r.close)/4,open=prev?(prev.open+prev.close)/2:(r.open+r.close)/2;
  const next={...r,open,close,high:Math.max(r.high,open,close),low:Math.min(r.low,open,close)};
  sourceTime=r.timestamp;prev=next;return next;
 });
}
export const displayRows=(rows,s,interval)=>s.type==='heikin'?heikinRows(rows,interval):[...rows];

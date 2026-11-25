import {TIME_PRESENTATIONS} from './time-renderer.mjs'
import {isObserved,validEventSettings} from './observed-view.mjs'
// ChartSpec v2: time-based price presentation, not a different execution feed.
export const CHART_TYPES=Object.freeze({
 candles:'普通K线',hollow:'空心K线',bars:'OHLC 美国线',line:'折线',markers:'逐点标记折线',step:'阶梯线',hlcarea:'HLC 面积图',baseline:'基线（视口中点）',highlow:'高低价图',volumecandles:'成交量变宽蜡烛',columns:'价格柱形图',area:'面积图',heikin:'Heikin Ashi 平均K线',
 tick:'Tick 成交笔数（观察段）',renko:'Renko（逐笔固定箱）',range:'Range（逐笔固定范围）',
 kagi:'Kagi（逐笔固定反转）',pnf:'P&F（逐笔固定箱）',linebreak:'Line Break（逐笔）',
 footprint:'Footprint（逐笔观察）',tpo:'TPO（UTC观察会话）',svp:'SVP（UTC观察会话）'
});
export const DEFAULT_CHART=Object.freeze({type:'candles',scale:'normal',side:'right',reverse:false});
export function validChartSpec(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).every(k=>['type','scale','side','reverse','up','down','line','event'].includes(k))&&Object.hasOwn(CHART_TYPES,s.type)&&['normal','percentage','log'].includes(s.scale)&&['left','right'].includes(s.side)&&typeof s.reverse==='boolean'&&(!Object.hasOwn(s,'event')||validEventSettings(s.event))&&['up','down','line'].every(k=>s[k]===undefined||/^#[0-9a-f]{6}$/i.test(s[k]));
}
export function chartSpec(s){return validChartSpec(s)?{...s}:{...DEFAULT_CHART}}
export function rendererStyles(s){
 if(!validChartSpec(s)||isObserved(s))throw Error('Invalid native chart settings');
 const custom=TIME_PRESENTATIONS.has(s.type);
 const type=custom?'candle_solid':{candles:'candle_solid',hollow:'candle_up_stroke',bars:'ohlc',line:'area',markers:'area',area:'area',heikin:'candle_solid'}[s.type];
 const bar={};
 for(const [dir,col] of [['up',s.up],['down',s.down]])if(col){bar[dir+'Color']=col;bar[dir+'BorderColor']=col;bar[dir+'WickColor']=col}
 if(custom)for(const dir of ['up','down','noChange'])for(const part of ['Color','BorderColor','WickColor'])bar[dir+part]='transparent';
 return {candle:{type,bar,area:{value:'close',smooth:false,lineColor:s.line??'#548bf5',backgroundColor:s.type==='area'?[{offset:0,color:'#548bf544'},{offset:1,color:'#548bf500'}]:'transparent',point:{show:false}}},yAxis:{type:s.scale,position:s.side,reverse:s.reverse}};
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

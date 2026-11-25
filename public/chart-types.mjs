import {t as uiText,tr as uiFormat} from "./i18n/runtime.mjs"
import {DIRECTION_PALETTES} from './chart-palette.mjs'
import {TIME_PRESENTATIONS} from './time-renderer.mjs'
import {isObserved,validEventSettings} from './observed-view.mjs'
// ChartSpec v2: time-based price presentation, not a different execution feed.
export const CHART_TYPES=Object.freeze({
 candles:uiText('普通K线'),hollow:uiText('空心K线'),bars:uiText('OHLC 美国线'),line:uiText('折线'),markers:uiText('逐点标记折线'),step:uiText('阶梯线'),hlcarea:uiText('HLC 面积图'),baseline:uiText('基线（可配置）'),highlow:uiText('高低价图'),volumecandles:uiText('成交量变宽蜡烛'),columns:uiText('价格柱形图'),area:uiText('面积图'),heikin:uiText('Heikin Ashi 平均K线'),
 tick:uiText('Tick 成交笔数（观察段）'),renko:uiText('Renko（逐笔固定箱）'),range:uiText('Range（逐笔固定范围）'),
 kagi:uiText('Kagi（逐笔固定反转）'),pnf:uiText('P&F（逐笔固定箱）'),linebreak:uiText('Line Break（逐笔）'),
 footprint:uiText('Footprint（逐笔观察）'),tpo:uiText('TPO（UTC观察会话）'),svp:uiText('SVP（UTC观察会话）')
});
export const DEFAULT_CHART=Object.freeze({type:'candles',scale:'normal',side:'right',reverse:false});
export function validChartSpec(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).every(k=>['type','scale','side','reverse','up','down','line','event','haIndicators','baselinePrice','baselinePosition','indexBase','direction'].includes(k))&&(!Object.hasOwn(s,'direction')||DIRECTION_PALETTES.includes(s.direction))&&Object.hasOwn(CHART_TYPES,s.type)&&['normal','percentage','log','indexed100'].includes(s.scale)&&['left','right'].includes(s.side)&&typeof s.reverse==='boolean'&&(!Object.hasOwn(s,'event')||validEventSettings(s.event))&&(!Object.hasOwn(s,'haIndicators')||['off','displayed','raw'].includes(s.haIndicators))&&(!Object.hasOwn(s,'baselinePrice')||s.baselinePrice===null||Number.isFinite(s.baselinePrice)&&s.baselinePrice>0)&&(!Object.hasOwn(s,'baselinePosition')||Number.isFinite(s.baselinePosition)&&s.baselinePosition>=0&&s.baselinePosition<=100)&&(!Object.hasOwn(s,'indexBase')||s.indexBase===null||Number.isFinite(s.indexBase)&&s.indexBase>0)&&(s.scale!=='indexed100'||Number.isFinite(s.indexBase)&&s.indexBase>0)&&['up','down','line'].every(k=>s[k]===undefined||/^#[0-9a-f]{6}$/i.test(s[k]));
}
export function chartSpec(s){return validChartSpec(s)?{...s}:{...DEFAULT_CHART}}
export function rendererStyles(s){
 if(!validChartSpec(s)||isObserved(s))throw Error('Invalid native chart settings');
 const custom=TIME_PRESENTATIONS.has(s.type);
 const type=custom?'candle_solid':{candles:'candle_solid',hollow:'candle_up_stroke',bars:'ohlc',line:'area',markers:'area',area:'area',heikin:'candle_solid'}[s.type];
 const bar={};
 for(const [dir,col] of [['up',s.up],['down',s.down]])if(col){bar[dir+'Color']=col;bar[dir+'BorderColor']=col;bar[dir+'WickColor']=col}
 if(custom)for(const dir of ['up','down','noChange'])for(const part of ['Color','BorderColor','WickColor'])bar[dir+part]='transparent';
 return {candle:{type,bar,area:{value:'close',smooth:false,lineColor:s.line??'#548bf5',backgroundColor:s.type==='area'?[{offset:0,color:(s.line??'#548bf5')+'33'},{offset:1,color:(s.line??'#548bf5')+'00'}]:'transparent',point:{show:false}}},yAxis:{type:s.scale==='indexed100'?'normal':s.scale,position:s.side,reverse:s.reverse}};
}
export function heikinRow(r,prev,interval,withRaw=false){
 if(prev&&r.timestamp-prev.timestamp!==interval)prev=undefined
 const close=(r.open+r.high+r.low+r.close)/4,open=prev?(prev.open+prev.close)/2:(r.open+r.close)/2
 return {...r,open,close,high:Math.max(r.high,open,close),low:Math.min(r.low,open,close),...(withRaw?{rawCandle:r}:{})}
}
export function heikinRows(rows,interval){
 let prev
 return rows.map(r=>{prev=heikinRow(r,prev,interval);return prev})
}
export const displayRows=(rows,s,interval)=>s.type==='heikin'?heikinRows(rows,interval).map((r,i)=>s.haIndicators&&s.haIndicators!=='off'?{...r,rawCandle:rows[i]}:r):[...rows];

export function index100(value,base){return Number.isFinite(value)&&Number.isFinite(base)&&base>0?100*value/base:null}
export function index100Ticks(ticks,base){return ticks.map(t=>{const n=index100(Number(t.value),base);return {...t,text:n===null?'—':n.toFixed(2)}})}

export function fromIndex100(value,base){return Number.isFinite(value)&&Number.isFinite(base)&&base>0?value*base/100:null}

// A rolling raw window retains the immediately preceding displayed seed.
export function rollingHeikinRows(rows,interval,previous=[],withRaw=false){
 let prev=previous.find(r=>r.timestamp===rows[0]?.timestamp-interval);
 return rows.map(r=>{prev=heikinRow(r,prev,interval,withRaw);return prev})
}

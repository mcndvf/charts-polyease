import {t,tr,translate} from './i18n/runtime.mjs'
import {DRAWING_TOOLS} from './workspace.mjs'
import {CHART_TYPES} from './chart-types.mjs'
import {drawingGroup} from './drawing-catalog.mjs'
import {extraSteps,EXTRA_DRAWINGS} from './drawing-shapes.mjs'
const $=id=>document.getElementById(id)
const common=['segment','horizontalStraightLine','verticalStraightLine','fibonacciLine','PE_Rectangle','PE_PriceRange','PE_LongPlan','PE_ShortPlan','PE_Brush','simpleAnnotation','candles','line','heikin','renko','footprint','tpo','svp','MA','EMA','RSI','MACD','VOL','BTC','chart-settings','save','connect']
const names={drawing:'绘图',chart:'图表类型',indicator:'指标',market:'市场',action:'操作'}
const groupNames={trend:'趋势和通道',fib:'斐波那契与江恩',pattern:'形态与周期',measure:'预测与成交量',shape:'几何形状',annotation:'标注'}
const descriptions={simpleAnnotation:'输入自己的文字并在图表上选择放置位置。',segment:'标记趋势方向、支撑或阻力。',horizontalStraightLine:'标记支撑、阻力或目标价格。',PE_PriceRange:'测量两个价格之间的变化。',PE_LongPlan:'规划多头入场、止损和目标。',PE_ShortPlan:'规划空头入场、止损和目标。',fibonacciLine:'寻找回撤支撑与阻力位。',MA:'平滑价格并观察趋势。',RSI:'观察相对强弱和超买超卖。',footprint:'查看价格箱内实际主动买卖及失衡。',heikin:'平均价格蜡烛，非真实成交价。'}
const keywords={simpleAnnotation:'text annotation note comment 文字 文本 文本工具 文字工具 註解 标注 標註 说明 說明',segment:'trend trendline support resistance 趋势 趨勢 支撑 支撐 阻力 画线 畫線',horizontalStraightLine:'support resistance level 支撑 支撐 阻力',PE_PriceRange:'measure ruler 测量 測量 涨跌幅 漲跌幅',PE_LongPlan:'long risk reward 止损 止損 止盈 多头 多頭',PE_ShortPlan:'short risk reward 止损 止損 止盈 空头 空頭',fibonacciLine:'fib retracement 回撤',MA:'SMA moving average 均线 均線',BOLL:'bollinger 布林带 布林帶',RSI:'relative strength 超买 超賣',MACD:'momentum 动量 動量',VOL:'volume 成交量',footprint:'orderflow delta 足迹 足跡 订单流 訂單流',svp:'volume profile POC VAL VAH 成交量轮廓 成交量輪廓',candles:'K线 K線 candle 蜡烛 蠟燭'}
const glyphs={segment:'╱',horizontalStraightLine:'═',verticalStraightLine:'│',fibonacciLine:'≋',PE_Rectangle:'□',PE_PriceRange:'↕',PE_LongPlan:'↗',PE_ShortPlan:'↘',PE_Brush:'〰',simpleAnnotation:'T',candles:'▥',line:'╱',area:'◩',heikin:'▥',renko:'▧',range:'▤',footprint:'▦',tpo:'▤',svp:'▤'}
const actions=['connect','symbol-search','chart-settings','indicator-catalog','settings','compare-market','draw-manager','undo-draw','redo-draw','resetView','clearDraw','older-history','jump-time','custom-period','layout-designer','latest-all','focus-restore','save','named-layouts','chart-templates','indicator-templates','chart-fullscreen','pine-workspace','sync-menu','observed-evidence','observed-export','observed-import','observed-segments','observed-history-import','observed-history','observed-replay','observed-step','observed-play','mobile-watch']
export function drawingHint(name){
 if(name==='segment')return t('点击起点和终点，拖动端点调整线段。')
 if(name==='simpleAnnotation')return t('点击放置文字，拖方形手柄缩放、圆形手柄旋转。')
 if(['PE_Brush','PE_Highlighter'].includes(name))return t('按住拖动，松开完成。')
 if(['PE_Path','PE_Polyline'].includes(name))return t('点击添加顶点，双击或 Enter 完成。')
 const count=Object.hasOwn(EXTRA_DRAWINGS,name)?extraSteps(name):['horizontalStraightLine','verticalStraightLine','priceLine','simpleAnnotation','simpleTag'].includes(name)?1:['parallelStraightLine','priceChannelLine'].includes(name)?3:2
 return tr`在图表上选择 ${count} 个锚点；Esc 取消。`
}
function prefsRead(){try{const p=JSON.parse(localStorage.getItem('charts.ux.tools.v1')??'{}');return {favorites:Array.isArray(p.favorites)?p.favorites.filter(x=>typeof x==='string').slice(0,128):[],recent:Array.isArray(p.recent)?p.recent.filter(x=>typeof x==='string').slice(0,8):[]}}catch{return {favorites:[],recent:[]}}}
export function initWorkspaceUX({getMarkets,getActiveCoin,hasData,isConnected,activatePane,contextActions}){
 const dialog=$('ux-picker'),query=$('ux-search'),results=$('ux-results'),tabs=$('ux-tabs'),prefs=prefsRead(),menu=$('chart-context')
 let category='all',opener,contextOpener
 $('view-chart').append(dialog)
 const updateWelcome=()=>{const show=!isConnected()&&!hasData();if($('chart-welcome').hidden===show)$('chart-welcome').hidden=!show}
 const save=()=>{try{localStorage.setItem('charts.ux.tools.v1',JSON.stringify(prefs))}catch{}}
 const select=(id,value)=>{const control=$(id);if(!control||control.disabled)return;control.value=value;control.dispatchEvent(new Event('change',{bubbles:true}))}
 function items(){
  const out=[]
  const add=(kind,value,label,detail,group,run,disabled=false)=>out.push({key:kind+':'+value,kind,value,label,detail,group,run,disabled})
  for(const [v,label] of Object.entries(DRAWING_TOOLS))add('drawing',v,label,(descriptions[v]?t(descriptions[v])+' ':'')+drawingHint(v),t(groupNames[drawingGroup(v)]??'绘图'),()=>select('draw-tool',v),[...$('draw-tool').options].find(o=>o.value===v)?.disabled)
  for(const [v,label] of Object.entries(CHART_TYPES))add('chart',v,label,t(descriptions[v]??''),t(['tick','renko','range','kagi','pnf','linebreak'].includes(v)?'非时间事件图':['footprint','tpo','svp'].includes(v)?'专业成交量图':'价格图表'),()=>select('chart-type',v))
  for(const o of $('indicator').options)if(o.value)add('indicator',o.value,o.textContent,t(descriptions[o.value]??''),t('指标'),()=>select('indicator',o.value),$('indicator').disabled)
  for(const coin of getMarkets())add('market',coin,coin+' · Hyperliquid PERP','',t('市场'),()=>select('symbol',coin))
  for(const id of actions){const c=$(id);if(!c||(c.closest('[hidden]')&&!c.closest('#mobile-tools-sheet'))||id==='mobile-watch'&&getComputedStyle(c).display==='none')continue;const label=(c.getAttribute('aria-label')||c.title&&['undo-draw','redo-draw','resetView','clearDraw'].includes(id)&&c.title|| (c.tagName==='DETAILS'?c.querySelector('summary'):c).textContent).trim();add('action',id,label,'',t('操作'),()=>{if(c.tagName==='DETAILS'){if(c.closest('#mobile-tools-sheet')&&$('mobile-tools-sheet').hidden)$('mobile-more').click();c.open=true;c.querySelector('summary').focus()}else c.click()},c.disabled)}
  return out
 }
 function paint(focusKey){
  for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.uxTab===category))
  const q=query.value.trim().toLowerCase(),rank=x=>prefs.favorites.includes(x.key)?0:prefs.recent.includes(x.key)?1:common.includes(x.value)?2:3
  const rows=items().filter(x=>(category==='all'||x.kind===category)&&(q?q.split(/\s+/).every(w=>[x.label,x.value,x.detail,x.group,keywords[x.value],translate(x.label,'en')].filter(Boolean).join(' ').toLowerCase().includes(w)):category!=='all'||rank(x)<=2)).sort((a,b)=>rank(a)-rank(b))
  if(category==='drawing'&&!q)rows.sort((a,b)=>Number(b.value==='simpleAnnotation')-Number(a.value==='simpleAnnotation'))
  const grouped=new Map()
  for(const x of rows){const g=rank(x)===0?t('收藏'):rank(x)===1?t('最近使用'):category==='all'?t(names[x.kind]):x.group;if(!grouped.has(g))grouped.set(g,[]);grouped.get(g).push(x)}
  results.replaceChildren()
  if(!rows.length){const p=document.createElement('p');p.className='ux-group';p.textContent=t('没有匹配功能。试试其他关键词。');results.append(p)}
  for(const [g,list] of grouped){const h=document.createElement('div');h.className='ux-group';h.textContent=g;results.append(h)
   for(const x of list){const row=document.createElement('div');row.className='ux-result';const b=document.createElement('button');b.type='button';b.className='ux-action';b.dataset.uxKey=x.key;b.disabled=!!x.disabled
    const icon=document.createElement('span');icon.className='ux-glyph';icon.setAttribute('aria-hidden','true');icon.textContent=glyphs[x.value]??(x.kind==='market'||x.kind==='indicator'?x.value.slice(0,4):'◇')
    const text=document.createElement('span'),title=document.createElement('span'),detail=document.createElement('small');title.className='ux-name';title.textContent=x.label;detail.textContent=x.disabled?t('当前图表不支持此操作。'):x.detail;text.append(title,detail);b.append(icon,text)
    b.onclick=()=>{prefs.recent=[x.key,...prefs.recent.filter(k=>k!==x.key)].slice(0,8);save();dialog.close();x.run()}
    const star=document.createElement('button'),f=prefs.favorites.includes(x.key);star.type='button';star.className='ux-star';star.dataset.star=x.key;star.textContent=f?'★':'☆';star.setAttribute('aria-pressed',String(f));star.setAttribute('aria-label',(f?t('取消收藏'):t('收藏'))+' · '+x.label);star.onclick=()=>{prefs.favorites=f?prefs.favorites.filter(k=>k!==x.key):[x.key,...prefs.favorites].slice(0,128);save();paint(x.key)};row.append(b,star);results.append(row)
   }
  }
  if(focusKey)[...results.querySelectorAll('.ux-star')].find(b=>b.dataset.star===focusKey)?.focus()
 }
 function closeContext(restore=false){menu.hidden=true;if(restore&&contextOpener?.isConnected)contextOpener.focus()}
 function open(tab='all'){if(dialog.open||$('dialog').open)return;closeContext();opener=document.activeElement;category=tab;query.value='';paint();dialog.showModal();if(matchMedia('(pointer: coarse)').matches)dialog.querySelector('[data-ux-tab][aria-pressed=true]')?.focus();else query.focus()}
 $('quick-search').onclick=()=>open();$('drawing-picker').onclick=()=>open('drawing');$('chart-visual-picker').onclick=()=>open('chart');$('welcome-tools').onclick=()=>open('chart');$('welcome-connect').onclick=()=>$('connect').click();$('ux-close').onclick=()=>dialog.close()
 query.oninput=()=>paint();tabs.onclick=e=>{const b=e.target.closest('[data-ux-tab]');if(b){category=b.dataset.uxTab;paint();query.focus()}}
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return}const list=[...results.querySelectorAll('.ux-action:not(:disabled)')],i=list.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.length)list[i<0?(e.key==='ArrowDown'?0:list.length-1):(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()}else if(e.key==='Enter'&&document.activeElement===query){e.preventDefault();list[0]?.click()}})
 dialog.addEventListener('close',()=>{if(!$('dialog').open&&opener?.isConnected)opener.focus()})
 document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('view-chart').hidden){e.preventDefault();if(dialog.open)dialog.close();else open()}if(e.key==='Escape'&&!menu.hidden){e.preventDefault();closeContext(true)}})
 function showContext(x,y,index,objectId=null){if(dialog.open||$('dialog').open)return;activatePane(index);contextOpener=document.activeElement;menu.replaceChildren();const data=contextActions(index,objectId,open);const head=document.createElement('div');head.className='context-head';head.textContent=data.title;menu.append(head)
  for(const a of data.items){if(a.separator){menu.append(document.createElement('hr'));continue}const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=a.label;b.disabled=!!a.disabled;if(a.danger)b.className='context-danger';b.onclick=()=>{closeContext();a.run()};menu.append(b)}
  // Keep the menu inside the fullscreen subtree and within the viewport.
  menu.hidden=false;menu.style.left='0px';menu.style.top='0px';const r=menu.getBoundingClientRect();menu.style.left=Math.max(5,Math.min(x,innerWidth-r.width-5))+'px';menu.style.top=Math.max(5,Math.min(y,innerHeight-r.height-5))+'px';menu.querySelector('button:not(:disabled)')?.focus()
 }
 menu.addEventListener('keydown',e=>{const list=[...menu.querySelectorAll('button:not(:disabled)')],i=list.indexOf(document.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)&&list.length){e.preventDefault();list[e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()}if(e.key==='Tab')closeContext()})
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target))closeContext()})
 document.addEventListener('click',e=>{for(const m of document.querySelectorAll('.ux-menu[open]'))if(!m.contains(e.target))m.open=false})
 for(const m of document.querySelectorAll('.ux-menu'))m.addEventListener('click',e=>{if(e.target.closest('.menu-content button,.menu-content a'))m.open=false})
 addEventListener('resize',()=>closeContext())
 return {showContext,closeContext,open,updateWelcome,update(){updateWelcome();for(const row of document.querySelectorAll('.watchRow')){const selected=row.dataset.coin===getActiveCoin();row.classList.toggle('selected-watch',selected);row.querySelector('.watch-symbol')?.setAttribute('aria-current',selected?'true':'false')}}}
}

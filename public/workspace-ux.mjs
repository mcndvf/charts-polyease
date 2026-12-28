import {setShareControl,actionIcon,actionForControl} from './ui-action-icons.mjs'
import {installModalPolicy,dismissModal} from './modal-policy.mjs'
import {searchMarkets,marketSearchFields} from './market-catalog.mjs'
import {marketDisplayName} from './market-display-locale.mjs'
import {chartSample} from './chart-style-preview.mjs'
import {guideFor} from './indicator-guide.mjs'
import {t,tr,translate,locale} from './i18n/runtime.mjs'
import {DRAWING_TOOLS} from './workspace.mjs'
import {CHART_TYPES} from './chart-types.mjs'
import {drawingGroup} from './drawing-catalog.mjs'
import {extraSteps,EXTRA_DRAWINGS} from './drawing-shapes.mjs'
const $=id=>document.getElementById(id)
const common=['segment','horizontalStraightLine','verticalStraightLine','fibonacciLine','PE_Rectangle','PE_PriceRange','PE_LongPlan','PE_ShortPlan','PE_Brush','simpleAnnotation','candles','line','heikin','renko','footprint','tpo','svp','MA','EMA','RSI','MACD','VOL','BTC','chart-settings','save','connect']
const names={drawing:'绘图',chart:'图表类型',indicator:'指标',market:'市场',action:'操作'}
const groupNames={trend:'趋势和通道',fib:'斐波那契与江恩',pattern:'形态与周期',measure:'预测与成交量',shape:'几何形状',annotation:'标注'}
const descriptions={simpleAnnotation:'输入自己的文字并在图表上选择放置位置。',segment:'标记趋势方向、支撑或阻力。',horizontalStraightLine:'标记支撑、阻力或目标价格。',PE_PriceRange:'测量两个价格之间的变化。',PE_LongPlan:'规划多头入场、止损和目标。',PE_ShortPlan:'规划空头入场、止损和目标。',fibonacciLine:'寻找回撤支撑与阻力位。',MA:'平滑价格并观察趋势。',RSI:'观察相对强弱和超买超卖。',footprint:'查看价格箱内实际主动买卖及失衡。',heikin:'平均价格蜡烛，非真实成交价。'}
const keywords={'market-map-nav':'heatmap heat map treemap movers gainers losers 热力图 熱力圖 热图 涨跌 漲跌 异动 異動','named-layouts':'save layout 保存布局 儲存佈局 保存佈局',simpleAnnotation:'text annotation note comment 文字 文本 文本工具 文字工具 註解 标注 標註 说明 說明',segment:'trend trendline support resistance 趋势 趨勢 支撑 支撐 阻力 画线 畫線',horizontalStraightLine:'support resistance level 支撑 支撐 阻力',PE_PriceRange:'measure ruler 测量 測量 涨跌幅 漲跌幅',PE_LongPlan:'long risk reward 止损 止損 止盈 多头 多頭',PE_ShortPlan:'short risk reward 止损 止損 止盈 空头 空頭',fibonacciLine:'fib retracement 回撤',MA:'SMA moving average 均线 均線',BOLL:'bollinger 布林带 布林帶',RSI:'relative strength 超买 超賣',MACD:'momentum 动量 動量',VOL:'volume 成交量',footprint:'orderflow delta 足迹 足跡 订单流 訂單流',svp:'volume profile POC VAL VAH 成交量轮廓 成交量輪廓',candles:'K线 K線 candle 蜡烛 蠟燭'}
const glyphs={segment:'╱',horizontalStraightLine:'═',verticalStraightLine:'│',fibonacciLine:'≋',PE_Rectangle:'□',PE_PriceRange:'↕',PE_LongPlan:'↗',PE_ShortPlan:'↘',PE_Brush:'〰',simpleAnnotation:'T',candles:'▥',line:'╱',area:'◩',heikin:'▥',renko:'▧',range:'▤',footprint:'▦',tpo:'▤',svp:'▤'}
const actions=['connect','symbol-search','chart-settings','indicator-catalog','settings','compare-market','draw-manager','undo-draw','redo-draw','resetView','clearDraw','older-history','jump-time','custom-period','layout-designer','latest-all','focus-restore','save','named-layouts','chart-templates','indicator-templates','chart-fullscreen','pine-workspace','sync-menu','observed-evidence','observed-export','observed-import','observed-segments','observed-history-import','observed-history','observed-replay','observed-step','observed-play','mobile-watch','market-map-nav']
export function drawingHint(name){
 if(name==='segment')return t('点击起点和终点，拖动端点调整线段。')
 if(name==='simpleAnnotation')return t('点击放置文字，拖方形手柄缩放、圆形手柄旋转。')
 if(['PE_Brush','PE_Highlighter'].includes(name))return t('按住拖动，松开完成。')
 if(['PE_Path','PE_Polyline'].includes(name))return typeof document!=='undefined'&&document.body.classList.contains('mobile-workspace')?t('双击或点击完成按钮结束绘图。'):t('点击添加顶点，双击或 Enter 完成。')
 const count=Object.hasOwn(EXTRA_DRAWINGS,name)?extraSteps(name):['horizontalStraightLine','verticalStraightLine','priceLine','simpleAnnotation','simpleTag'].includes(name)?1:['parallelStraightLine','priceChannelLine'].includes(name)?3:2
 const mobile=typeof document!=='undefined'&&document.body.classList.contains('mobile-workspace')
 // Singular copy for one-anchor tools ("Choose 1 anchors" read as a grammar error).
 if(count===1)return mobile?t('在图表上选择一个锚点；点击取消按钮可退出。'):t('在图表上选择一个锚点；Esc 取消。')
 return mobile?tr`在图表上选择 ${count} 个锚点；点击取消按钮可退出。`:tr`在图表上选择 ${count} 个锚点；Esc 取消。`
}
function prefsRead(){try{const p=JSON.parse(localStorage.getItem('charts.ux.tools.v1')??'{}');return {favorites:Array.isArray(p.favorites)?p.favorites.filter(x=>typeof x==='string').slice(0,128):[],recent:Array.isArray(p.recent)?p.recent.filter(x=>typeof x==='string').slice(0,8):[]}}catch{return {favorites:[],recent:[]}}}
// A stationary single finger invokes the same context path as a desktop right-click.
export function installTouchContext(root,{allowed,open,tap,inspect,readMove,finishRead,native=false}){
 const controller=new AbortController(),signal=controller.signal,opts={capture:true,signal}
 let gesture=null,lastTouch=-Infinity,cancelled=null,releaseClick=null
 const clear=()=>{if(gesture)clearTimeout(gesture.timer);gesture=null}
 const down=e=>{
  releaseClick=null
  if(e.pointerType!=='touch'){if(e.button===2)lastTouch=-Infinity;return}
  if(gesture){clear();return}
  if(!root.contains(e.target))return
  cancelled=null
  lastTouch=performance.now()
  if(!e.isPrimary||!allowed(e))return
  const g={id:e.pointerId,x:e.clientX,y:e.clientY,target:e.target,fired:false}
  gesture=g
  g.timer=setTimeout(()=>{
   if(gesture!==g||!root.isConnected||!allowed()){clear();return}
   g.fired=true;g.menu=!!open(g);if(g.menu)releaseClick={x:g.x,y:g.y,until:Infinity};else inspect?.(g)
  },600)
 }
 const move=e=>{
  if(!gesture||gesture.id!==e.pointerId)return
  if(gesture.fired){if(gesture.menu){if(e.cancelable)e.preventDefault();e.stopPropagation()}else readMove?.(e);return}
  if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8)clear()
 }
 const end=e=>{
  if(e.pointerType==='touch'&&root.contains(e.target))lastTouch=performance.now()
  if(gesture?.id===e.pointerId){const g=gesture;if(g.fired&&releaseClick)releaseClick.until=performance.now()+800;if(e.type==='pointercancel')cancelled=g;else if(!g.fired&&allowed())tap?.(g);if(g.fired&&!g.menu)finishRead?.();clear()}
 }
 // KLineChart v9 only clears its long-tap timer on touchcancel, leaving the
 // active touch and document touchend listener alive. Complete a cancelled
 // stationary, non-drawing gesture at its original point so it releases it.
 // No synthetic completion for pinch, pan or unfinished drawing.
 if(native)root.addEventListener('touchcancel',e=>{
  const g=cancelled??gesture;cancelled=null
  if(!g||!allowed()||e.touches.length||e.changedTouches.length!==1)return
  clear()
  const t=e.changedTouches[0]
  try{
   const ended=new Touch({identifier:t.identifier,target:t.target,clientX:g.x,clientY:g.y,pageX:g.x+scrollX,pageY:g.y+scrollY,screenX:t.screenX,screenY:t.screenY})
   e.target.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],targetTouches:[],changedTouches:[ended]}))
  }catch{}
 },{signal})
 // A compatibility click from lifting the original finger must never choose a
 // menu item that appeared beneath it. A fresh pointerdown clears this guard.
 document.addEventListener('click',e=>{
  if(releaseClick&&performance.now()<=releaseClick.until&&Math.hypot(e.clientX-releaseClick.x,e.clientY-releaseClick.y)<=24){e.preventDefault();e.stopImmediatePropagation();releaseClick=null}
 },opts)
 document.addEventListener('pointerdown',down,opts)
 document.addEventListener('pointermove',move,opts)
 document.addEventListener('pointerup',end,opts)
 document.addEventListener('pointercancel',end,opts)
 document.addEventListener('touchmove',e=>{if(gesture?.fired&&gesture.menu){if(e.cancelable)e.preventDefault();e.stopPropagation()}},{capture:true,passive:false,signal})
 root.addEventListener('contextmenu',e=>{
  if(e.isTrusted&&(e.pointerType==='touch'||gesture||performance.now()-lastTouch<1000)){e.preventDefault();e.stopImmediatePropagation()}
 },opts)
 window.addEventListener('blur',clear,{signal})
 document.addEventListener('visibilitychange',clear,{signal})
 return ()=>{clear();controller.abort()}
}

// Drag from the dedicated grip with pointer capture. The whole destination
// pane (not just its header) accepts the drop; charts are never rebuilt.
export function installPaneReorder(handle,pane,{root,strip,index,allowed,onSwap}){
 const controller=new AbortController(),opts={signal:controller.signal}
 let drag=null,target=null
 function clearTarget(){target?.classList.remove('pane-drop-target');target=null}
 function hit(x,y){
  const node=document.elementFromPoint(x,y)
  const el=node?.closest('.pane'),tab=node?.closest('button[data-pane-index]')
  if(el&&el.parentElement===root&&el!==pane&&!el.hidden)return el
  if(tab&&tab.parentElement===strip&&Number(tab.dataset.paneIndex)!==index)return tab
  return null
 }
 function paint(){
  if(!drag?.moved)return
  const next=hit(drag.x,drag.y)
  if(next!==target){clearTarget();target=next;target?.classList.add('pane-drop-target')}
 }
 function stop(){
  if(!drag)return
  const id=drag.id;cancelAnimationFrame(drag.frame);drag=null
  clearTarget();pane.classList.remove('pane-drag-source');root.classList.remove('reordering-panes')
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id)
 }
 function follow(){
  if(!drag?.moved)return
  if(!allowed()){stop();return}
  if(root.classList.contains('scroll-grid')){
   const r=root.getBoundingClientRect()
   if(drag.x>=r.left&&drag.x<=r.right&&drag.y>=r.top&&drag.y<=r.bottom){
    if(drag.y<r.top+36)root.scrollTop-=12
    else if(drag.y>r.bottom-36)root.scrollTop+=12
   }
  }
  paint();drag.frame=requestAnimationFrame(follow)
 }
 handle.draggable=false
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||handle.disabled||!allowed()||drag)return
  e.preventDefault();e.stopPropagation();handle.focus({preventScroll:true})
  try{handle.setPointerCapture(e.pointerId)}catch{return}
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,moved:false,frame:0}
 },opts)
 handle.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!allowed()){stop();return}
  e.preventDefault();e.stopPropagation();drag.x=e.clientX;drag.y=e.clientY
  if(!drag.moved&&Math.hypot(drag.x-drag.startX,drag.y-drag.startY)>=5){
   drag.moved=true;pane.classList.add('pane-drag-source');root.classList.add('reordering-panes');follow()
  }else if(drag.moved)paint()
 },opts)
 handle.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  e.preventDefault();e.stopPropagation()
  const dest=drag.moved&&allowed()?hit(e.clientX,e.clientY):null
  const to=dest?Number(dest.dataset.paneIndex):NaN
  stop();if(Number.isInteger(to)&&to!==index)onSwap(to)
 },opts)
 handle.addEventListener('pointercancel',stop,opts)
 handle.addEventListener('lostpointercapture',stop,opts)
 handle.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){e.preventDefault();e.stopPropagation();stop()}},opts)
 handle.addEventListener('click',e=>{e.stopPropagation()},opts)
 window.addEventListener('blur',stop,opts)
 return ()=>{stop();controller.abort()}
}

export function installTabReorder(button,strip,onSwap){
 button.classList.add('reorderable-tab')
 let drag=null,suppress=false
 const clear=()=>{if(!drag)return;clearTimeout(drag.timer);button.classList.remove('tab-reordering');strip.querySelectorAll('.tab-drop-target').forEach(el=>el.classList.remove('tab-drop-target'));drag=null}
 button.addEventListener('pointerdown',e=>{
  suppress=false;if(e.pointerType!=='touch'||!e.isPrimary)return
  const g={id:e.pointerId,x:e.clientX,y:e.clientY,scroll:strip.scrollLeft,mode:'pending'};drag=g
  try{button.setPointerCapture(g.id)}catch{}
  g.timer=setTimeout(()=>{if(drag===g&&g.mode==='pending'&&button.isConnected){g.mode='reorder';button.classList.add('tab-reordering')}},350)
 })
 button.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(drag.mode==='pending'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){clearTimeout(drag.timer);drag.mode='scroll'}
  if(drag.mode==='scroll'){strip.scrollLeft=drag.scroll-(e.clientX-drag.x);e.preventDefault();return}
  if(drag.mode!=='reorder')return
  e.preventDefault()
  const r=strip.getBoundingClientRect();if(e.clientX>r.right-24)strip.scrollLeft+=24;else if(e.clientX<r.left+24)strip.scrollLeft-=24
  strip.querySelectorAll('.tab-drop-target').forEach(el=>el.classList.remove('tab-drop-target'))
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-pane-index]')
  if(target&&strip.contains(target)&&target!==button)target.classList.add('tab-drop-target')
 })
 button.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const mode=drag.mode,target=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-pane-index]')
  clear()
  if(mode!=='pending'){suppress=true;e.preventDefault();if(mode==='reorder'&&target&&strip.contains(target)&&target!==button)onSwap(Number(target.dataset.paneIndex))}
 })
 button.addEventListener('click',e=>{if(suppress){suppress=false;e.preventDefault();e.stopImmediatePropagation()}},true)
 button.addEventListener('pointercancel',clear);button.addEventListener('lostpointercapture',clear)
}

export function initWorkspaceUX({openIndicators,connectMarket,getMarkets,loadMarkets,openMarket,getActiveCoin,hasData,isConnected,activatePane,contextActions}){
 const dialog=$('ux-picker'),query=$('ux-search'),results=$('ux-results'),tabs=$('ux-tabs'),prefs=prefsRead(),menu=$('chart-context')
 let category='all',opener,contextOpener
 $('view-chart').append(dialog)
 const updateWelcome=()=>{const show=!isConnected()&&!hasData();if($('chart-welcome').hidden===show)$('chart-welcome').hidden=!show}
 const save=()=>{try{localStorage.setItem('charts.ux.tools.v1',JSON.stringify(prefs))}catch{}}
 const select=(id,value)=>{const control=$(id);if(!control||control.disabled)return;control.value=value;control.dispatchEvent(new Event('change',{bubbles:true}))}
 function items(){
  const out=[],include=kind=>category==='all'||category===kind
  const add=(kind,value,label,detail,group,run,disabled=false)=>out.push({key:kind+':'+value,kind,value,label,detail,group,run,disabled})
  if(include('drawing'))for(const [v,label] of Object.entries(DRAWING_TOOLS))add('drawing',v,label,(descriptions[v]?t(descriptions[v])+' ':'')+drawingHint(v),t(groupNames[drawingGroup(v)]??'绘图'),()=>select('draw-tool',v),[...$('draw-tool').options].find(o=>o.value===v)?.disabled)
  if(include('chart'))for(const [v,label] of Object.entries(CHART_TYPES))add('chart',v,label,t(descriptions[v]??''),t(['tick','renko','range','kagi','pnf','linebreak'].includes(v)?'非时间事件图':['footprint','tpo','svp'].includes(v)?'专业成交量图':'价格图表'),()=>select('chart-type',v))
  if(include('indicator'))for(const o of $('indicator').options)if(o.value){const g=guideFor(o.value);add('indicator',o.value,o.textContent,g?.detail??t(descriptions[o.value]??''),t('指标'),()=>select('indicator',o.value),$('indicator').disabled)}
  if(include('market'))for(const e of getMarkets()){const coin=e.coin,fields=marketSearchFields(e);add('market',coin,(e.pair??coin)+' · '+(e.dex?e.dex.toUpperCase():coin.startsWith('BINANCE:')?'Binance':'Hyperliquid'),(marketDisplayName(e)||(locale==='zh-Hans'?fields.names.find(n=>/[\u4e00-\u9fff]/.test(n))??'':locale==='zh-Hant'?fields.names.filter(n=>/[\u4e00-\u9fff]/.test(n))[1]??'':'')),t('市场'),()=>openMarket(coin))}
  if(include('action'))for(const id of actions){const c=$(id);if(!c||(c.closest('[hidden]')&&!c.closest('#mobile-tools-sheet'))||id==='mobile-watch'&&getComputedStyle(c).display==='none')continue;const label=(c.getAttribute('aria-label')||c.title&&['undo-draw','redo-draw','resetView','clearDraw'].includes(id)&&c.title|| (c.tagName==='DETAILS'?c.querySelector('summary'):c).textContent).trim();add('action',id,label,'',t('操作'),()=>{if(c.tagName==='DETAILS'){if(c.closest('#mobile-tools-sheet')&&$('mobile-tools-sheet').hidden)$('mobile-more').click();c.open=true;c.querySelector('summary').focus()}else c.click()},c.disabled)}
  return out
 }
 function paint(focusKey){
  for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.uxTab===category))
  const q=query.value.trim().toLowerCase(),rank=x=>prefs.favorites.includes(x.key)?0:prefs.recent.includes(x.key)?1:common.includes(x.value)?2:3
  const marketHits=new Map(q&&(category==='all'||category==='market')?searchMarkets(getMarkets(),{query:q}).map(e=>[e.coin,e.rank]):[])
  const rows=items().filter(x=>(category==='all'||x.kind===category)&&(q?x.kind==='market'?marketHits.has(x.value):q.split(/\s+/).every(w=>[x.label,x.value,x.detail,x.group,keywords[x.value],x.kind==='indicator'?guideFor(x.value)?.keywords:'',translate(x.label,'en')].filter(Boolean).join(' ').toLowerCase().includes(w)):category!=='all'||rank(x)<=2)).sort((a,b)=>a.kind==='market'&&b.kind==='market'&&q?(marketHits.get(a.value)-marketHits.get(b.value)||rank(a)-rank(b)):rank(a)-rank(b))
  if(category==='drawing'&&!q){const order=['segment','horizontalStraightLine','rayLine','PE_Rectangle','fibonacciLine','PE_PriceRange','parallelStraightLine','simpleAnnotation','verticalStraightLine'];const index=x=>{const i=order.indexOf(x.value);return i<0?999:i};rows.sort((a,b)=>rank(a)-rank(b)||index(a)-index(b))}
  const grouped=new Map()
  for(const x of rows){const g=rank(x)===0?t('收藏'):rank(x)===1?t('最近使用'):category==='all'?t(names[x.kind]):category==='drawing'&&!q&&rank(x)===2?t('常用工具'):x.group;if(!grouped.has(g))grouped.set(g,[]);grouped.get(g).push(x)}
  results.replaceChildren()
  if(!rows.length){const p=document.createElement('p');p.className='ux-group';p.textContent=t('没有匹配功能。试试其他关键词。');results.append(p)}
  for(const [g,list] of grouped){const h=document.createElement('div');h.className='ux-group';h.textContent=g;results.append(h)
   for(const x of list){const row=document.createElement('div');row.className='ux-result';const b=document.createElement('button');b.type='button';b.className='ux-action';b.dataset.uxKey=x.key;b.disabled=!!x.disabled
    const icon=document.createElement('span');icon.className='ux-glyph';icon.setAttribute('aria-hidden','true');if(x.kind==='chart')icon.append(chartSample(x.value));else if(x.kind==='action'&&actionForControl[x.value])icon.append(actionIcon(actionForControl[x.value]));else icon.textContent=glyphs[x.value]??(x.kind==='market'||x.kind==='indicator'?x.value.slice(0,4):'◇')
    const text=document.createElement('span'),title=document.createElement('span'),detail=document.createElement('small');title.className='ux-name';title.textContent=x.label;detail.textContent=x.disabled?t('当前图表不支持此操作。'):x.detail;text.append(title,detail);b.append(icon,text)
    b.onclick=()=>{prefs.recent=[x.key,...prefs.recent.filter(k=>k!==x.key)].slice(0,8);save();dialog.close();x.run()}
    const star=document.createElement('button'),f=prefs.favorites.includes(x.key);star.type='button';star.className='ux-star';star.dataset.star=x.key;star.textContent=f?'★':'☆';star.setAttribute('aria-pressed',String(f));star.title=(f?t('取消收藏'):t('收藏'))+' · '+x.label;star.setAttribute('aria-label',star.title);star.onclick=()=>{prefs.favorites=f?prefs.favorites.filter(k=>k!==x.key):[x.key,...prefs.favorites].slice(0,128);save();paint(x.key)};row.append(b,star);results.append(row)
   }
  }
  if(focusKey)[...results.querySelectorAll('.ux-star')].find(b=>b.dataset.star===focusKey)?.focus()
 }
 function closeContext(restore=false){menu.hidden=true;if(restore&&contextOpener?.isConnected)contextOpener.focus()}
 function open(tab='all'){if(dialog.open||$('dialog').open)return;closeContext();if(tab==='indicator'&&openIndicators){openIndicators();return;}opener=document.activeElement;category=tab;$('ux-picker-title').textContent=t(tab==='drawing'?'绘图':tab==='chart'?'图表类型':'查找功能');query.value='';paint();installModalPolicy(dialog);dialog.showModal();if(tab==='all'||tab==='market')void loadMarkets?.();if(matchMedia('(pointer: coarse)').matches)dialog.querySelector('[data-ux-tab][aria-pressed=true]')?.focus();else query.focus()}
 $('quick-search').onclick=()=>open();$('drawing-picker').onclick=()=>open('drawing');$('chart-visual-picker').onclick=()=>open('chart');$('welcome-tools').onclick=()=>open('chart');$('welcome-connect').onclick=()=>void connectMarket();$('welcome-connect').disabled=false;$('welcome-tools').disabled=false;$('ux-close').onclick=()=>dialog.close()
 document.addEventListener('market-catalog-progress',()=>{if(dialog.open&&(category==='all'||category==='market'))paint()})
 query.oninput=()=>paint();tabs.onclick=e=>{const b=e.target.closest('[data-ux-tab]');if(b){if(b.dataset.uxTab==='indicator'&&openIndicators){dialog.close();openIndicators();return}category=b.dataset.uxTab;paint();query.focus()}}
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return}const list=[...results.querySelectorAll('.ux-action:not(:disabled)')],i=list.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.length)list[i<0?(e.key==='ArrowDown'?0:list.length-1):(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()}else if(e.key==='Enter'&&document.activeElement===query){e.preventDefault();list[0]?.click()}})
 dialog.addEventListener('close',()=>{if(!$('dialog').open&&opener?.isConnected)opener.focus()})
 document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('view-chart').hidden){e.preventDefault();if(dialog.open)dialog.close();else open()}if(e.key==='Escape'&&!menu.hidden){e.preventDefault();closeContext(true)}})
 function showContext(x,y,index,objectId=null){if(dialog.open||$('dialog').open)return;activatePane(index);contextOpener=document.activeElement;menu.replaceChildren();const data=contextActions(index,objectId,open,{x,y});const head=document.createElement('div');head.className='context-head';head.textContent=data.title;if(matchMedia('(pointer: coarse)').matches){const close=document.createElement('button');close.type='button';close.className='context-close';close.textContent='×';close.title=t('关闭弹窗');close.setAttribute('aria-label',close.title);close.onclick=()=>closeContext(true);head.append(close)}menu.append(head)
  for(const a of data.items){if(a.separator){menu.append(document.createElement('hr'));continue}const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=a.label;if(a.share)setShareControl(b,a.label);b.disabled=!!a.disabled;if(a.danger)b.className='context-danger';b.onclick=()=>{closeContext();a.run()};menu.append(b)}
  // Keep the menu inside the fullscreen subtree and within the viewport.
  menu.hidden=false;menu.style.left='0px';menu.style.top='0px';const r=menu.getBoundingClientRect();menu.style.left=Math.max(5,Math.min(x,innerWidth-r.width-5))+'px';menu.style.top=Math.max(5,Math.min(y,innerHeight-r.height-5))+'px';if(!matchMedia('(pointer: coarse)').matches)menu.querySelector('[role=menuitem]:not(:disabled)')?.focus()
 }
 menu.addEventListener('keydown',e=>{const list=[...menu.querySelectorAll('[role=menuitem]:not(:disabled)')],i=list.indexOf(document.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)&&list.length){e.preventDefault();list[e.key==='Home'?0:e.key==='End'?list.length-1:(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()}if(e.key==='Tab')closeContext()})
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target))closeContext()})
 document.addEventListener('click',e=>{for(const m of document.querySelectorAll('.ux-menu[open]'))if(!m.contains(e.target))m.open=false})
 for(const m of document.querySelectorAll('.ux-menu'))m.addEventListener('click',e=>{if(e.target.closest('.menu-content button,.menu-content a'))m.open=false})
 addEventListener('resize',()=>closeContext())
 return {showContext,closeContext,open,updateWelcome,update(){updateWelcome();for(const row of document.querySelectorAll('.watchRow')){const selected=row.dataset.coin===getActiveCoin();row.classList.toggle('selected-watch',selected);row.querySelector('.watch-symbol')?.setAttribute('aria-current',selected?'true':'false')}}}
}

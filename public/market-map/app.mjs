import {t,tr,locale,chartLocale,initLocaleUI} from '../i18n/runtime.mjs'
import {mountIANavigation} from '../ia-navigation.mjs'
import {chartPalette,contrast,paletteTone} from '../chart-palette.mjs'
import {recordGrowth} from '../wallet-growth.mjs'
import {iconLabel} from '../asset-icon.mjs'
import {createMarketFeed} from './feed.mjs'
import {layoutMap,tileLabel} from './layout.mjs'
import {CATEGORIES,PHONE_LIMIT,selectMarkets,groupMarkets,changeLevel,breadth,sortMarkets,openInterestUsd,readWalletMarkets,chartLink,tradeLink,walletLink} from './model.mjs'
initLocaleUI()
mountIANavigation()
const $=id=>document.getElementById(id)
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
const categoryNames={all:t('全部'),crypto:t('加密货币'),stock:t('股票'),index:t('指数'),etf:'ETF',commodity:t('商品'),forex:t('外汇'),other:t('其他')}
const phone=matchMedia('(max-width:760px)')
const prefsKey='charts.market-map.v1'
let prefs={};try{prefs=JSON.parse(localStorage.getItem(prefsKey)??'{}')??{}}catch{}
const pick=(value,allowed)=>allowed.includes(value)?value:allowed[0]
const view={category:pick(prefs.category,['all',...CATEGORIES]),size:pick(prefs.size,['volume','oi']),mode:pick(prefs.mode,['map','list']),sort:pick(prefs.sort,['volume','gainers','losers','funding'])}
const save=()=>{try{localStorage.setItem(prefsKey,JSON.stringify(view))}catch{}}
let entries=[],receivedAt=0,feedState='loading',selected=null,wallets=null,rows=[],allRows=[],frame=null,shape=''
const compact=new Intl.NumberFormat(chartLocale,{notation:'compact',maximumFractionDigits:2})
const money=v=>Number.isFinite(v)?'$'+compact.format(v):'—'
const signed=(v,d=2)=>Number.isFinite(v)?(v>0?'+':'')+v.toFixed(d)+'%':'—'
const price=v=>Number.isFinite(v)?v.toLocaleString(chartLocale,{maximumSignificantDigits:v>=1000?7:6}):'—'
const clock=at=>new Date(at).toLocaleTimeString(chartLocale,{hour:'2-digit',minute:'2-digit',second:'2-digit'})
const venue=e=>'Hyperliquid'+(e.dex?' · '+e.dex.toUpperCase():'')
const direction=v=>v>0?'up':v<0?'down':'flat'

// Colours come from the visitor's own up/down palette, theme and tone.
const rgb=c=>c.slice(1).match(/../g).map(x=>parseInt(x,16))
const mix=(a,b,k)=>'#'+rgb(a).map((n,i)=>Math.round(n*(1-k)+rgb(b)[i]*k).toString(16).padStart(2,'0')).join('')
let shades=new Map()
function paintShades(){
 const light=document.body.classList.contains('light'),p=chartPalette(light?'light':'dark',localStorage.getItem('charts.direction.v1')||'standard',paletteTone())
 shades=new Map()
 const add=(level,bg)=>shades.set(level,{bg,fg:contrast('#ffffff',bg)>=contrast('#0b0f14',bg)?'#ffffff':'#0b0f14'})
 add(0,mix(p.panel,p.muted,light?.22:.24))
 for(const [i,k] of [.3,.5,.74,1].entries()){add(i+1,mix(p.panel,p.up,k));add(-i-1,mix(p.panel,p.down,k))}
}

function segmented(host,options,key,onChange){
 host.replaceChildren()
 for(const [value,label] of options){
  const b=el('button',label);b.type='button';b.dataset.value=value;b.setAttribute('aria-pressed',String(view[key]===value))
  b.onclick=()=>{if(view[key]===value)return;view[key]=value;for(const x of host.children)x.setAttribute('aria-pressed',String(x===b));save();onChange?.();refresh()}
  host.append(b)
 }
}
function mountControls(){
 segmented($('mm-category'),['all',...CATEGORIES].map(c=>[c,categoryNames[c]]),'category')
 segmented($('mm-mode'),[['map',t('地图')],['list',t('列表')]],'mode')
 const size=$('mm-size');for(const [v,label] of [['volume',t('24小时成交额')],['oi',t('未平仓量')]])size.add(new Option(label,v));size.value=view.size;size.onchange=()=>{view.size=size.value;save();refresh()}
 const sort=$('mm-sort');for(const [v,label] of [['volume',t('24小时成交额')],['gainers',t('涨幅榜')],['losers',t('跌幅榜')],['funding',t('资金费率')]])sort.add(new Option(label,v));sort.value=view.sort;sort.onchange=()=>{view.sort=sort.value;save();refresh()}
 $('mm-retry').onclick=()=>feed.retry()
}

function renderStatus(){
 const box=$('mm-status'),messages={loading:t('正在加载市场目录'),live:receivedAt?tr`行情更新于 ${clock(receivedAt)}`:'',partial:t('实时连接不可用，仅显示部分市场。'),stale:t('行情延迟，显示最后收到的数据。'),error:t('暂时无法读取行情，请重试。')}
 box.textContent=messages[feedState]??'';box.dataset.state=feedState
 $('mm-retry').hidden=!['stale','error','partial'].includes(feedState)
 $('mm-map').classList.toggle('mm-stale',feedState==='stale')
}
function renderBreadth(){
 const host=$('mm-breadth');host.replaceChildren()
 for(const b of breadth(allRows)){
  const item=el('div',undefined,'mm-breadth-item'),bar=el('span',undefined,'mm-bar')
  const label=tr`上涨 ${b.up} · 下跌 ${b.down}`
  for(const [n,cls] of [[b.up,'up'],[b.total-b.up-b.down,'flat'],[b.down,'down']])if(n){const s=el('span',undefined,cls);s.style.flexGrow=n;bar.append(s)}
  bar.setAttribute('aria-hidden','true');item.append(el('strong',categoryNames[b.category]),bar,el('small',label));host.append(item)
 }
}
const describe=e=>e.ticker+' · '+categoryNames[e.category]+' · '+t('24小时涨跌')+' '+signed(e.change24h)+' · '+t('24小时成交额')+' '+money(e.volume)

// Geometry is kept while the same markets are shown, so tiles do not slide under a
// finger on every price update. It is rebuilt when the set, filter or size changes.
const tiles=new Map()
function renderMap(){
 const host=$('mm-map'),width=host.clientWidth,height=host.clientHeight
 host.hidden=view.mode!=='map';if(host.hidden||!width||!height)return
 const shown=phone.matches?rows.slice(0,PHONE_LIMIT):rows
 const key=[width,height,view.size,view.category,shown.map(e=>e.coin).sort().join()].join('|')
 if(key!==shape){
  shape=key;frame=layoutMap(groupMarkets(shown,view.size),width,height)
  const headings=frame.headings.map(h=>{const n=el('div',categoryNames[h.key],'mm-heading');Object.assign(n.style,{left:h.x+'px',top:h.y+'px',width:h.w+'px',height:h.h+'px'});return n})
  const keep=new Set(frame.tiles.map(x=>x.key));for(const [coin,n] of tiles)if(!keep.has(coin)){n.remove();tiles.delete(coin)}
  for(const n of host.querySelectorAll('.mm-heading'))n.remove()
  const ordered=[]
  for(const tile of frame.tiles){
   let n=tiles.get(tile.key)
   if(!n){n=el('button',undefined,'mm-tile');n.type='button';n.append(el('b'),el('span'));n.onclick=()=>choose(tile.key,n);tiles.set(tile.key,n)}
   Object.assign(n.style,{left:tile.x+'px',top:tile.y+'px',width:Math.max(1,tile.w-2)+'px',height:Math.max(1,tile.h-2)+'px'});ordered.push(n)
  }
  host.append(...headings,...ordered)
 }
 const byCoin=new Map(shown.map(e=>[e.coin,e]))
 for(const tile of frame.tiles){
  const e=byCoin.get(tile.key),n=tiles.get(tile.key);if(!e||!n)continue
  const label=tileLabel(tile,e.ticker),shade=shades.get(changeLevel(e.change24h)),[name,change]=n.children
  name.textContent=label.ticker?e.ticker:'';change.textContent=label.change?signed(e.change24h,1):''
  n.style.fontSize=label.size?label.size+'px':'';n.style.background=shade.bg;n.style.color=shade.fg
  n.title=describe(e);n.setAttribute('aria-label',describe(e));n.setAttribute('aria-pressed',String(selected===e.coin))
 }
}
function renderList(){
 const host=$('mm-list');host.hidden=view.mode!=='list';$('mm-sort-row').hidden=host.hidden;$('mm-size-row').hidden=!host.hidden
 if(host.hidden){host.replaceChildren();return}
 const list=sortMarkets(rows,view.sort),body=el('div',undefined,'mm-rows')
 const focus=document.activeElement?.closest?.('.mm-row')?.dataset.coin
 for(const e of list){
  const b=el('button',undefined,'mm-row');b.type='button';b.dataset.coin=e.coin;b.setAttribute('aria-pressed',String(selected===e.coin));b.setAttribute('aria-label',describe(e))
  const name=el('span',undefined,'mm-row-name');name.append(iconLabel(e,e.ticker),el('small',categoryNames[e.category]+(e.dex?' · '+e.dex.toUpperCase():'')))
  const change=el('strong',signed(e.change24h));change.dataset.direction=direction(e.change24h)
  const extra=view.sort==='funding'?funding(e):money(e.volume)
  b.append(name,el('span',price(e.mark),'mm-row-price'),change,el('span',extra,'mm-row-extra'));b.onclick=()=>choose(e.coin,b);body.append(b)
 }
 const top=host.scrollTop;host.replaceChildren(body);host.scrollTop=top
 if(focus)host.querySelector('.mm-row[data-coin="'+CSS.escape(focus)+'"]')?.focus({preventScroll:true})
}
const funding=e=>Number.isFinite(e.funding)?(e.funding>0?'+':'')+(e.funding*100).toFixed(4)+'% / 1h':'—'
const fact=(label,value,tone)=>{const r=el('div',undefined,'mm-fact'),v=el('strong',value);if(tone)v.dataset.direction=tone;r.append(el('span',label),v);return r}
function movers(title,list){
 const box=el('section',undefined,'mm-movers');box.append(el('h3',title))
 for(const e of list){const b=el('button',undefined,'mm-mover');b.type='button';const v=el('strong',signed(e.change24h));v.dataset.direction=direction(e.change24h);b.append(el('span',e.ticker),v);b.onclick=()=>choose(e.coin,b);box.append(b)}
 return box
}
const action=(label,href,event,primary)=>{const a=el('a',label,primary?'mm-action primary':'mm-action');a.href=href;a.onclick=()=>recordGrowth(event);return a}
function renderPanel(){
 const host=$('mm-panel'),e=allRows.find(x=>x.coin===selected)
 host.dataset.open=String(!!e)
 if(!e){
  selected=null
  const gain=sortMarkets(allRows,'gainers').filter(x=>x.change24h>0).slice(0,6),loss=sortMarkets(allRows,'losers').filter(x=>x.change24h<0).slice(0,6)
  host.replaceChildren(...(gain.length?[movers(t('涨幅榜'),gain)]:[]),...(loss.length?[movers(t('跌幅榜'),loss)]:[]));return
 }
 const head=el('div',undefined,'mm-panel-head'),title=el('h2');title.append(iconLabel(e,e.ticker,24))
 const close=el('button','×','mm-close');close.type='button';close.setAttribute('aria-label',t('关闭弹窗'));close.onclick=dismiss
 head.append(title,close)
 const out=[head,el('small',venue(e)+' · '+t('Perpetuals')+' · '+categoryNames[e.category],'muted'),fact(t('标记价格'),price(e.mark)),fact(t('24小时涨跌'),signed(e.change24h),direction(e.change24h)),fact(t('24小时成交额'),money(e.volume)),fact(t('未平仓量'),money(openInterestUsd(e))),fact(t('资金费率'),funding(e))]
 const box=el('section',undefined,'mm-wallets');box.append(el('h3',t('研究钱包持仓')))
 const w=wallets?.markets.get(e.coin)
 if(!wallets)box.append(el('p',t('钱包持仓数据暂不可用。'),'muted'))
 else if(!w)box.append(el('p',t('观察的公开钱包没有该市场持仓。'),'muted'))
 else box.append(fact(t('多头'),w.long+' · '+money(w.longUsd)),fact(t('空头'),w.short+' · '+money(w.shortUsd)))
 if(wallets)box.append(el('small',tr`${wallets.universe} 个公开钱包 · 快照 ${clock(wallets.at)} · 不是交易建议`,'muted'))
 out.push(box)
 const buttons=el('div',undefined,'mm-actions');buttons.append(action(t('打开图表'),chartLink(e.coin),'map_chart',true))
 if(w)buttons.append(action(t('看这些钱包'),walletLink(e.coin),'map_wallets'))
 buttons.append(action(t('交易'),tradeLink(e.coin),'map_trade'));out.push(buttons)
 if(e.alternates.length){const other=el('section',undefined,'mm-alternates');other.append(el('h3',t('其他场所的同名市场')));for(const a of e.alternates){const link=el('a',a.dex?a.dex.toUpperCase():'Hyperliquid');link.href=chartLink(a.coin);link.onclick=()=>recordGrowth('map_chart');const r=el('div',undefined,'mm-fact');r.append(link,el('span',signed(a.change24h)+' · '+money(a.volume)));other.append(r)}out.push(other)}
 // Keep keyboard focus when live values refresh the panel.
 const active=host.contains(document.activeElement)?[...host.querySelectorAll('a,button')].indexOf(document.activeElement):-1
 host.replaceChildren(...out);if(active>=0)host.querySelectorAll('a,button')[active]?.focus({preventScroll:true})
}
let opener=null
function choose(coin,from){opener=from??null;selected=coin;recordGrowth('map_tile');mark();renderPanel();if(phone.matches)$('mm-panel').querySelector('.mm-close')?.focus({preventScroll:true})}
function dismiss(){selected=null;mark();renderPanel();if(opener?.isConnected)opener.focus({preventScroll:true});opener=null}
function mark(){for(const [coin,n] of tiles)n.setAttribute('aria-pressed',String(coin===selected));for(const n of document.querySelectorAll('.mm-row'))n.setAttribute('aria-pressed',String(n.dataset.coin===selected))}
function refresh(){
 allRows=selectMarkets(entries);rows=view.category==='all'?allRows:allRows.filter(e=>e.category===view.category)
 for(const b of $('mm-category').children)b.hidden=b.dataset.value!=='all'&&b.dataset.value!==view.category&&entries.length>0&&!allRows.some(e=>e.category===b.dataset.value)
 $('mm-empty').hidden=!receivedAt||rows.length>0
 renderStatus();renderBreadth();renderMap();renderList();renderPanel()
}
const feed=createMarketFeed({onUpdate:data=>{entries=data.entries;receivedAt=data.at;refresh()},onState:state=>{feedState=state;renderStatus()}})
let walletTimer=null
async function loadWallets(){
 clearTimeout(walletTimer);walletTimer=setTimeout(()=>void loadWallets(),300000)
 if(document.hidden)return
 try{
  const read=async(path,cache)=>{const r=await fetch('/wallet-research/live/compact/'+path,{cache,signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
  const digest=(await read('manifest.json','no-cache'))?.summary?.['wallet-markets']
  if(typeof digest!=='string'||!/^[a-f0-9]{64}$/.test(digest))throw Error('unavailable')
  wallets=readWalletMarkets(await read('blobs/'+digest+'.json','force-cache'))
 }catch{if(wallets&&Date.now()-wallets.at>7200000)wallets=null}
 if(selected)renderPanel()
}
paintShades();mountControls();refresh();feed.start();void loadWallets();recordGrowth('map_open')
let resizing=0
new ResizeObserver(()=>{cancelAnimationFrame(resizing);resizing=requestAnimationFrame(renderMap)}).observe($('mm-map'))
phone.addEventListener('change',refresh)
new MutationObserver(()=>{paintShades();renderMap()}).observe(document.body,{attributes:true,attributeFilter:['class']})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!wallets)void loadWallets()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected&&!document.querySelector('dialog[open]'))dismiss()})

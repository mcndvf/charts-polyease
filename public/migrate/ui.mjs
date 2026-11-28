import {historyDepths} from '../history-archive.mjs'
import {migrationUsage} from './usage.mjs'
import {migrationDraftKey,previewTradingViewWatchlist,migrationCore,migrationIndicator} from './core.mjs'
import {intervals,market} from '../market.mjs'
import {CHART_TYPES,chartSpec} from '../chart-types.mjs'
import {allowedShape} from '../multilayout.mjs'
import {t} from '../i18n/runtime.mjs'
import {prepareMigrationPine,verifyMigrationPine,migrationPineError} from './pine.mjs'
import {migrationAlert,migrationAlertKey} from './alerts.mjs'
import {indicatorDefinitions} from '../indicators.mjs'
const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node}
const button=text=>{const b=el('button',t(text));b.type='button';return b}
const field=(title,input)=>{const l=el('label',t(title)+' ');l.append(input);return l}
const select=(options,value)=>{const s=el('select');for(const [key,label] of options)s.add(new Option(label,key));if(options.some(([key])=>key===value))s.value=value;return s}
const message=e=>t(({invalid_watchlist:'自选列表格式无效',watchlist_too_large:'每次最多导入1000个标的',invalid_migration_layout:'迁移布局无效',invalid_migration_pane:'图表配置无效',invalid_migration_name:'请输入名称',migration_name_exists:'已存在同名布局，请更换名称',migration_layout_limit:'已达到保存数量上限',workspace_too_large:'工作区容量不足',invalid_workspace:'工作区配置无效',storage_failed:'无法保存到此浏览器'})[e.message]??'迁移未完成，请重试')
export function mountTradingViewMigration({loadCatalog,saveLayout,openLayout,history,theme,currentMarket,currentPeriod,entry='overview',storage=localStorage}){
 const root=el('div'),help=el('p',t('导入 TradingView 自选列表，恢复图表配置，并保存为独立布局。不会覆盖当前工作区。'))
 root.className='tv-migration';root.dataset.entry=entry;migrationUsage('started','open',{once:true})
 const raw=el('textarea');raw.rows=5;raw.maxLength=65536;raw.placeholder='HYPERLIQUID:BTCUSD.P,BINANCE:BTCUSDT'
 const useCurrent=button('使用当前图表标的');const file=el('input');file.type='file';file.accept='.txt,.csv,text/plain,text/csv'
 const guide=el('a',t('导出自选列表'));guide.href='https://www.tradingview.com/support/solutions/43000487233-how-to-import-or-export-a-watchlist/';guide.target='_blank';guide.rel='noopener noreferrer'
 const name=el('input');name.maxLength=64;name.value='TradingView Migration'
 const count=select(Array.from({length:16},(_,i)=>[String(i+1),String(i+1)]),'1')
 const shapes=['grid','horizontal','vertical','main-left','main-top']
 const shapeLabels={'grid':'网格','horizontal':'横向','vertical':'纵向','main-left':'主图在左','main-top':'主图在上'}
 const shape=select([['grid',t('网格')]],'grid'),themeChoice=select([['dark',t('夜间模式')],['light',t('日间模式')]],theme),syncControls=Object.fromEntries(['syncSymbol','syncPeriod','syncCursor','syncRange','syncDrawings'].map(k=>{const c=el('input');c.type='checkbox';return [k,c]}))
 const preview=button('预览映射'),save=button('保存为独立布局'),clear=button('清除迁移草稿')
 save.disabled=true
 const status=el('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite')
 const results=el('div'),panes=el('div'),extensions=el('div'),report=el('div');panes.className='tv-migration-panes'
 let mapped=[],catalog=[],unmappedCount=0,duplicateCount=0,paneDrafts=[],ready=false,request=0,busy=false,scriptDrafts=[],alertDrafts=[],lastReport=null,pineBusy=false
 try{const d=JSON.parse(storage.getItem(migrationDraftKey)||'null');if(d&&typeof d.raw==='string'&&d.raw.length<=65536){raw.value=d.raw;name.value=typeof d.name==='string'?d.name.slice(0,64):name.value;if(Number.isInteger(d.count)&&d.count>=1&&d.count<=16)count.value=String(d.count);paneDrafts=Array.isArray(d.panes)?d.panes.slice(0,16):[];shape.dataset.preferred=shapes.includes(d.shape)?d.shape:'grid';scriptDrafts=Array.isArray(d.scripts)?d.scripts.slice(0,128):[];alertDrafts=Array.isArray(d.alerts)?d.alerts.slice(0,32):[];lastReport=d.report??null;if(['dark','light'].includes(d.theme))themeChoice.value=d.theme;for(const [k,c] of Object.entries(syncControls))c.checked=d.sync?.[k]===true}}catch{}
 if(entry==='pine'&&!raw.value&&!paneDrafts.length&&!scriptDrafts.length&&!alertDrafts.length&&!lastReport&&currentMarket){raw.value=market(currentMarket).id;paneDrafts=[{coin:currentMarket,period:intervals[currentPeriod]?currentPeriod:'1h'}]}
 function remember(){try{storage.setItem(migrationDraftKey,JSON.stringify({raw:raw.value,name:name.value,count:Number(count.value),shape:shape.value,panes:paneDrafts,theme:themeChoice.value,sync:Object.fromEntries(Object.entries(syncControls).map(([k,c])=>[k,c.checked])),scripts:scriptDrafts,alerts:alertDrafts,report:lastReport}));return true}catch{status.textContent=t('无法保存到此浏览器');return false}}
 function setShapes(){const selected=shape.dataset.preferred??shape.value;delete shape.dataset.preferred;shape.replaceChildren(...shapes.filter(s=>allowedShape(Number(count.value),s)).map(s=>new Option(t(shapeLabels[s]),s)));if([...shape.options].some(o=>o.value===selected))shape.value=selected}
 function renderPanes(){
  panes.replaceChildren()
  if(!mapped.length){save.disabled=true;return}
  const opts=mapped.map(x=>[x.coin,market(x.coin).id])
  for(let i=0;i<Number(count.value);i++){
   const d=paneDrafts[i]??{},coin=select(opts,d.coin??mapped[i%mapped.length].coin),period=select(Object.keys(intervals).map(k=>[k,k]),d.period??'1h'),type=select(Object.entries(CHART_TYPES).map(([k,label])=>[k,t(label)]),d.type??chartSpec().type)
   const group=select(['none','A','B','C','D'].map(g=>[g,g==='none'?t('独立'):g]),d.syncGroup??'none');const row=el('fieldset');row.append(el('legend',String(i+1)),field('标的',coin),field('周期',period),field('图表类型',type),field('联动组',group));panes.append(row)
   const update=()=>{paneDrafts[i]={...paneDrafts[i],coin:coin.value,period:period.value,type:type.value,syncGroup:group.value};remember();renderExtensions()}
   for(const input of [coin,period,type,group])input.onchange=update
   paneDrafts[i]={...d,coin:coin.value,period:period.value,type:type.value,syncGroup:group.value}
  }
  save.disabled=!ready||busy||pineBusy;renderExtensions()
 }
 function invalidate(){request++;ready=false;busy=false;save.disabled=true;preview.disabled=false;mapped=[];results.replaceChildren();panes.replaceChildren();extensions.replaceChildren();remember()}
 useCurrent.onclick=()=>{if(currentMarket){raw.value=market(currentMarket).id;invalidate();preview.click()}};useCurrent.disabled=!currentMarket;raw.oninput=invalidate;name.oninput=remember;count.onchange=()=>{setShapes();renderPanes();remember()};shape.onchange=remember;themeChoice.onchange=remember;for(const c of Object.values(syncControls))c.onchange=remember
 file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;if(f.size>65536){status.textContent=t('导入文件上限为64 KB');return}try{raw.value=await f.text();invalidate()}catch{status.textContent=t('无法读取标的文件')}}
 preview.onclick=async()=>{
  const id=++request;ready=false;busy=true;preview.disabled=true;save.disabled=true;results.replaceChildren();panes.replaceChildren();status.textContent=t('正在验证市场目录…')
  try{
   catalog=await loadCatalog();if(id!==request)return
   const r=previewTradingViewWatchlist(raw.value,catalog);mapped=r.mapped;unmappedCount=r.unsupported.length;duplicateCount=r.duplicates.length;ready=true
   for(const [label,rows] of [['已匹配',r.mapped],['不支持',r.unsupported],['重复项',r.duplicates]]){
    const details=el('details');details.open=label!=='重复项'&&rows.length>0;details.append(el('summary',t(label)+' · '+rows.length))
    const list=el('ul');for(const item of rows)list.append(el('li',item.input+(item.coin?' → '+market(item.coin).id:'')));details.append(list);results.append(details)
   }
   status.textContent=mapped.length?t('请确认图表配置。未匹配品种不会导入。'):t('没有已验证的可导入市场')
   remember()
  }catch(e){if(id===request)status.textContent=message(e)}
  finally{if(id===request){busy=false;preview.disabled=false;renderPanes()}}
 }
 save.onclick=()=>{
  try{
   if(!ready||busy||pineBusy||!mapped.length)return
   const core=migrationCore({watch:mapped.map(x=>x.coin),panes:paneDrafts.slice(0,Number(count.value)).map((p,i)=>({coin:p.coin,period:p.period,chart:{...chartSpec(),type:p.type},syncGroup:p.syncGroup??'none',indicators:p.indicators??[],pine:scriptDrafts.filter(d=>d.pane===i&&verifiedFor(d,p)).map(d=>d.setting)})),shape:shape.value,theme:themeChoice.value,sync:Object.fromEntries(Object.entries(syncControls).map(([k,c])=>[k,c.checked]))})
   const nextReport={name:name.value,watch:mapped.length,unsupported:unmappedCount,duplicates:duplicateCount,layout:core.layout,indicators:core.panes.reduce((n,p)=>n+p.indicators.length,0),scripts:scriptDrafts.map(d=>({name:d.name,status:verifiedFor(d,paneDrafts[d.pane])&&d.pane<core.layout?'verified':'pending',category:d.category??null})),alerts:alertDrafts.length}
   saveLayout(name.value,core);lastReport=nextReport;migrationUsage('watchlist','import');migrationUsage('layout','save');migrationUsage('completed','success');status.textContent=t('已保存独立布局。请在具名布局中打开；原工作区未修改。');save.disabled=true;ready=false;remember();renderReport()
  }catch(e){status.textContent=message(e)}
 }
 clear.onclick=()=>{if(!confirm(t('清除迁移草稿？已保存布局不会删除。')))return;raw.value='';name.value='TradingView Migration';count.value='1';paneDrafts=[];scriptDrafts=[];alertDrafts=[];lastReport=null;setShapes();invalidate();renderReport();try{storage.removeItem(migrationDraftKey)}catch{};status.textContent=t('迁移草稿已清除')}
 function verifiedFor(d,p){return !!p&&d.status==='verified'&&d.setting&&d.verifiedCoin===p.coin&&d.verifiedPeriod===p.period}
 function renderReport(){
  report.replaceChildren();if(!lastReport)return
  report.append(el('h3',t('迁移报告')),el('p',lastReport.name+' · '+t('自选列表')+' '+lastReport.watch+' · '+t('布局')+' '+lastReport.layout+' · '+t('指标')+' '+lastReport.indicators))
  for(const d of lastReport.scripts??[])report.append(el('p',d.name+' · '+t(d.status==='verified'?'历史执行已验证':'待处理')+(d.category?' · '+d.category:'')))
  report.append(el('p',t('不支持')+' '+(lastReport.unsupported??0)+' · '+t('重复项')+' '+(lastReport.duplicates??0)),el('p',t('提醒草稿')+' '+lastReport.alerts))
  const a=el('a',t('跨设备保存工作区'));a.href='/account/';report.append(a)
  if(openLayout){const open=button('打开迁移布局');open.onclick=async()=>{if(!confirm(t('打开迁移布局前将另存当前工作区，继续？')))return;open.disabled=true;try{await openLayout(lastReport.name);migrationUsage('workspace','use')}catch(e){status.textContent=message(e);open.disabled=false}};report.append(open)}
 }
 function renderExtensions(){
  extensions.replaceChildren();if(!mapped.length)return
  const paneOptions=Array.from({length:Number(count.value)},(_,i)=>[String(i),String(i+1)])
  const indicatorBox=el('details');indicatorBox.append(el('summary',t('恢复指标与参数')))
  const ip=select(paneOptions,'0'),ind=select(Object.keys(indicatorDefinitions).map(k=>[k,k]),'EMA'),params=el('input');params.placeholder='20, 50';const place=select([['auto',t('自动')],['main',t('主图')],['separate',t('副图')]],'auto'),addInd=button('添加指标'),indList=el('div')
  function showIndicators(){indList.replaceChildren();for(const [i,p] of paneDrafts.slice(0,Number(count.value)).entries())for(const [j,x] of (p.indicators??[]).entries()){const r=el('p',String(i+1)+' · '+x.name+' ('+x.calcParams.join(', ')+') '),b=button('删除');b.onclick=()=>{p.indicators.splice(j,1);remember();showIndicators()};r.append(b);indList.append(r)}}
  addInd.onclick=()=>{try{const p=paneDrafts[Number(ip.value)],v=params.value.trim()?params.value.split(',').map(x=>Number(x.trim())):undefined;if((p.indicators??[]).length>=39)throw Error('Indicator limit');p.indicators=[...(p.indicators??[]),migrationIndicator(ind.value,v,place.value)];remember();showIndicators()}catch(e){status.textContent=e.message}}
  indicatorBox.append(field('图表',ip),field('指标',ind),field('参数',params),field('显示位置',place),addInd,indList);showIndicators()
  const pineBox=el('details');pineBox.open=entry==='pine';pineBox.append(el('summary',t('Pine 指标迁移')))
  const target=select(paneOptions,'0'),scriptName=el('input');scriptName.maxLength=64
  const source=el('textarea');source.rows=7;source.maxLength=65536;source.placeholder='//@version=6'
  const scriptFile=el('input');scriptFile.type='file';scriptFile.accept='.pine,.txt,text/plain'
  scriptFile.onchange=async()=>{const f=scriptFile.files[0];if(!f)return;if(f.size>65536){status.textContent=t('导入文件上限为64 KB');return}source.value=await f.text();if(!scriptName.value)scriptName.value=f.name.slice(0,64)}
  const libs=el('textarea');libs.rows=2;libs.maxLength=40000;libs.placeholder='[]'
  const tick=el('input');tick.type='number';tick.step='any';tick.min='0'
  const mode=select([['auto',t('自动')],['indicator','Indicator'],['strategy','Strategy'],['advanced-strategy','Advanced Strategy'],['resin-history','Resin History']],'auto'),depth=select(historyDepths.map(n=>[String(n),String(n)]),'1000'),pinePlace=select([['auto',t('自动')],['main',t('主图')],['separate',t('副图')]],'auto')
  const run=button('检查并运行'),storeDraft=button('保存脚本草稿'),scripts=el('div')
  function showScripts(){scripts.replaceChildren();for(const [i,d] of scriptDrafts.entries()){const p=paneDrafts[d.pane],valid=verifiedFor(d,p),r=el('div');r.append(el('p',String(d.pane+1)+' · '+d.name+' · '+t(valid?'历史执行已验证':'待处理')+(d.category?' · '+d.category:'')+(valid?' · '+d.summary.count+'/'+(d.depth??d.summary.count)+' '+t('根 K 线')+' · '+d.setting.mode:'')),el('p',d.error??''));const edit=button('编辑'),remove=button('删除');edit.onclick=()=>{target.value=String(d.pane);scriptName.value=d.name;source.value=d.original;libs.value=JSON.stringify(d.libraries??[]);tick.value=d.tickSize??'';mode.value=d.mode??'auto';depth.value=String(d.depth??1000);pinePlace.value=d.placement??'auto';pineBox.open=true};remove.onclick=()=>{if(pineBusy)return;scriptDrafts.splice(i,1);remember();showScripts()};for(const m of d.marketMappings??[])r.append(el('p',m.input+' → '+m.target));r.append(edit,remove);scripts.append(r)}}
  function getDraft(){const pane=Number(target.value),name=scriptName.value.trim(),original=source.value;if(!name||!original.trim())throw Error(t('请输入名称及 Pine 源码'));const libraries=libs.value.trim()?JSON.parse(libs.value):[];if(!Array.isArray(libraries))throw Error('Pine library JSON invalid');return {pane,name,original,libraries,...(tick.value?{tickSize:Number(tick.value)}:{}),mode:mode.value,depth:Number(depth.value),placement:pinePlace.value,status:'pending'}}
  function upsert(d){const i=scriptDrafts.findIndex(x=>x.pane===d.pane&&x.name===d.name);if(i>=0)scriptDrafts[i]=d;else{if(scriptDrafts.filter(x=>x.pane===d.pane).length>=8)throw Error(t('每图最多8个脚本'));scriptDrafts.push(d)}remember();showScripts()}
  storeDraft.onclick=()=>{if(pineBusy)return;try{upsert(getDraft());status.textContent=t('Pine 已保存')}catch(e){status.textContent=e.message}}
  run.onclick=async()=>{if(pineBusy)return;let d,id;try{
   d=getDraft();upsert(d);migrationUsage('pine','attempt');pineBusy=true;run.disabled=true;save.disabled=true;storeDraft.disabled=true;const p={...paneDrafts[d.pane]};id=request
   status.textContent=t('Pine 隔离执行中')
   const metadata=catalog.find(x=>x.coin===p.coin),prepared=await prepareMigrationPine({...d,catalog,tickSize:d.tickSize??metadata?.tickSize})
   const summary=await verifyMigrationPine({setting:prepared.setting,coin:p.coin,period:p.period,known:new Set(catalog.map(x=>x.coin)),history,depth:d.depth})
   if(id!==request)return
   upsert({...d,...prepared,status:'verified',verifiedCoin:p.coin,verifiedPeriod:p.period,summary});migrationUsage('pine','success');status.textContent=t('历史执行已验证')
  }catch(e){if(d&&id===request){upsert({...d,status:'failed',category:e.category??migrationPineError(e),error:e.message});migrationUsage('pine','failure',{error:e.category??migrationPineError(e)})}status.textContent=e.message}
  finally{pineBusy=false;run.disabled=false;storeDraft.disabled=false;save.disabled=!ready||busy}}
  pineBox.append(field('图表',target),field('名称',scriptName),field('导入文件',scriptFile),field('Pine 源码',source),field('运行方式',mode),field('历史长度',depth),field('显示位置',pinePlace),field('Pine 库源码包',libs),field('最小报价单位',tick),run,storeDraft,scripts);showScripts()
  const alertBox=el('details');alertBox.append(el('summary',t('恢复交易提醒')))
  const ap=select(paneOptions,'0'),kind=select([['price',t('价格提醒')],['rsi','RSI'],['pine','Pine']],'price'),op=select([['gt','>'],['gte','≥'],['lt','<'],['lte','≤'],['crossUp',t('上穿')],['crossDown',t('下穿')]],'gte'),value=el('input'),length=el('input'),alertSource=el('textarea'),alertTitle=el('input'),engine=select([['mit','MIT'],['resin','Resin']],'mit'),lookback=el('input')
  value.type='number';value.step='any';length.type='number';length.value='14';lookback.type='number';lookback.value='100';alertSource.rows=4
  const stage=button('保存提醒草稿'),alertList=el('div')
  function showAlerts(){alertList.replaceChildren();for(const [i,d] of alertDrafts.entries()){const r=el('p',d.coin+' · '+d.expression.op+' · '+d.policy.period+' '),a=el('a',t('打开提醒编辑器')),remove=button('删除');a.href='/v3/#tradingview-migration-alert';a.target='_blank';a.rel='noopener';a.onclick=()=>{try{storage.setItem(migrationAlertKey,JSON.stringify(d))}catch(e){status.textContent=e.message;return false}};remove.onclick=()=>{alertDrafts.splice(i,1);remember();showAlerts()};r.append(a,remove);alertList.append(r)}}
  stage.onclick=()=>{try{const p=paneDrafts[Number(ap.value)];if(alertDrafts.length>=32)throw Error('Alert draft limit');if(kind.value!=='pine'&&!value.value.trim())throw Error(t('请输入阈值'));const d=migrationAlert({coin:p.coin,period:p.period,kind:kind.value,op:op.value,value:Number(value.value),params:Number(length.value),source:alertSource.value,title:alertTitle.value,engine:engine.value,lookback:Number(lookback.value)});alertDrafts.push(d);remember();showAlerts();migrationUsage('alert','save')}catch(e){status.textContent=e.message}}
  alertBox.append(field('图表',ap),field('提醒类型',kind),field('条件',op),field('阈值',value),field('RSI 周期',length),field('Pine 源码',alertSource),field('提醒名称',alertTitle),field('运行方式',engine),field('历史长度',lookback),stage,alertList);showAlerts()
  extensions.append(indicatorBox,pineBox,alertBox,el('p',t('绘图和趋势线请在打开迁移布局后使用现有绘图工具重建。')))
 }
 setShapes()
 root.append(help,guide,field('导入文件',file),field('自选列表',raw),useCurrent,preview,results,field('名称',name),field('布局',count),field('布局样式',shape),field('主题',themeChoice),...Object.entries({'syncSymbol':'标的联动','syncPeriod':'周期联动','syncCursor':'光标联动','syncRange':'范围联动','syncDrawings':'绘图联动'}).map(([k,label])=>field(label,syncControls[k])),panes,extensions,save,clear,status,report);renderReport()
 return root
}

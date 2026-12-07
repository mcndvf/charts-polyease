import {installModalPolicy,modalHeading,dismissModal,askModal} from '../modal-policy.mjs'
import {searchMarkets} from '../market-catalog.mjs'
import {confirmPineMarkets} from '../pine/import-compat.mjs'
import {historyDepths} from '../history-archive.mjs'
import {migrationUsage,migrationFailure} from './usage.mjs'
import {migrationDraftKey,previewTradingViewWatchlist,migrationCore,readMigrationPackage,migrationPackagePane,migrationTokens,migrationCandidates,migrationProvider,migrationMarketError,migrationIndicatorItem,migrationTemplate} from './core.mjs'
import {intervals,market,isSpotMarket} from '../market.mjs'
import {CHART_TYPES,chartSpec} from '../chart-types.mjs'
import {allowedShape} from '../multilayout.mjs'
import {t,locale} from '../i18n/runtime.mjs'
import {firstVisitText} from '../first-visit-copy.mjs'
import {prepareMigrationPine,verifyMigrationPine,migrationPineError,preparePineSource,pineLiteralSymbols} from './pine.mjs'
import {migrationAlert,migrationAlertKey,packageMigrationAlert,migrationScanner,alertCoins} from './alerts.mjs'
import {validIndicatorTemplate,workspaceJSON} from '../workspace.mjs'
import {indicatorDefinitions} from '../indicators.mjs'
import {setupHref} from '../traditional/search-entry.mjs'
import {nameMapping,mappedName,mappingChoiceKey,migrationPeriod,periodChoiceKey} from './name-map.mjs'
const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node}
const button=text=>{const b=el('button',t(text));b.type='button';return b}
const field=(title,input)=>{const l=el('label',t(title)+' ');l.append(input);return l}
const select=(options,value)=>{const s=el('select');for(const [key,label] of options)s.add(new Option(label,key));if(options.some(([key])=>key===value))s.value=value;return s}
const message=e=>t(({invalid_watchlist:'自选列表格式无效',watchlist_too_large:'每次最多导入1000个标的',invalid_migration_layout:'迁移布局无效',invalid_migration_pane:'图表配置无效',invalid_migration_name:'请输入名称',migration_name_exists:'已存在同名布局，请更换名称',migration_layout_limit:'已达到保存数量上限',workspace_too_large:'工作区容量不足',invalid_workspace:'工作区配置无效',storage_failed:'无法保存到此浏览器',revision_conflict:'账户工作区已在其他设备更新。本次未替换任何设置，请重新确认迁移。',invalid_migration_report:'迁移报告格式无效',payload_too_large:'工作区容量不足'})[e.message]??'迁移未完成，请重试')
export function mountTradingViewMigration({loadCatalog,replaceWorkspace,afterReplace,syncReport,verifyAlert,capabilities={},identity,history,theme,currentMarket,currentPeriod,entry='overview',storage=localStorage,onLogin=null,applyLocal=null,initialDraft=null}){
 // A guest can keep the migrated layout on this device; alerts and cloud sync still need an account.
 const guestLocal=!!(onLogin&&applyLocal)
 const draftKey=migrationDraftKey+':'+identity
 const root=el('div'),help=el('p',t('导入 → 检查 → 确认。完成后自动打开新工作区，无需手动加载或同步。'))
 root.className='tv-migration';root.dataset.entry=entry;if(onLogin)root.dataset.guest='true';migrationUsage('started','open',{once:true})
 const raw=el('textarea');raw.rows=5;raw.maxLength=65536;raw.placeholder='HYPERLIQUID:BTCUSD.P,BINANCE:BTCUSDT'
 const useCurrent=button('使用当前图表标的');const file=el('input');file.type='file';file.accept='.json,application/json'
 const watchFile=el('input');watchFile.type='file';watchFile.accept='.txt,.csv,text/plain,text/csv'
 const packageText=el('textarea');packageText.rows=5;packageText.maxLength=512*1024;packageText.placeholder='{"format":"charts-tradingview-migration.v1", …}'
 const importPackage=button('检查组合设置');importPackage.className='primary'
 const guide=el('a',t('导出自选列表'));guide.href='https://www.tradingview.com/support/solutions/43000487233-how-to-import-or-export-a-watchlist/';guide.target='_blank';guide.rel='noopener noreferrer';guide.textContent=t('TradingView 自选列表导出教程')
 const how=el('a',t('查看迁移帮助'));how.href='/'+locale+'/help/#q7';how.target='_blank';how.rel='noopener noreferrer'
 const sample=el('a',t('下载组合文件示例'));sample.href='/migrate/example.json';sample.download='CHATS-workspace-example.json';sample.rel='noopener noreferrer'
 const name=el('input');name.maxLength=64;name.value='TradingView Migration'
 const count=select(Array.from({length:16},(_,i)=>[String(i+1),String(i+1)]),'1')
 const shapes=['grid','horizontal','vertical','main-left','main-top']
 const shapeLabels={'grid':'网格','horizontal':'横向','vertical':'纵向','main-left':'主图在左','main-top':'主图在上'}
 const shape=select([['grid',t('网格')]],'grid'),themeChoice=select([['dark',t('夜间模式')],['light',t('日间模式')]],theme),syncControls=Object.fromEntries(['syncSymbol','syncPeriod','syncCursor','syncRange','syncDrawings'].map(k=>{const c=el('input');c.type='checkbox';return [k,c]}))
 const preview=button('预览映射'),save=button(guestLocal?firstVisitText('guestApply',locale):onLogin?'登录账户':'完成迁移'),clear=button('清除迁移草稿')
 save.disabled=true
 const status=el('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite')
 const results=el('div'),panes=el('div'),extensions=el('div'),report=el('div');panes.className='tv-migration-panes'
 let mapped=[],catalog=[],unmappedCount=0,unmapped=[],duplicateCount=0,paneDrafts=[],ready=false,request=0,busy=false,scriptDrafts=[],alertDrafts=[],lastReport=null,pineBusy=false,failedItems=[],lastFailure=null,packageDraft=null,packageOriginal=null,packageOmissions=[],packageGeometry=null,packageGroups=null,committing=false,manualInput=false,pendingRender=null,selections={},substitutions=[],catalogFailed=[],retryCatalog=false,nameDecisions={}
 try{const d=initialDraft??JSON.parse(storage.getItem(draftKey)||'null');if(d&&(!d.owner||d.owner===identity)&&typeof d.raw==='string'&&d.raw.length<=65536){raw.value=d.raw;name.value=typeof d.name==='string'?d.name.slice(0,64):name.value;if(Number.isInteger(d.count)&&d.count>=1&&d.count<=16)count.value=String(d.count);paneDrafts=Array.isArray(d.panes)?d.panes.slice(0,16):[];shape.dataset.preferred=shapes.includes(d.shape)?d.shape:'grid';scriptDrafts=Array.isArray(d.scripts)?d.scripts.slice(0,128):[];alertDrafts=Array.isArray(d.alerts)?d.alerts.slice(0,50):[];selections=d.selections&&typeof d.selections==='object'&&!Array.isArray(d.selections)?d.selections:{};nameDecisions=d.nameDecisions&&typeof d.nameDecisions==='object'&&!Array.isArray(d.nameDecisions)?d.nameDecisions:{};lastReport=d.report??null;pendingRender=d.pendingRender??null;packageDraft=d.packageDraft??null;packageOriginal=d.packageOriginal??null;packageOmissions=d.packageOmissions??[];packageGeometry=d.packageGeometry??null;packageGroups=d.packageGroups??null;lastFailure=typeof d.lastFailure==='string'?d.lastFailure:null;failedItems=Array.isArray(d.failedItems)?d.failedItems:[];if(['dark','light'].includes(d.theme))themeChoice.value=d.theme;for(const [k,c] of Object.entries(syncControls))c.checked=d.sync?.[k]===true}}catch{}
 // Cloud reports are authoritative for the latest committed migration. Keep unrelated drafts local.
 const cloudReport=capabilities.migration?.report
 if(cloudReport){
  if(pendingRender?.id!==cloudReport.id||cloudReport.restoreStatus!=='pending')pendingRender=null
  if(!pendingRender)lastReport=cloudReport
  else if(lastReport?.id!==cloudReport.id){lastReport=cloudReport}
 }else if(lastReport?.id){lastReport=null;pendingRender=null}
 if(entry==='pine'&&!raw.value&&!paneDrafts.length&&!scriptDrafts.length&&!alertDrafts.length&&!lastReport&&currentMarket){raw.value=market(currentMarket).id;paneDrafts=[{coin:currentMarket,period:intervals[currentPeriod]?currentPeriod:'1h'}]}
 function remember(){try{storage.setItem(draftKey,JSON.stringify({owner:identity,selections,nameDecisions,packageDraft,packageOriginal,packageOmissions,packageGeometry,packageGroups,raw:raw.value,name:name.value,count:Number(count.value),shape:shape.value,panes:paneDrafts,theme:themeChoice.value,sync:Object.fromEntries(Object.entries(syncControls).map(([k,c])=>[k,c.checked])),scripts:scriptDrafts,alerts:alertDrafts,failedItems,report:lastReport,pendingRender,lastFailure}));return true}catch{status.textContent=t('无法保存到此浏览器');return false}}
 function setShapes(){const selected=shape.dataset.preferred??shape.value;delete shape.dataset.preferred;shape.replaceChildren(...shapes.filter(s=>allowedShape(Number(count.value),s)).map(s=>new Option(t(shapeLabels[s]),s)));if([...shape.options].some(o=>o.value===selected))shape.value=selected}
 function renderPanes(){
  panes.replaceChildren()
  if(!mapped.length){save.disabled=true;return}
  const opts=mapped.map(x=>[x.coin,market(x.coin).id])
  for(let i=0;i<Number(count.value);i++){
   const d=paneDrafts[i]??{},coin=select(opts,d.coin??mapped[i%mapped.length].coin),period=select([...Object.keys(intervals).map(k=>[k,k]),...(d.customMinutes?[['custom',d.customMinutes+'m']]:[])],d.customMinutes?'custom':d.period??'1h'),type=select(Object.entries(CHART_TYPES).map(([k,label])=>[k,t(label)]),d.type??chartSpec().type)
   const group=select(['none','A','B','C','D'].map(g=>[g,g==='none'?t('独立'):g]),d.syncGroup??'none');const row=el('fieldset');row.append(el('legend',String(i+1)),field('标的',coin),field('周期',period),field('图表类型',type),field('联动组',group));panes.append(row)
   const update=()=>{request++;const next={...paneDrafts[i],coin:coin.value,period:period.value==='custom'?'1m':period.value,type:type.value,chart:{...chartSpec(d.chart),type:type.value},syncGroup:group.value};if(period.value!=='custom')delete next.customMinutes;paneDrafts[i]=next;remember();renderExtensions()}
   for(const input of [coin,period,type,group])input.onchange=update
   paneDrafts[i]={...d,coin:coin.value,period:period.value==='custom'?'1m':period.value,type:type.value,syncGroup:group.value};if(period.value!=='custom')delete paneDrafts[i].customMinutes
  }
  save.disabled=!ready||busy||pineBusy;renderExtensions()
 }
 function invalidate(){request++;ready=false;busy=false;save.disabled=!raw.value.trim();preview.disabled=false;mapped=[];results.replaceChildren();panes.replaceChildren();extensions.replaceChildren();remember()}
 useCurrent.onclick=()=>{if(currentMarket){raw.value=market(currentMarket).id;selections={};nameDecisions={};manualInput=true;invalidate();preview.click()}};useCurrent.disabled=!currentMarket;raw.oninput=()=>{packageDraft=null;packageOriginal=null;selections={};nameDecisions={};manualInput=true;invalidate()};name.oninput=remember;count.onchange=()=>{request++;packageGeometry=null;setShapes();renderPanes();remember()};shape.onchange=()=>{packageGeometry=null;remember()};themeChoice.onchange=remember;for(const c of Object.values(syncControls))c.onchange=remember
 async function loadPackage(text){
  if(new TextEncoder().encode(text).length>512*1024)throw Error('invalid_migration_package')
  const pack=readMigrationPackage(text),symbols=[...new Set([...pack.watchlist,...pack.panes.map(p=>p.symbol),...(pack.alerts??[]).flatMap(a=>a?.symbols??(a?.symbol?[a.symbol]:[]))])].join(',')
  if(new TextEncoder().encode(symbols).length>65536)throw Error('invalid_migration_package')
  selections={};nameDecisions={};manualInput=false;migrationUsage('input_package','import')
  packageDraft=pack;packageOriginal=pack;packageOmissions=[];packageGeometry=pack.geometry??null;packageGroups=pack.syncGroups??null;paneDrafts=[];scriptDrafts=[];alertDrafts=[];failedItems=[]
  raw.value=symbols;count.value=String(pack.panes.length);shape.dataset.preferred=pack.shape??'grid';setShapes();themeChoice.value=pack.theme
  for(const [k,c] of Object.entries(syncControls))c.checked=pack.sync?.[k]===true
  invalidate();await preview.onclick()
 }
 function fileError(){status.textContent=t('迁移文件格式无效');migrationUsage('input_file','failure',{error:'invalid_file'})}
 file.onchange=async()=>{const f=file.files[0];file.value='';if(!f||busy||pineBusy||committing)return;try{if(f.size>512*1024)throw Error('invalid_migration_package');await loadPackage(await f.text())}catch{fileError()}}
 importPackage.onclick=async()=>{if(busy||pineBusy||committing)return;try{await loadPackage(packageText.value);packageText.value=''}catch{fileError()}}
 watchFile.onchange=async()=>{const f=watchFile.files[0];watchFile.value='';if(!f||busy||pineBusy||committing)return;try{
  if(f.size>65536){status.textContent=t('导入文件上限为64 KB');migrationUsage('input_file','failure',{error:'invalid_file'});return}
  selections={};nameDecisions={};manualInput=false;packageDraft=null;packageOriginal=null;packageOmissions=[];packageGeometry=null;packageGroups=null;paneDrafts=[];scriptDrafts=[];alertDrafts=[];failedItems=[];raw.value=await f.text();migrationUsage('input_watchlist','import');invalidate();await preview.onclick()
 }catch{fileError()}}
 preview.onclick=async()=>{
  try{if(!migrationTokens(raw.value).length){status.textContent=t('请先导入有效的市场代码');save.disabled=true;return}}catch(e){status.textContent=message(e);return}
  if(manualInput&&raw.value.trim()){migrationUsage('input_manual','import');manualInput=false}migrationUsage('preview','attempt');const id=++request;ready=false;busy=true;mapped=[];unmapped=[];unmappedCount=0;preview.disabled=true;save.disabled=true;results.replaceChildren();panes.replaceChildren();extensions.replaceChildren();status.textContent=t('正在验证市场目录…')
  try{
   const loaded=await loadCatalog({retry:retryCatalog});retryCatalog=false;if(id!==request)return
   catalog=Array.isArray(loaded)?loaded:loaded.entries;catalogFailed=Array.isArray(loaded)?[]:loaded.failed??[]
   const r=previewTradingViewWatchlist(raw.value,catalog,selections);substitutions=r.substitutions;mapped=r.mapped;unmapped=r.unsupported;unmappedCount=r.unsupported.length;duplicateCount=r.duplicates.length;ready=true;for(const x of r.unsupported)migrationUsage('market_check','failure',{error:migrationMarketError(x.input,catalog,catalogFailed)})
   for(const [label,rows] of [['已匹配',r.mapped],['不支持',r.unsupported],['重复项',r.duplicates]]){
    const details=el('details');details.open=label==='不支持'&&rows.length>0;details.append(el('summary',t(label)+' · '+rows.length))
    const list=el('ul');for(const item of rows)list.append(el('li',item.input+(item.coin?' → '+market(item.coin).id:'')));details.append(list);results.append(details)
   }
   if(catalogFailed.length){
    migrationUsage('catalog_load','failure',{error:'catalog_unavailable'})
    const retry=button('重新加载市场目录');retry.onclick=()=>{retryCatalog=true;preview.click()}
    results.append(el('p',t('部分市场目录不可用')+' · '+catalogFailed.join(', ')),retry)
   }
   const dependencies=packageOriginal?[...new Set(packageOriginal.panes.flatMap(p=>(p.scripts??[]).flatMap(x=>{try{return pineLiteralSymbols(preparePineSource(String(x.source??''),{inputValues:x.inputValues}).source)}catch{return []}})))]:[]
   for(const input of dependencies){const result=previewTradingViewWatchlist(input,catalog,selections);for(const sub of result.substitutions)if(!substitutions.some(x=>x.input===sub.input))substitutions.push(sub)}
   const dependencyRows=dependencies.filter(x=>!previewTradingViewWatchlist(x,catalog,selections).mapped.length&&!r.unsupported.some(y=>y.input===x)).map(input=>({input,reason:'pine_dependency'}))
   const recoveryRows=[...r.unsupported,...dependencyRows]
   if(recoveryRows.length){
    const recovery=el('section');recovery.className='tv-migration-market-recovery';recovery.append(el('h4',t('选择替代市场')),el('p',t('替代市场可能使用不同交易所或产品，必须由您确认。未选择的标的将保留为未迁移。')))
    const choices=[];const applyAll=button('确认替代市场');applyAll.disabled=true;const updateChoices=()=>{applyAll.disabled=!choices.some(([,c])=>c.value)}
    for(const x of recoveryRows){
     const row=el('div'),provider=migrationProvider(x.input),candidates=migrationCandidates(x.input,catalog)
     row.append(el('p',x.input))
     if(provider){const a=el('a',t('配置数据源')+' · '+(provider==='oanda'?'OANDA':'Alpaca'));a.href=setupHref(provider,x.input);a.target='_blank';a.rel='noopener noreferrer';row.append(a)}
     // Search the verified catalogue, not an invented symbol. Keep a blank default.
     const query=el('input');query.type='search';query.placeholder=t('搜索市场')
     const choice=select([['',t('选择替代市场')]],'')
     const options=()=>{const q=query.value.trim().toUpperCase(),matches=q?searchMarkets(catalog,{query:q}).slice(0,30).map(e=>e.coin):candidates
      choice.replaceChildren(new Option(t('选择替代市场'),''),...matches.map(c=>new Option((catalog.find(e=>e.coin===c)?.pair??c)+' · '+market(c).id,c)))}
     // An explicit search may select a different verified instrument; that is still an explicit replacement.
     // Restrict choices to the original candidate set unless the user explicitly enters a search.
     query.oninput=()=>{options();updateChoices()};options();choice.onchange=updateChoices;choices.push([x.input,choice])
     row.append(query,choice);recovery.append(row)
    }
    applyAll.onclick=()=>{if(busy)return;const confirmed=choices.filter(([,c])=>c.value&&catalog.some(e=>e.coin===c.value)).map(([input,c])=>[input,c.value]);if(!confirmed.length)return;selections={...selections,...Object.fromEntries(confirmed)};if(packageOriginal)packageDraft=packageOriginal;remember();preview.click()};recovery.append(applyAll);results.append(recovery)
   }
   if(substitutions.length){const box=el('details');box.open=true;box.append(el('summary',t('已确认替代市场')+' · '+substitutions.length));for(const x of substitutions)box.append(el('p',x.input+' → '+market(x.coin).id));results.append(box)}
   if(packageOriginal){
    const choices=new Map()
    const review=(kind,name)=>{if(typeof name!=='string')return;try{mappedName(kind,name,nameDecisions);return}catch{}const m=nameMapping(kind,name),key=mappingChoiceKey(kind,name);if(m.status==='confirm'&&!nameDecisions[key])choices.set(key,{name,kind,options:[m.target]})}
    const resolution=(name,monitor=false)=>{if(name===undefined)return;try{migrationPeriod(name,{monitor,decisions:nameDecisions})}catch{const key=periodChoiceKey(name,monitor);choices.set(key,{name:String(name),kind:'period',options:Object.keys(intervals).filter(x=>!monitor||x!=='1w')})}}
    const scanOperand=x=>{if(!x||typeof x!=='object')return;if(x.period!==undefined)resolution(x.period,true);if(x.kind==='indicator')review('indicator',x.name);if(x.kind==='drawing')review('drawing',x.geometry?.name);if(x.input)scanOperand(x.input)}
    const scanExpr=x=>{if(!x||typeof x!=='object')return;if(x.period!==undefined)resolution(x.period,true);for(const k of ['left','right','upper'])scanOperand(x[k]);if(Array.isArray(x.children))x.children.forEach(scanExpr)}
    for(const p of packageOriginal.panes){resolution(p.period);if(p.chart)review('chart',p.chart.type);for(const i of p.indicators??[])review('indicator',i.name);for(const d of p.drawings??[])review('drawing',d.name)}
    for(const a of packageOriginal.alerts??[]){resolution(a.period,true);scanExpr(a.expression)}
    for(const i of packageOriginal.indicatorFavorites??[])review('indicator',i)
    for(const i of packageOriginal.chartTemplates??[])review('chart',i.value?.type)
    for(const i of packageOriginal.indicatorTemplates??[])if(Array.isArray(i.value))for(const v of i.value)review('indicator',v.name)
    if(choices.size){
     const section=el('section');section.className='tv-migration-name-recovery';section.append(el('h4',t('确认兼容替代项目')),el('p',t('计算、周期或显示方式可能不同。确认后才转换，未确认的项目仍保留为未迁移。')))
     const pending=[],apply=button('确认兼容替代项目');apply.disabled=true
     for(const [key,x] of choices){const row=el('div'),s=select([['',t('不支持')],...x.options.map(v=>[v,v])],'');row.append(el('p',x.kind+' · '+x.name),s);section.append(row);pending.push([key,s]);s.onchange=()=>{apply.disabled=!pending.some(([,v])=>v.value)}}
     apply.onclick=()=>{if(busy)return;for(const [k,v] of pending)if(v.value)nameDecisions={...nameDecisions,[k]:v.value};packageDraft=packageOriginal;remember();preview.click()};section.append(apply);results.append(section)
    }
   }
   if(packageDraft&&mapped.length){
    const pack=packageDraft;packageOmissions=[];paneDrafts=[];scriptDrafts=[];alertDrafts=[]
        for(const sourcePane of pack.panes){
     let pane
     try{pane=migrationPackagePane(sourcePane,catalog,selections,nameDecisions,(d,e)=>{packageOmissions.push({kind:'chart',label:String(d?.name??'Drawing'),error:String(e.message)});migrationUsage('pane_check','failure',{error:e.category??'invalid_config'})})}catch(e){packageOmissions.push({kind:'chart',label:sourcePane.symbol,error:String(e.message)});migrationUsage('pane_check','failure',{error:e.category??'invalid_config'});continue}
     const paneIndex=paneDrafts.length;paneDrafts.push(pane)
     for(const ind of sourcePane.indicators??[]){try{const setting=migrationIndicatorItem(ind,nameDecisions);pane.indicators.push(setting)}catch(e){packageOmissions.push({kind:'indicator',label:String(ind.name),error:String(e.message)});migrationUsage('indicator_check','failure',{error:e.category??'invalid_config'})}}
     for(const item of sourcePane.scripts??[]){
      if(scriptDrafts.some(x=>x.pane===paneIndex&&x.name===String(item.name??'Pine').slice(0,64))){packageOmissions.push({kind:'pine',label:String(item.name??'Pine'),error:t('重复项')});migrationUsage('pine_draft','failure',{error:'invalid_config'});continue}
      const d={pane:paneIndex,name:String(item.name??'Pine').slice(0,64),original:String(item.source??''),inputValues:item.inputValues,libraries:item.libraries??[],mode:'auto',depth:item.depth??1000,placement:item.placement??'auto',...(item.tickSize?{tickSize:item.tickSize}:{}),status:'pending'}
      migrationUsage('pine','attempt');status.textContent=t('Pine 隔离执行中')+' · '+d.name
      try{
       if(pane.customMinutes)throw Object.assign(Error('Pine historical verification requires a native timeframe'),{category:'unsupported_period'});const prepared=await prepareMigrationPine({...d,catalog,selections,tickSize:d.tickSize??catalog.find(x=>x.coin===pane.coin)?.tickSize})
       const summary=await verifyMigrationPine({setting:prepared.setting,coin:pane.coin,period:pane.period,known:new Set(catalog.map(x=>x.coin)),history,depth:d.depth})
       if(id!==request)return
       scriptDrafts.push({...d,...prepared,status:'verified',verifiedCoin:pane.coin,verifiedPeriod:pane.period,summary});migrationUsage('pine','success')
      }catch(e){if(id!==request)return;scriptDrafts.push({...d,status:'failed',category:e.category??migrationPineError(e),error:e.message});migrationUsage('pine','failure',{error:e.category??migrationPineError(e)})}
     }
    }
    if(!paneDrafts.length){ready=false;mapped=[];const code=r.unsupported.some(x=>migrationMarketError(x.input,catalog,catalogFailed)==='catalog_unavailable')?'catalog_unavailable':'invalid_config';migrationUsage('preview','failure',{error:code});recordFailure(t('没有已验证的可导入市场'),code);return}
    count.value=String(paneDrafts.length);if(paneDrafts.length!==pack.panes.length)packageGeometry=null;setShapes()
    for(const a of pack.alerts??[]){try{if(a?.scope==='watchlist'&&(pack.watchlist??[]).some(s=>!previewTradingViewWatchlist(s,catalog,selections).mapped.length))throw Error('Watchlist contains unsupported monitoring markets');const watch=a?.scope==='watchlist'?previewTradingViewWatchlist(pack.watchlist.join(','),catalog,selections).mapped.map(x=>x.coin):mapped.map(x=>x.coin);let draft=packageMigrationAlert(a,catalog,paneDrafts,watch,selections,nameDecisions);if(draft.expression.op==='pineAlert'){if(!capabilities.pineAlertsAvailable)throw Error('private_pine_alert_unavailable');if(verifyAlert)draft=await verifyAlert(draft)}if(id!==request)return;alertDrafts.push(draft)}catch(e){packageOmissions.push({kind:'alert',label:String(a?.title??a?.name??a?.symbol??'Alert'),error:e.message});migrationUsage('alert_check','failure',{error:migrationFailure(e,'invalid_config')})}}
    packageDraft=null
   }
   status.textContent=mapped.length?t('检查完成。可直接完成迁移，或展开选项补充配置。'):t('没有已验证的可导入市场')
   if(!mapped.length){const code=r.unsupported.some(x=>migrationMarketError(x.input,catalog,catalogFailed)==='catalog_unavailable')?'catalog_unavailable':r.unsupported.length?migrationMarketError(r.unsupported[0].input,catalog,catalogFailed):'missing_market';migrationUsage('preview','failure',{error:code});recordFailure(t('没有已验证的可导入市场'),code)}else migrationUsage('preview','success')
   remember()
  }catch(e){if(id===request){const category=migrationFailure(e,'data');migrationUsage('preview','failure',{error:category});recordFailure(message(e),category)}}
  finally{if(id===request){busy=false;preview.disabled=false;renderPanes()}}
 }
 // All omissions are determined before saving; duplicate tickers are not failures.
 function recordFailure(reason,category){lastFailure=reason;remember();renderReport();status.textContent=reason;migrationUsage('outcome_failed','failure',{error:category})}
 function plannedReport(core){
  const scripts=scriptDrafts.map(d=>{const verified=d.pane<core.layout&&verifiedFor(d,paneDrafts[d.pane]);return {name:d.name,pane:d.pane,status:verified?'verified':'pending',category:verified?null:d.category??null,error:verified?null:d.error??null,limited:verified&&Number.isFinite(d.summary?.count)&&d.summary.count<(d.depth??d.summary.count),actual:d.summary?.count??null,requested:d.depth??null}})
  const omissions=[...Object.entries(nameDecisions).map(([k,v])=>({kind:k.startsWith('indicator:')?'indicator':'chart',label:k,error:t('确认兼容替代项目')+' → '+v})),...substitutions.map(x=>({kind:'market',label:x.input,error:t('已确认替代市场')+' → '+market(x.coin).id})),...unmapped.map(x=>({kind:'market',label:x.input,error:t('不支持')})),...scripts.filter(d=>d.status!=='verified'||d.limited).map(d=>({kind:'pine',label:d.name,error:d.limited?t('历史长度')+' '+d.actual+'/'+d.requested:d.error||d.category||t('待处理')})),...failedItems.map(d=>({kind:d.kind,label:d.label,error:d.error})),...packageOmissions]
  // Entries on removed chart panes cannot silently disappear.
  for(const [i,p] of paneDrafts.entries())if(i>=core.layout)for(const d of p.indicators??[])omissions.push({kind:'indicator',label:d.name+' · '+(i+1),error:t('待处理')})
  return {name:name.value,watch:mapped.length,unsupported:unmappedCount,duplicates:duplicateCount,layout:core.layout,indicators:core.panes.reduce((n,p)=>n+p.indicators.length,0),scripts,alerts:alertDrafts.length,omissions,outcome:omissions.length?'partial':'full'}
 }
 function detailsFor(r){
  const box=el('details');box.append(el('summary',t('查看失败详情')+' · '+r.omissions.length))
  const list=el('ul');for(const d of r.omissions)list.append(el('li',t(({market:'自选列表',pine:'Pine 指标迁移',indicator:'指标',alert:'提醒草稿'})[d.kind]??d.kind)+' · '+d.label+' — '+d.error));box.append(list);return box
 }
 const enable=el('input');enable.type='checkbox';enable.checked=false;enable.disabled=!capabilities.monitoringAvailable
 function eligibleAlerts(core,nextReport){
  const valid=[]
  for(const a of alertDrafts){
   if(!alertCoins(a).every(c=>core.watch.includes(c))||a.expression.op==='pineAlert'&&!capabilities.pineAlertsAvailable||valid.filter(x=>(x.kind==='scanner')===(a.kind==='scanner')).length>=(a.kind==='scanner'?30:20)){nextReport.omissions.push({kind:'alert',label:a.name??alertCoins(a).join(', '),error:t('不支持')});continue}
   valid.push(a)
  }
  nextReport.alerts=valid.filter(a=>a.kind!=='scanner').length;nextReport.scanners=valid.filter(a=>a.kind==='scanner').length;nextReport.outcome=nextReport.omissions.length?'partial':'full'
  return valid
 }
 async function commit(core,nextReport,alerts,enableAlerts){
  if(onLogin||committing||!ready||busy||pineBusy||!mapped.length)return
  committing=true;save.disabled=true;migrationUsage('submit','attempt')
  const controls=[...root.querySelectorAll('button,input,select,textarea')].filter(x=>!x.disabled)
  for(const x of controls)x.disabled=true
  const parent=root.closest('dialog')
  const block=e=>e.preventDefault();parent?.addEventListener('cancel',block);parent?.setAttribute('data-modal-busy','')
  const parentButtons=[...parent?.querySelectorAll('button[value=cancel],#confirm,#dialog-close')??[]]
  for(const b of parentButtons)b.disabled=true
  try{
   if(!remember())throw Error('storage_failed')
   status.textContent=t('正在替换账户工作区并刷新图表…')
   const result=await replaceWorkspace(core,alerts,enableAlerts,nextReport);migrationUsage('cloud_ack','success')
   for(const omission of nextReport.omissions){const kind=['market','pine','indicator','alert','chart'].includes(omission.kind)?omission.kind:'chart';migrationUsage('omitted_'+kind,'failure',{error:kind==='market'?'unsupported_market':'invalid_config'})}
   lastReport={...nextReport,id:result.id,revision:result.revision,created:Date.now(),savedPine:core.panes.reduce((n,p)=>n+(p.pine?.length??0),0),alertRules:result.rules,scannerLists:result.lists??[],scanners:result.lists?.length??0,checkOutcome:nextReport.outcome,restoreStatus:'pending',outcome:'pending',restoreIssues:[]};pendingRender=null;lastFailure=null
   ready=false;capabilities.migration={id:result.id,revision:result.revision,report:lastReport};remember();renderReport()
   migrationUsage('watchlist','import');migrationUsage('layout','save')
   const applied=await afterReplace(result,nextReport)??[]
   const failures=applied.map(d=>({kind:['market','pine','indicator','alert','chart','workspace'].includes(d.kind)?d.kind:'chart',label:String(d.label??'').slice(0,160),error:String(d.error??'').slice(0,320)}))
   const restoreStatus=failures.some(d=>d.kind==='workspace')?'failed':failures.length?'partial':'full'
   lastReport={...lastReport,restoreIssues:failures,restoreStatus,outcome:restoreStatus==='failed'?'failed':nextReport.outcome==='partial'||failures.length?'partial':'full'}
   pendingRender={id:result.id,revision:result.revision,failures}
   remember();renderReport()
   await finishReport()
   if(restoreStatus==='failed')migrationUsage('restore_failed','failure',{error:applied.find(d=>d.kind==='workspace')?.category??'runtime'})
   else {migrationUsage('workspace','use');migrationUsage(lastReport.outcome==='partial'?'restore_partial':'restore_full','success');migrationUsage(lastReport.outcome==='partial'?'outcome_partial':'outcome_full','success')}

  }catch(e){const category=migrationFailure(e);migrationUsage('submit','failure',{error:category});recordFailure(message(e),category)}
  finally{committing=false;parent?.removeEventListener('cancel',block);parent?.removeAttribute('data-modal-busy');for(const b of parentButtons)b.disabled=false;for(const x of controls)x.disabled=false;save.disabled=!ready}
 }
 async function commitLocal(core,nextReport){
  if(committing||!mapped.length)return
  if(!await askModal(t('迁移将替换当前账户全部图表、指标、自选列表、模板、绘图、主题、联动及分析提醒设置。原设置自动备份；资产、持仓、挂单和历史成交不受影响。'),{title:t('确认迁移 TradingView 工作区'),confirm:t('确认并开始迁移'),cancel:t('暂不迁移，保留进度'),close:t('关闭弹窗')}))return
  committing=true;save.disabled=true;migrationUsage('submit','attempt')
  try{
   if(!remember())throw Error('storage_failed')
   await applyLocal(core,nextReport)
   migrationUsage('apply','success');migrationUsage('watchlist','import');migrationUsage('layout','save')
   status.textContent=firstVisitText('guestDone',locale)
  }catch(e){const category=migrationFailure(e);migrationUsage('submit','failure',{error:category});recordFailure(message(e),category)}
  finally{committing=false;save.disabled=!ready}
 }
 function confirmReplacement(core,nextReport,alerts){
  const partial=nextReport.outcome==='partial';migrationUsage(partial?'confirm_partial':'confirm_full','open')
  const dialog=el('dialog'),heading=el('h3',t(partial?'部分内容无法迁移':'确认迁移 TradingView 工作区'));dialog.className='tv-migration-confirm';heading.id='tv-partial-title';dialog.setAttribute('aria-labelledby',heading.id)
  const description=el('p',t('迁移将替换当前账户全部图表、指标、自选列表、模板、绘图、主题、联动及分析提醒设置。原设置自动备份；资产、持仓、挂单和历史成交不受影响。'));description.className='tv-migration-warning'
  const summary=el('p',t('自选列表')+' '+nextReport.watch+'/'+(nextReport.watch+nextReport.unsupported)+' · Pine '+nextReport.scripts.filter(d=>d.status==='verified'&&!d.limited).length+'/'+(nextReport.scripts.length+failedItems.filter(d=>d.kind==='pine').length)+' · '+t('指标')+' '+nextReport.indicators+' · '+t('布局')+' '+nextReport.layout+' · '+t('提醒草稿')+' '+nextReport.alerts+' · '+t('监控列表')+' '+(nextReport.scanners??0))
  const actions=el('div'),proceed=button(partial?'继续部分迁移':'确认并开始迁移'),cancel=button('暂不迁移，保留进度')
  actions.className='tv-migration-confirm-actions';proceed.className='primary';cancel.autofocus=true;actions.append(cancel,proceed)
  dialog.append(modalHeading(dialog,heading,t('关闭弹窗')),description,summary)
  if(partial)dialog.append(el('p',t('已通过检查的内容可以保存，未完成项目将保留供以后重试。是否继续部分迁移？')),detailsFor(nextReport))
  if(alerts.some(a=>a.kind!=='scanner')){enable.checked=false;enable.disabled=!capabilities.monitoringAvailable||!capabilities.spotMonitoringAvailable&&alerts.filter(a=>a.kind!=='scanner').some(a=>alertCoins(a).some(isSpotMarket));dialog.append(field('同时启用已迁移提醒（默认停用，不授权交易）',enable));if(enable.disabled)dialog.append(el('p',t('后台监控暂不可用，提醒将保存为停用状态。')))}
  dialog.append(actions);root.append(dialog)
  let accepted=false
  proceed.onclick=()=>{accepted=true;const enabled=enable.checked&&!enable.disabled;dialog.close();void commit(core,nextReport,alerts,enabled)}
  cancel.onclick=()=>dismissModal(dialog)
  dialog.addEventListener('close',()=>{dialog.remove();if(!accepted){if(remember())status.textContent=t('已保留迁移草稿，尚未保存布局。');migrationUsage('outcome_cancelled','save')}},{once:true})
  installModalPolicy(dialog);dialog.showModal()
 }
 save.onclick=async()=>{
  try{
   if(busy||pineBusy||committing)return
   if(!ready){await preview.onclick();if(!ready||!mapped.length)return}
   if(!mapped.length)return
   if(onLogin&&!guestLocal){if(remember())onLogin();return}
   const core=migrationCore({watch:mapped.map(x=>x.coin),panes:paneDrafts.slice(0,Number(count.value)).map((p,i)=>({coin:p.coin,period:p.period,...(p.customMinutes?{customMinutes:p.customMinutes}:{}),chart:{...chartSpec(p.chart),type:p.type},drawingsByMarket:p.drawingsByMarket??{},syncGroup:p.syncGroup??'none',indicators:p.indicators??[],pine:scriptDrafts.filter(d=>d.pane===i&&verifiedFor(d,p)).map(d=>({...d.setting,runOnOpen:true}))})),shape:shape.value,theme:themeChoice.value,geometry:packageGeometry,syncGroups:packageGroups,sync:Object.fromEntries(Object.entries(syncControls).map(([k,c])=>[k,c.checked]))})
   const nextReport=plannedReport(core)
   const sourcePack=packageOriginal
   if(sourcePack){
    for(const [key,kind] of [['chartTemplates','chart'],['indicatorTemplates','indicator'],['indicatorFavorites','indicator']]){
     core[key]=[]
     for(const item of sourcePack[key]??[]){
      try{const next=[...core[key],migrationTemplate(key,item,nameDecisions)];workspaceJSON({...core,[key]:next});core[key]=next}catch(e){nextReport.omissions.push({kind,label:String(item?.name??item),error:t('图表配置无效')})}
     }
    }
   }

   if(guestLocal){await commitLocal(core,nextReport);return}
   const alerts=eligibleAlerts(core,nextReport);confirmReplacement(core,nextReport,alerts)
  }catch(e){const category=migrationFailure(e,'invalid_config');migrationUsage('pane_check','failure',{error:category});recordFailure(message(e),category)}
 }
 clear.onclick=async()=>{if(!await askModal(t('清除迁移草稿？已保存布局不会删除。'),{title:t('确认'),confirm:t('确认'),cancel:t('取消'),close:t('关闭弹窗')}))return;raw.value='';selections={};nameDecisions={};substitutions=[];name.value='TradingView Migration';count.value='1';paneDrafts=[];scriptDrafts=[];alertDrafts=[];failedItems=[];lastReport=capabilities.migration?.report??null;pendingRender=null;lastFailure=null;packageDraft=null;packageOriginal=null;packageOmissions=[];packageGeometry=null;packageGroups=null;setShapes();invalidate();renderReport();try{storage.removeItem(draftKey)}catch{};status.textContent=t('迁移草稿已清除')}
 function verifiedFor(d,p){return !!p&&!p.customMinutes&&d.status==='verified'&&d.setting&&d.verifiedCoin===p.coin&&d.verifiedPeriod===p.period}
 let reportSyncing=false
 async function finishReport(){
  if(!pendingRender||!syncReport||reportSyncing)return
  reportSyncing=true
  const body=pendingRender
  try{
   const result=await syncReport(body)
   if(pendingRender!==body)return
   lastReport=result;pendingRender=null;capabilities.migration={...capabilities.migration,id:result.id,revision:result.revision,report:result};remember()
  }catch(e){status.textContent=t('工作区已保存，但恢复报告尚未同步。可重试同步报告。')}
  finally{reportSyncing=false;renderReport()}
 }
 function renderReport(){
  report.replaceChildren();if(lastFailure){const f=el('div');f.className='tv-migration-failure-report';f.append(el('h3',t('迁移报告')),el('p',t('迁移未完成，请重试')+' — '+lastFailure));report.append(f)}if(!lastReport)return
  const r=lastReport,box=el('details');box.className='tv-migration-account-report';box.open=entry==='report';box.append(el('summary',t('最近一次账户迁移报告')))
  box.append(el('p',t(r.revision?'账户工作区已同步':'历史迁移记录（未区分完整与部分）')+' · '+(r.revision??'—')+(r.created?' · '+new Date(r.created).toLocaleString():'')),el('p',t('自选列表')+' '+r.watch+' · '+t('布局')+' '+r.layout+' · '+t('指标')+' '+r.indicators+' · Pine '+(r.savedPine??'—')))
  const checks={full:'已提交项目全部通过预检',partial:'部分项目未通过预检',unknown:'历史迁移记录（未区分完整与部分）'}
  const restores={full:'页面恢复检查通过',partial:'页面部分恢复',failed:'页面恢复失败',pending:'等待页面恢复检查结果',unknown:'历史记录没有页面恢复证据'}
  box.append(el('p',t(checks[r.checkOutcome]??checks.unknown)),el('p',t(restores[r.restoreStatus]??restores.unknown)))
  if(r.omissions?.length)box.append(detailsFor(r))
  if(r.restoreIssues?.length){const d=detailsFor({omissions:r.restoreIssues});d.querySelector('summary').textContent=t('页面恢复问题')+' · '+r.restoreIssues.length;box.append(d)}
  for(const d of r.scripts??[])box.append(el('p',d.name+' · '+t(d.status==='verified'?'历史执行已验证':d.status==='saved'?'脚本已保存（历史执行未记录）':'待处理')+(d.category?' · '+d.category:'')+(d.limited?' · '+d.actual+'/'+d.requested+' '+t('根 K 线'):'')))
  box.append(el('p',t('不支持')+' '+(r.unsupported??'—')+' · '+t('重复项')+' '+(r.duplicates??'—')),el('p',t('提醒已保存')+' '+r.alerts+' · '+t('迁移时启用')+' '+(r.alertRules?.filter(a=>a.enabled).length??'—')),el('p',t('提醒保存或启用不代表已触发或已送达 Telegram。')))
  if(r.scanners!==undefined)box.append(el('p',t('监控列表')+' '+r.scanners));box.append(el('p',t('未完成项目的原始草稿仅保留在导入时使用的浏览器。')))
  if(pendingRender){const retry=button('重试同步报告');retry.disabled=reportSyncing;retry.onclick=()=>void finishReport();box.append(el('p',t('工作区已保存，但恢复报告尚未同步。可重试同步报告。')),retry)}
  report.append(box)
 }
 function keepFailure(kind,input,label,error,previous){
  const row={kind,input,label,error:String(error?.message??error)}
  migrationUsage(({pine:'pine_draft',indicator:'indicator_check',alert:'alert_check'})[kind]??'pane_check','failure',{error:migrationFailure(error,'invalid_config')})
  previous=previous??failedItems.find(d=>d.kind===kind&&JSON.stringify(d.input)===JSON.stringify(input))
  if(previous&&failedItems.includes(previous))failedItems[failedItems.indexOf(previous)]=row
  else failedItems.push(row)
  remember();return row
 }
 function clearFailure(row){if(row){failedItems=failedItems.filter(x=>x!==row);remember()}}
 function failureList(kind,host,restore){
  host.replaceChildren()
  for(const d of failedItems.filter(x=>x.kind===kind)){
   const row=el('div'),retry=button('重试此项目'),remove=button('删除')
   row.append(el('p',d.label+' · '+t('待处理')+' — '+d.error),retry,remove)
   retry.onclick=()=>restore(d)
   remove.onclick=()=>{clearFailure(d);failureList(kind,host,restore)}
   host.append(row)
  }
 }
 function renderExtensions(){
  extensions.replaceChildren();if(!mapped.length)return
  const paneOptions=Array.from({length:Number(count.value)},(_,i)=>[String(i),String(i+1)])
  const indicatorBox=el('details');indicatorBox.append(el('summary',t('恢复指标与参数')))
  const ip=select(paneOptions,'0'),ind=select(Object.keys(indicatorDefinitions).map(k=>[k,k]),'EMA'),params=el('input');params.placeholder='20, 50';const place=select([['auto',t('自动')],['main',t('主图')],['separate',t('副图')]],'auto'),addInd=button('添加指标'),indList=el('div')
  const indSource=select([['raw',t('原始 OHLC')],['displayed',t('显示 OHLC')]],'raw'),indVisible=el('input'),indCustom=el('input'),indColor=el('input')
  indVisible.type='checkbox';indVisible.checked=true;indCustom.type='checkbox';indColor.type='color';indColor.value='#2962ff';indColor.disabled=true;indCustom.onchange=()=>{indColor.disabled=!indCustom.checked}
  function showIndicators(){indList.replaceChildren();for(const [i,p] of paneDrafts.slice(0,Number(count.value)).entries())for(const [j,x] of (p.indicators??[]).entries()){const r=el('p',String(i+1)+' · '+x.name+' ('+x.calcParams.join(', ')+') '),b=button('删除');b.onclick=()=>{p.indicators.splice(j,1);remember();showIndicators()};r.append(b);indList.append(r)}}
  const indFailures=el('div');let retryInd=null
  const paintIndFailures=()=>failureList('indicator',indFailures,d=>{retryInd=d;ip.value=String(d.input.pane);ind.value=d.input.name;params.value=d.input.params;place.value=d.input.placement;indSource.value=d.input.source??'raw';indVisible.checked=d.input.visible!==false;indCustom.checked=!!d.input.color;indColor.value=d.input.color??'#2962ff';indColor.disabled=!indCustom.checked;indicatorBox.open=true;addInd.focus()})
  addInd.onclick=()=>{const input={pane:ip.value===''?-1:Number(ip.value),name:ind.value,params:params.value,placement:place.value,source:indSource.value,visible:indVisible.checked,color:indCustom.checked?indColor.value:undefined};try{
   const p=paneDrafts[input.pane];if(!p||input.pane>=Number(count.value))throw Error('Invalid chart selection')
   const v=input.params.trim()?input.params.split(',').map(x=>Number(x.trim())):undefined;if((p.indicators??[]).length>=39)throw Error('Indicator limit')
   p.indicators=[...(p.indicators??[]),migrationIndicatorItem({name:input.name,params:v,placement:input.placement,source:input.source,visible:input.visible,color:input.color},nameDecisions)];clearFailure(retryInd);retryInd=null;remember();showIndicators()
  }catch(e){keepFailure('indicator',input,input.name,e,retryInd);retryInd=null;status.textContent=e.message}paintIndFailures()}
  indicatorBox.append(field('图表',ip),field('指标',ind),field('参数',params),field('显示位置',place),field('计算来源',indSource),field('显示',indVisible),field('自定义线色',indCustom),field('线色',indColor),addInd,indList,indFailures);showIndicators();paintIndFailures()
  const pineBox=el('details');pineBox.open=entry==='pine';pineBox.append(el('summary',t('Pine 指标迁移')))
  const target=select(paneOptions,'0'),scriptName=el('input');scriptName.maxLength=64
  const source=el('textarea');source.rows=7;source.maxLength=65536;source.placeholder='//@version=6'
  const scriptFile=el('input');scriptFile.type='file';scriptFile.accept='.pine,.txt,text/plain'
  scriptFile.onchange=async()=>{const f=scriptFile.files[0];if(!f)return;if(f.size>65536){status.textContent=t('导入文件上限为64 KB');return}source.value=await f.text();if(!scriptName.value)scriptName.value=f.name.slice(0,64)}
  const inputs=el('textarea');inputs.rows=2;inputs.maxLength=32768;inputs.placeholder='{"length":50,"show":true}';const libs=el('textarea');libs.rows=2;libs.maxLength=40000;libs.placeholder='[]'
  const tick=el('input');tick.type='number';tick.step='any';tick.min='0'
  const mode=select([['auto',t('自动')],['indicator','Indicator'],['strategy','Strategy'],['advanced-strategy','Advanced Strategy'],['resin-history','Resin History']],'auto'),depth=select(historyDepths.map(n=>[String(n),String(n)]),'1000'),pinePlace=select([['auto',t('自动')],['main',t('主图')],['separate',t('副图')]],'auto')
  const run=button('检查并运行'),storeDraft=button('保存脚本草稿'),scripts=el('div')
  function showScripts(){scripts.replaceChildren();for(const [i,d] of scriptDrafts.entries()){const p=paneDrafts[d.pane],valid=verifiedFor(d,p),r=el('div');r.append(el('p',String(d.pane+1)+' · '+d.name+' · '+t(valid?'历史执行已验证':'待处理')+(d.category?' · '+d.category:'')+(valid?' · '+(d.appliedInputs?.length?'Inputs '+d.appliedInputs.length+' · ':'')+d.summary.count+'/'+(d.depth??d.summary.count)+' '+t('根 K 线')+' · '+d.setting.mode:'')),el('p',d.error??''));const edit=button('编辑'),remove=button('删除');edit.onclick=()=>{target.value=String(d.pane);scriptName.value=d.name;source.value=d.original;inputs.value=d.inputValues===undefined?'':JSON.stringify(d.inputValues);libs.value=JSON.stringify(d.libraries??[]);tick.value=d.tickSize??'';mode.value=d.mode??'auto';depth.value=String(d.depth??1000);pinePlace.value=d.placement??'auto';pineBox.open=true};remove.onclick=()=>{if(pineBusy)return;scriptDrafts.splice(i,1);remember();showScripts()};for(const m of d.marketMappings??[])r.append(el('p',m.input+' → '+m.target));r.append(edit,remove);scripts.append(r)}}
  const pineInput=()=>({pane:target.value===''?-1:Number(target.value),name:scriptName.value,original:source.value,inputs:inputs.value,libs:libs.value,tick:tick.value,mode:mode.value,depth:depth.value,placement:pinePlace.value})
  const pineFailures=el('div');let retryPine=null
  const paintPineFailures=()=>failureList('pine',pineFailures,d=>{retryPine=d;target.value=String(d.input.pane);scriptName.value=d.input.name;source.value=d.input.original;inputs.value=d.input.inputs??'';libs.value=d.input.libs;tick.value=d.input.tick;mode.value=d.input.mode;depth.value=d.input.depth;pinePlace.value=d.input.placement;pineBox.open=true;run.focus()})
  function getDraft(){const pane=target.value===''?-1:Number(target.value),name=scriptName.value.trim(),original=source.value;if(pane<0||pane>=Number(count.value))throw Error('Invalid chart selection');if(!name||!original.trim())throw Error(t('请输入名称及 Pine 源码'));const libraries=libs.value.trim()?JSON.parse(libs.value):[];if(!Array.isArray(libraries))throw Error('Pine library JSON invalid');const inputValues=inputs.value.trim()?JSON.parse(inputs.value):undefined;return {pane,name,original,inputValues,libraries,...(tick.value?{tickSize:Number(tick.value)}:{}),mode:mode.value,depth:Number(depth.value),placement:pinePlace.value,status:'pending'}}
  function upsert(d){const i=scriptDrafts.findIndex(x=>x.pane===d.pane&&x.name===d.name);if(i>=0)scriptDrafts[i]=d;else{if(scriptDrafts.filter(x=>x.pane===d.pane).length>=8)throw Error(t('每图最多8个脚本'));scriptDrafts.push(d)}remember();showScripts()}
  storeDraft.onclick=()=>{if(pineBusy)return;try{upsert(getDraft());clearFailure(retryPine);retryPine=null;status.textContent=t('Pine 已保存')}catch(e){keepFailure('pine',pineInput(),scriptName.value||'Pine',e,retryPine);retryPine=null;status.textContent=e.message}paintPineFailures()}
  run.onclick=async()=>{if(pineBusy)return;let d,id;try{
   d=getDraft();upsert(d);clearFailure(retryPine);retryPine=null;paintPineFailures();migrationUsage('pine','attempt');pineBusy=true;run.disabled=true;save.disabled=true;storeDraft.disabled=true;const p={...paneDrafts[d.pane]};id=request
   status.textContent=t('Pine 隔离执行中')
   if(p.customMinutes)throw Object.assign(Error('Pine historical verification requires a native timeframe'),{category:'unsupported_period'});const unresolved=preparePineSource(d.original,{catalog,selections,inputValues:d.inputValues}).unresolved;if(unresolved.length){const selected=await confirmPineMarkets(unresolved,catalog,{failed:catalogFailed});if(!selected)throw Error('Pine mapping cancelled');selections={...selections,...selected}}const metadata=catalog.find(x=>x.coin===p.coin),prepared=await prepareMigrationPine({...d,catalog,selections,tickSize:d.tickSize??metadata?.tickSize})
   const summary=await verifyMigrationPine({setting:prepared.setting,coin:p.coin,period:p.period,known:new Set(catalog.map(x=>x.coin)),history,depth:d.depth})
   if(id!==request)return
   upsert({...d,...prepared,status:'verified',verifiedCoin:p.coin,verifiedPeriod:p.period,summary});migrationUsage('pine','success');status.textContent=t('历史执行已验证')
  }catch(e){if(d&&id===request){upsert({...d,status:'failed',category:e.category??migrationPineError(e),error:e.message});migrationUsage('pine','failure',{error:e.category??migrationPineError(e)})}else if(id===undefined){keepFailure('pine',pineInput(),scriptName.value||'Pine',e,retryPine);retryPine=null;paintPineFailures()}status.textContent=e.message}
  finally{pineBusy=false;run.disabled=false;storeDraft.disabled=false;save.disabled=!ready||busy||!mapped.length}}
  pineBox.append(field('图表',target),field('名称',scriptName),field('导入文件',scriptFile),field('Pine 源码',source),field('Pine 自定义输入（JSON，变量名与数值）',inputs),field('运行方式',mode),field('历史长度',depth),field('显示位置',pinePlace),field('Pine 库源码包',libs),field('最小报价单位',tick),run,storeDraft,scripts,pineFailures);showScripts();paintPineFailures()
  const alertBox=el('details');alertBox.append(el('summary',t('恢复交易提醒')))
  const ap=select(paneOptions,'0'),kind=select([['price',t('价格提醒')],['rsi','RSI'],['macd','MACD'],['drawing',t('绘图提醒')],['condition',t('组合条件')],['scanner',t('监控列表')],['pine','Pine']],'price'),op=select([['gt','>'],['gte','≥'],['lt','<'],['lte','≤'],['crossUp',t('上穿')],['crossDown',t('下穿')]],'gte'),value=el('input'),length=el('input'),alertSource=el('textarea'),alertTitle=el('input'),engine=select([['mit','MIT'],['resin','Resin']],'mit'),lookback=el('input')
  value.type='number';value.step='any';length.type='number';length.value='14';lookback.type='number';lookback.value='100';alertSource.rows=4
  const macdParams=el('input');macdParams.value='12,26,9'
  const macdField=select(['macd','signal','histogram'].map(x=>[x,x]),'macd'),macdCompare=select([['signal','Signal'],['macd','MACD'],['value',t('阈值')]],'signal')
  const condition=el('textarea');condition.rows=4;condition.placeholder='{"op":"gt","left":{"kind":"close","period":"1h"},"right":{"kind":"constant","value":100}}'
  const drawing=el('select'),scope=select([['pane',t('当前图表')],['watchlist',t('自选列表')]],'pane')
  const refreshDrawings=()=>{drawing.replaceChildren();const p=paneDrafts[Number(ap.value)];for(const d of p?.drawingsByMarket?.[market(p.coin).id]??[])drawing.add(new Option(d.name+' · '+d.id,d.id))};ap.onchange=refreshDrawings;refreshDrawings()
  const stage=button('保存提醒草稿'),alertList=el('div')
  function showAlerts(){alertList.replaceChildren();for(const [i,d] of alertDrafts.entries()){const r=el('p',(d.name??alertCoins(d).join(', '))+' · '+d.expression.op+' · '+(d.policy?.period??t('监控列表'))+' '),a=el('a',t('打开提醒编辑器')),remove=button('删除');a.href='/v3/#tradingview-migration-alert';a.target='_blank';a.rel='noopener';a.onclick=()=>{try{storage.setItem(migrationAlertKey,JSON.stringify(d))}catch(e){status.textContent=e.message;return false}};remove.onclick=()=>{alertDrafts.splice(i,1);remember();showAlerts()};if(d.kind!=='scanner')r.append(a);r.append(remove);alertList.append(r)}}
  const alertFailures=el('div');let retryAlert=null
  const paintAlertFailures=()=>failureList('alert',alertFailures,d=>{retryAlert=d;ap.value=String(d.input.pane);kind.value=d.input.kind;op.value=d.input.op;value.value=d.input.value;length.value=d.input.length;alertSource.value=d.input.source;alertTitle.value=d.input.title;engine.value=d.input.engine;lookback.value=d.input.lookback;macdParams.value=d.input.macdParams??'12,26,9';macdField.value=d.input.macdField??'macd';macdCompare.value=d.input.macdCompare??'signal';condition.value=d.input.condition??'';scope.value=d.input.scope??'pane';refreshDrawings();drawing.value=d.input.drawing??'';alertBox.open=true;stage.focus()})
  stage.onclick=async()=>{if(stage.disabled)return;stage.disabled=true;const id=request;const input={pane:ap.value===''?-1:Number(ap.value),kind:kind.value,op:op.value,value:value.value,length:length.value,source:alertSource.value,title:alertTitle.value,engine:engine.value,lookback:lookback.value,macdParams:macdParams.value,macdField:macdField.value,macdCompare:macdCompare.value,condition:condition.value,scope:scope.value,drawing:drawing.value};try{
   const p=paneDrafts[input.pane];if(!p||input.pane>=Number(count.value)||p.customMinutes)throw Error('Unsupported monitoring timeframe or chart selection')
   if(alertDrafts.filter(a=>(a.kind==='scanner')===(input.kind==='scanner')).length>=(input.kind==='scanner'?30:20))throw Error('Alert draft limit')
   if(['price','rsi'].includes(input.kind)||input.kind==='macd'&&input.macdCompare==='value'){if(!input.value.trim())throw Error(t('请输入阈值'))}
   const coins=input.scope==='watchlist'?mapped.map(x=>x.coin):[p.coin]
   if(input.scope==='watchlist'&&unmappedCount)throw Error('Watchlist contains unsupported monitoring markets')
   const expression=['scanner','condition'].includes(input.kind)?JSON.parse(input.condition):undefined
   let d=input.kind==='scanner'?migrationScanner({name:input.title,coins,expression}):migrationAlert({coins,period:p.period,kind:input.kind,op:input.op,value:Number(input.value),params:input.kind==='macd'?input.macdParams.split(',').map(Number):Number(input.length),field:input.macdField,compareTo:input.macdCompare,expression,drawing:input.kind==='drawing'&&coins.length===1?(p.drawingsByMarket?.[market(p.coin).id]??[]).find(d=>d.id===input.drawing):undefined,source:input.source,title:input.title,engine:input.engine,lookback:Number(input.lookback)})
   if(d.expression.op==='pineAlert'&&capabilities.pineAlertsAvailable&&verifyAlert)d=await verifyAlert(d);if(id!==request)return;alertDrafts.push(d);clearFailure(retryAlert);retryAlert=null;remember();showAlerts();migrationUsage('alert','save')
  }catch(e){keepFailure('alert',input,input.title||input.kind,e,retryAlert);retryAlert=null;status.textContent=e.message}finally{stage.disabled=false}paintAlertFailures()}
  alertBox.append(field('图表',ap),field('提醒类型',kind),field('监控范围',scope),field('条件',op),field('阈值',value),field('RSI 周期',length),field('MACD 参数',macdParams),field('MACD 输出',macdField),field('MACD 比较对象',macdCompare),field('组合条件 JSON',condition),field('绘图提醒',drawing),field('Pine 源码',alertSource),field('提醒名称',alertTitle),field('运行方式',engine),field('历史长度',lookback),stage,alertList,alertFailures);showAlerts();paintAlertFailures()
  extensions.append(indicatorBox,pineBox,alertBox,el('p',t('组合文件中的受支持绘图会自动恢复；仅导入自选列表时不会恢复绘图。')))
 }
 setShapes()
 const intro=el('div');intro.className='tv-migration-intro tv-migration-chooser'
 intro.append(el('h3',t('选择迁移方式')),el('p',t('提供数据后，自动匹配市场、转换指标、修复 Pine 并恢复兼容图表设置。免费和付费用户均可使用。')))
 const choice=(title,description,action)=>{const b=button(title);b.className='tv-migration-choice';b.setAttribute('aria-label',t(title));b.replaceChildren(el('strong',t(title)),el('span',t(description)),el('span','›'));b.onclick=action;return b}
 const manualChoice=choice('自选列表与指标导入','没有迁移文件？从自选品种开始，也可补充指标、Pine 和提醒。',()=>choose('manual'))
 const packageChoice=choice('完整工作区导入','仅适用于已拥有 CHATS 格式迁移包的用户。',()=>choose('package'))
 intro.append(manualChoice,packageChoice,el('p',t('登录 TradingView 后全自动获取设置的一键迁移尚未开放。')),how)
 const back=button('返回选择迁移方式');back.className='tv-migration-back';back.onclick=()=>choose('')
 const autoBox=el('section');autoBox.className='tv-migration-primary'
 const pasteBox=el('details');pasteBox.append(el('summary',t('粘贴组合设置（无需文件）')),field('组合设置 JSON',packageText),importPackage)
 const uploadLabel=(title,input)=>{const l=el('label');l.className='tv-migration-file';l.append(el('span',t(title)),input);input.setAttribute('aria-label',t(title));return l}
 autoBox.append(el('h3',t('完整工作区导入')),el('p',t('TradingView 不会直接生成 CHATS 格式的迁移包。没有迁移包时，请返回选择自选列表与指标导入。')),uploadLabel('选择 CHATS 迁移包',file),pasteBox,sample,el('p',t('示例仅用于了解格式，不包含您的 TradingView 数据。')))
 const advanced=el('details');advanced.className='tv-migration-advanced';advanced.open=entry==='pine'||entry==='layout';advanced.append(el('summary',t('补充或修改图表、指标、Pine 和提醒（可选）')),el('p',t('只有自选列表时，默认打开一个图表。可在此补充其他设置。')),field('布局',count),field('布局样式',shape),field('主题',themeChoice),...Object.entries({'syncSymbol':'标的联动','syncPeriod':'周期联动','syncCursor':'光标联动','syncRange':'范围联动','syncDrawings':'绘图联动'}).map(([k,label])=>field(label,syncControls[k])),panes,extensions)
 const warning=el('p',guestLocal?firstVisitText('guestIntro',locale):t(onLogin?'登录后才能保存并恢复工作区。':'确认后，当前账户的旧工作区及分析提醒将被替换。资产、持仓和订单不受影响。'));warning.className='tv-migration-warning'
 const actions=el('div');actions.className='tv-migration-actions';save.classList.add('primary');actions.append(save,preview,clear)
 const inputBox=el('section');inputBox.className='tv-migration-manual'
 const openTV=el('a',t('打开 TradingView 自选列表'));openTV.href='https://www.tradingview.com/chart/';openTV.target='_blank';openTV.rel='noopener noreferrer'
 raw.placeholder='BINANCE:BTCUSDT, BINANCE:ETHUSDT'
 const manualCheck=button('检查自选品种');manualCheck.className='primary';manualCheck.onclick=()=>preview.click()
 inputBox.append(el('h3',t('自选列表与指标导入')),el('p',t('在 TradingView 打开自选列表，复制或输入您想迁移的品种代码，每行一个或用逗号分隔。')),openTV,el('p',t('如已有自选 TXT 或 CSV 文件，也可以直接选择文件。部分 TradingView 套餐不支持导出。')),uploadLabel('选择自选列表文件',watchFile),guide,field('自选列表',raw),manualCheck,useCurrent,el('p',t('检查后，您可以确认替代市场并补充图表、指标、Pine 和提醒。')))
 const workflow=el('section');workflow.className='tv-migration-workflow';workflow.append(el('h3',t('2. 导入并检查')),status,results,advanced,el('h3',t('3. 确认并恢复工作区')),warning,actions)
 function choose(mode,scroll=true){
  if(busy||pineBusy||committing)return
  root.dataset.mode=mode;intro.hidden=!!mode;back.hidden=!mode;inputBox.hidden=mode!=='manual';autoBox.hidden=mode!=='package';workflow.hidden=!mode
  if(scroll){const body=root.closest('#dialogBody');if(body)body.scrollTop=0}
 }
 if(raw.value.trim())save.disabled=false
 root.tabIndex=-1
 root.append(intro,back,autoBox,inputBox,workflow)
 if(onLogin){const login=button(guestLocal?firstVisitText('guestSync',locale):'登录账户');login.className='tv-migration-guest-login';login.onclick=()=>{if(remember())onLogin()};root.prepend(el('p',guestLocal?firstVisitText('guestIntro',locale):t('无需登录即可预检，登录后才能保存并恢复工作区。')),login)}else root.append(el('p',t('当前账户')+' · '+identity),report)
 if(entry==='report')root.prepend(report)
 choose(entry==='pine'||entry==='watchlist'||entry==='layout'?'manual':entry!=='report'&&raw.value.trim()&&!cloudReport?(packageOriginal?'package':'manual'):'',false)
 renderReport()
 return root
}

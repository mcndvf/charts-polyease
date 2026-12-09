import {installPullRefresh} from '../pull-refresh.mjs'
import {mountIANavigation} from '../ia-navigation.mjs?v=wallet-guest-popup-20261207'
import {askModal} from '../modal-policy.mjs'
import {translate as uiTranslate} from '../i18n/runtime.mjs'
import {createDirectMarket} from './client.mjs'
import {PROVIDERS,cleanSearch,providerQuery,matchingMarkets,requestedMarket} from './search-entry.mjs'
const $=id=>document.getElementById(id)
import {STRINGS} from './strings.mjs?v=2'
import {LOCALES,LOCALE_NAMES,isLocale,matchBrowserLocale} from '../i18n/locales.mjs'
import catalog from '../i18n/catalog.mjs'
const localeKey='charts.locale.v1'
let stored
try{stored=localStorage.getItem(localeKey)}catch{}
const params=new URLSearchParams(location.search),launch=params.get('app-lang')
if(isLocale(launch)){stored=launch;try{localStorage.setItem(localeKey,launch);params.delete('app-lang');history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash)}catch{}}
const browserLanguages=navigator.languages?.length?navigator.languages:[navigator.language].filter(Boolean),locale=isLocale(stored)?stored:browserLanguages.map(matchBrowserLocale).find(Boolean)??(browserLanguages.length?'en':'zh-Hans')
const initialProvider=PROVIDERS.includes(params.get('provider'))?params.get('provider'):null
const initialQuery=initialProvider?cleanSearch(params.get('symbol')):''
const words=STRINGS[locale],t=k=>words[k]??words.error
let client=null,entries=[],epoch=0,chart=null,busy=false,timer=null,selection=0,statusKey='initial',config=null
function status(key,detail=''){statusKey=key;$('status').textContent=t(key)+(detail?' · '+detail:'')}
function translate(){
 document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr'
 document.title=t('title')+' | PolyEase Charts'
 for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t)
 for(const el of document.querySelectorAll('[data-aria-t]'))el.setAttribute('aria-label',t(el.dataset.ariaT))
 $('lang').replaceChildren(...LOCALES.map(code=>{const opt=new Option(LOCALE_NAMES[code],code);opt.lang=code;return opt}))
 $('lang').value=locale;status(statusKey)
}
let chartLocale=locale==='en'?'en-US':locale==='zh-Hant'?'zh-TW':locale==='zh-Hans'?'zh-CN':locale
async function prepareChartLocale(){
 if(['en','zh-Hans'].includes(locale))return
 const table=locale==='zh-Hant'?null:(await import('../i18n/locales/'+locale+'.mjs')).default
 const map={time:'时间',open:'开盘',high:'最高',low:'最低',close:'收盘',volume:'成交量',change:'涨跌幅',turnover:'成交额'}
 klinecharts.registerLocale(chartLocale,Object.fromEntries(Object.entries(map).map(([k,v])=>[k,table?.[v]??catalog[v]?.[locale==='zh-Hant'?1:0]??v])))
}
function providerUI(){
 const fx=$('provider').value==='oanda'
 for(const id of ['fx-credentials','oanda-links','oanda-guide'])$(id).hidden=!fx
 for(const id of ['stock-credentials','feed-wrap','alpaca-links','alpaca-guide'])$(id).hidden=fx
 $('choose-oanda').setAttribute('aria-pressed',String(fx));$('choose-alpaca').setAttribute('aria-pressed',String(!fx))
 $('requested-market').hidden=!initialQuery;$('requested-code').textContent=initialQuery?providerQuery($('provider').value,initialQuery):''
}
function clearCredentials(){for(const id of ['token','key','secret'])$(id).value=''}
function reset(show=true){epoch++;selection++;clearInterval(timer);timer=null;client?.close();client=null;entries=[];config=null;busy=false;clearCredentials();$('market').replaceChildren();$('search').value='';$('workspace').hidden=true;$('identity').textContent=$('quote').textContent=$('detail').textContent='';if(chart){klinecharts.dispose($('chart'));chart=null}for(const id of ['provider','environment','feed','token','key','secret','consent','connect','choose-oanda','choose-alpaca'])$(id).disabled=false;$('disconnect').disabled=true;if(show)status('closed')}
function filter(preferred){const list=matchingMarkets(entries,$('search').value,config?.provider??$('provider').value),current=preferred??$('market').value;$('market').replaceChildren(...list.map(e=>new Option(e.symbol+' · '+e.name,e.symbol)));if(list.some(e=>e.symbol===current))$('market').value=current;$('refresh').disabled=!list.length;return list.length}
function mode(){return config?.provider==='oanda'?'fx':config?.feed==='sip'?'sip':'iex'}
function paintQuote(quote){
 $('quote').textContent=quote?t('bid')+' '+quote.bid+'  /  '+t('ask')+' '+quote.ask+' · '+t('quoteTime')+' '+new Date(quote.time).toLocaleString(locale)+(quote.tradeable===false?' · '+t('marketClosed'):''):t('noQuote')
}
let quoteRead=null
function readQuote(active,symbol){
 if(quoteRead?.client===active&&quoteRead.symbol===symbol)return quoteRead.promise
 const promise=active.quote(symbol).then(quote=>{
  if(active===client&&symbol===$('market').value&&(quote||!$('quote').textContent))paintQuote(quote)
  return quote
 }).finally(()=>{if(quoteRead?.promise===promise)quoteRead=null})
 quoteRead={client:active,symbol,promise}
 return promise
}
async function refreshQuote(){
 const active=client,s=selection,symbol=$('market').value
 if(!active||!symbol||document.hidden)return false
 try{
  const quote=await readQuote(active,symbol)
  if(active!==client||s!==selection)return false
  if(!quote){status('noQuote');return false}
  return true
 }catch(err){if(active===client&&s===selection)status('error',t(err.message));return false}
}
installPullRefresh($('workspace'), {locale:()=>locale, resolve(target){
 const surface=target.closest('#identity,#quote,#detail')
 if(!surface||!client||!$('market').value)return null
 return {surface,key:epoch+':'+$('market').value,refresh:refreshQuote}
}})
async function refresh({resetChart=false}={}){
 if(!client||busy||document.hidden)return
 const e=epoch,s=selection,symbol=$('market').value,period=$('period').value,entry=entries.find(x=>x.symbol===symbol)
 if(!entry){if($('market').options.length)status('loaded',$('market').options.length+' '+t('marketCount'));else status('noMarket');return}
 busy=true;const active=client
 try{
  const [bars,quote]=await Promise.allSettled([active.candles(symbol,period),readQuote(active,symbol)])
  if(epoch!==e||selection!==s)return
  if(bars.status==='rejected')throw bars.reason
  const rows=bars.value;if(!rows.length){chart?.applyNewData([]);$('quote').textContent='';status('noBars');return}
  if(!chart){chart=klinecharts.init($('chart'),{styles:'dark',timezone:'UTC',locale:chartLocale});chart.createIndicator('MA',true,{id:'candle_pane'});chart.createIndicator('VOL',false)}
  chart.applyNewData(rows,false)
  $('identity').textContent=entry.id;$('detail').textContent=t(mode())+' · '+rows.length+' '+t('bars')+' · '+t('updated')+' '+new Date().toLocaleTimeString(locale)
  if(quote.status==='rejected'){if(!$('quote').textContent)paintQuote(null);status('error',t(quote.reason.message))}
  else status('loaded',entry.symbol)
 }catch(err){if(epoch===e&&selection===s){if(resetChart)chart?.applyNewData([]);status('error',t(err.message))}}
 finally{if(epoch===e){busy=false;if(selection!==s)void refresh({resetChart:true})}}
}
function changed(){selection++;chart?.applyNewData([]);$('identity').textContent=$('quote').textContent=$('detail').textContent='';void refresh({resetChart:true})}
$('connect').onclick=async()=>{
 if(!$('consent').checked){status('initial',t('consent'));return}
 if(client)return
 const provider=$('provider').value,environment=$('environment').value,feed=$('feed').value
 const credentials={token:$('token').value,key:$('key').value,secret:$('secret').value}
 try{client=createDirectMarket({provider,environment,feed,...credentials})}catch(err){clearCredentials();status('error',t(err.message));return}
 clearCredentials();config={provider,feed};const e=++epoch,active=client
 for(const id of ['provider','environment','feed','token','key','secret','consent','connect','choose-oanda','choose-alpaca'])$(id).disabled=true
 $('disconnect').disabled=false;status('loading')
 try{
  entries=await active.catalog();if(e!==epoch)return
  if(!entries.length)throw Error('noMarket')
  entries.sort((a,b)=>a.symbol.localeCompare(b.symbol));$('workspace').hidden=false
  const query=initialQuery?providerQuery(provider,initialQuery):''
  $('search').value=query
  const exact=requestedMarket(entries,query)
  const count=filter(query?exact?.symbol:provider==='oanda'?'XAU_USD':'AAPL')
  // A handoff without an exact match presents the actual account's matches
  // rather than silently charting an unrelated default or partial ticker.
  if(query&&!exact&&count){$('market').selectedIndex=-1;status('loaded',count+' '+t('marketCount'))}
  else if(!count)status('noMarket')
  else{status('loaded',entries.length+' '+t('marketCount'));void refresh({resetChart:true})}
  timer=setInterval(()=>{if($('auto').checked)void refresh()},30000)
 }catch(err){if(e===epoch){reset(false);status('error',t(err.message))}}
}
$('disconnect').onclick=()=>reset()
$('provider').onchange=()=>{clearCredentials();providerUI()}
$('lang').onchange=async()=>{
 const value=$('lang').value
 if(!isLocale(value)||value===locale)return
 if((client||['token','key','secret'].some(id=>$(id).value))&&!await askModal(t('languageReset'),{title:uiTranslate('确认',locale),confirm:uiTranslate('确认',locale),cancel:uiTranslate('取消',locale),close:uiTranslate('关闭弹窗',locale)})){$('lang').value=locale;return}
 try{localStorage.setItem(localeKey,value)}catch{$('lang').value=locale;return}
 reset(false);location.reload()
}
for(const provider of ['oanda','alpaca'])$('choose-'+provider).onclick=()=>{if(client)return;if($('provider').value!==provider){$('provider').value=provider;clearCredentials();providerUI()}}
$('search').oninput=()=>{const prior=$('market').value;if(filter(prior)&&$('market').value!==prior)changed();else if(!$('market').value){selection++;chart?.applyNewData([]);$('identity').textContent=$('quote').textContent=$('detail').textContent='';status('noMarket')}}
$('market').onchange=changed;$('period').onchange=changed;$('refresh').onclick=()=>void refresh()
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('auto').checked)void refresh()})
window.addEventListener('pagehide',()=>reset(false))
window.addEventListener('resize',()=>chart?.resize())
if(initialProvider)$('provider').value=initialProvider
providerUI();translate();await prepareChartLocale()

{const connection=document.getElementById('connection'),guide=document.getElementById('setup-guide');if(connection&&guide){const d=document.createElement('details'),summary=document.createElement('summary');summary.textContent=guide.querySelector('h2')?.textContent||uiTranslate('使用指南');guide.before(d);d.append(summary,guide);d.open=false}mountIANavigation()}

import {createDirectMarket} from './client.mjs'
const $=id=>document.getElementById(id)
import {STRINGS} from './strings.mjs?v=2'
import {LOCALES,LOCALE_NAMES,isLocale,matchBrowserLocale} from '../i18n/locales.mjs'
import catalog from '../i18n/catalog.mjs'
const localeKey='charts.locale.v1'
let stored
try{stored=localStorage.getItem(localeKey)}catch{}
const params=new URLSearchParams(location.search),launch=params.get('app-lang')
if(isLocale(launch)){stored=launch;try{localStorage.setItem(localeKey,launch);params.delete('app-lang');history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash)}catch{}}
const locale=isLocale(stored)?stored:(navigator.languages??[]).map(matchBrowserLocale).find(Boolean)??'zh-Hans'
const words=STRINGS[locale],t=k=>words[k]??words.error
let client=null,entries=[],epoch=0,chart=null,busy=false,timer=null,selection=0,statusKey='initial',config=null
function status(key,detail=''){statusKey=key;$('status').textContent=t(key)+(detail?' · '+detail:'')}
function translate(){
 document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr'
 document.title=t('title')+' · PolyEase Charts'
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
}
function clearCredentials(){for(const id of ['token','key','secret'])$(id).value=''}
function reset(show=true){epoch++;selection++;clearInterval(timer);timer=null;client?.close();client=null;entries=[];config=null;busy=false;clearCredentials();$('market').replaceChildren();$('search').value='';$('workspace').hidden=true;$('identity').textContent=$('quote').textContent=$('detail').textContent='';if(chart){klinecharts.dispose($('chart'));chart=null}for(const id of ['provider','environment','feed','token','key','secret','consent','connect','choose-oanda','choose-alpaca'])$(id).disabled=false;$('disconnect').disabled=true;if(show)status('closed')}
function filter(preferred){const q=$('search').value.toUpperCase().replace(/[\s_/.-]/g,''),normalized=s=>s.toUpperCase().replace(/[\s_/.-]/g,'');const list=entries.filter(e=>!q||normalized(e.symbol).includes(q)||normalized(e.name).includes(q));const current=preferred??$('market').value;$('market').replaceChildren(...list.map(e=>new Option(e.symbol+' · '+e.name,e.symbol)));if(list.some(e=>e.symbol===current))$('market').value=current;$('refresh').disabled=!list.length;return list.length}
function mode(){return config?.provider==='oanda'?'fx':config?.feed==='sip'?'sip':'iex'}
function paintMeta(entry,rows,quote){$('identity').textContent=entry.id;$('detail').textContent=t(mode())+' · '+rows.length+' '+t('bars')+' · '+t('updated')+' '+new Date().toLocaleTimeString(locale);$('quote').textContent=quote?t('bid')+' '+quote.bid+'  /  '+t('ask')+' '+quote.ask+' · '+t('quoteTime')+' '+new Date(quote.time).toLocaleString(locale)+(quote.tradeable===false?' · '+t('marketClosed'):''):t('noQuote')}
async function refresh({resetChart=false}={}){
 if(!client||busy||document.hidden)return
 const e=epoch,s=selection,symbol=$('market').value,period=$('period').value,entry=entries.find(x=>x.symbol===symbol)
 if(!entry){status('noMarket');return}
 busy=true;const active=client
 try{
  const [bars,quote]=await Promise.allSettled([active.candles(symbol,period),active.quote(symbol)])
  if(epoch!==e||selection!==s)return
  if(bars.status==='rejected')throw bars.reason
  const rows=bars.value;if(!rows.length){chart?.applyNewData([]);$('quote').textContent='';status('noBars');return}
  if(!chart){chart=klinecharts.init($('chart'),{styles:'dark',timezone:'UTC',locale:chartLocale});chart.createIndicator('MA',true,{id:'candle_pane'});chart.createIndicator('VOL',false)}
  chart.applyNewData(rows,false)
  paintMeta(entry,rows,quote.status==='fulfilled'?quote.value:null)
  status('loaded',entry.symbol)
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
  entries.sort((a,b)=>a.symbol.localeCompare(b.symbol));$('workspace').hidden=false;filter(provider==='oanda'?'XAU_USD':'AAPL');status('loaded',entries.length+' '+t('marketCount'));void refresh({resetChart:true})
  timer=setInterval(()=>{if($('auto').checked)void refresh()},30000)
 }catch(err){if(e===epoch){reset(false);status('error',t(err.message))}}
}
$('disconnect').onclick=()=>reset()
$('provider').onchange=()=>{clearCredentials();providerUI()}
$('lang').onchange=()=>{
 const value=$('lang').value
 if(!isLocale(value)||value===locale)return
 if((client||['token','key','secret'].some(id=>$(id).value))&&!confirm(t('languageReset'))){$('lang').value=locale;return}
 try{localStorage.setItem(localeKey,value)}catch{$('lang').value=locale;return}
 reset(false);location.reload()
}
for(const provider of ['oanda','alpaca'])$('choose-'+provider).onclick=()=>{if(client)return;if($('provider').value!==provider){$('provider').value=provider;clearCredentials();providerUI()}}
$('search').oninput=()=>{const prior=$('market').value;if(filter(prior)&&$('market').value!==prior)changed();else if(!$('market').value){selection++;chart?.applyNewData([]);$('identity').textContent=$('quote').textContent=$('detail').textContent='';status('noMarket')}}
$('market').onchange=changed;$('period').onchange=changed;$('refresh').onclick=()=>void refresh()
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('auto').checked)void refresh()})
window.addEventListener('pagehide',()=>reset(false))
window.addEventListener('resize',()=>chart?.resize())
providerUI();translate();await prepareChartLocale()

import {createDirectMarket} from './client.mjs'
const $=id=>document.getElementById(id)
const en={title:'Stocks, Forex & Gold',intro:'Connect your own market-data account. Requests go directly from this browser to the provider; no keys or quotes are uploaded to CHATS.',provider:'Provider',environment:'Account type',practice:'Practice / paper (recommended)',live:'Live',feed:'Stock feed',token:'OANDA API token',warning:'API credentials may grant trading access. Use a practice or paper account wherever possible. CHATS only makes read-only requests. Credentials stay in page memory until disconnect or reload.',consent:'I am using my own eligible account and am permitted to access these data for personal analysis.',connect:'Connect',disconnect:'Disconnect',search:'Search symbol',market:'Market',period:'Interval',refresh:'Refresh',auto:'Update every 30 seconds',initial:'Connect a data account to begin.',loading:'Connecting to provider…',loaded:'Connected',error:'Provider request failed',noMarket:'No matching market',noBars:'No bars returned',noQuote:'No current quote',bars:'bars',fx:'OANDA midpoint · quote ticks, not traded volume',iex:'Alpaca IEX · single-venue trades · raw prices',sip:'Alpaca SIP · consolidated feed · raw prices',updated:'Received',bid:'Bid',ask:'Ask',quoteTime:'Quote time',closed:'Disconnected',marketClosed:'Not tradeable',network_or_cors:'Network or cross-origin request failed',missing_credentials:'Enter your API credentials',rate_limited:'Provider request limit reached; wait one minute',provider_401:'Invalid or expired API credentials',provider_403:'Account or data feed not authorized',no_account:'No eligible account found',invalid_data:'Invalid provider response'}
const zh={title:'美股、外汇与黄金',intro:'连接您自己的行情账户。浏览器直接请求供应商，CHATS 不接收密钥或行情数据。',provider:'数据源',environment:'账户类型',practice:'模拟账户（推荐）',live:'真实账户',feed:'美股数据流',token:'OANDA API Token',warning:'API 凭据可能拥有交易权限，建议使用模拟账户。CHATS 只发起只读请求，密钥仅保留在当前页面内存，断开或刷新即清除。',consent:'我使用自己的合资格账户，并确认有权获取数据用于个人分析。',connect:'连接',disconnect:'断开',search:'搜索代码',market:'市场',period:'周期',refresh:'刷新',auto:'每30秒更新',initial:'请先连接行情账户。',loading:'正在连接供应商…',loaded:'已连接',error:'行情请求失败',noMarket:'未找到匹配市场',noBars:'供应商未返回K线',noQuote:'暂无报价',bars:'根K线',fx:'OANDA 中间价 · 报价次数，不是实际成交量',iex:'Alpaca IEX · 单交易所真实成交 · 不复权',sip:'Alpaca SIP · 综合行情 · 不复权',updated:'接收时间',bid:'买价',ask:'卖价',quoteTime:'报价时间',closed:'已断开',marketClosed:'当前不可交易',network_or_cors:'网络或跨域请求失败',missing_credentials:'请输入 API 凭据',rate_limited:'达到请求限额，请等待一分钟',provider_401:'API 凭据无效或已过期',provider_403:'账户或行情权限不足',no_account:'未找到合资格账户',invalid_data:'供应商响应无效'}
let chinese=navigator.language.toLowerCase().startsWith('zh'),client=null,entries=[],epoch=0,chart=null,busy=false,timer=null,selection=0,statusKey='initial',config=null
const t=k=>(chinese?zh:en)[k]??k
function status(key,detail=''){statusKey=key;$('status').textContent=t(key)+(detail?' · '+detail:'')}
function translate(){document.documentElement.lang=chinese?'zh-Hans':'en';for(const el of document.querySelectorAll('[data-t]'))el.textContent=t(el.dataset.t);$('lang').textContent=chinese?'English':'中文';status(statusKey)}
function providerUI(){const fx=$('provider').value==='oanda';$('fx-credentials').hidden=!fx;$('stock-credentials').hidden=fx;$('feed-wrap').hidden=fx}
function clearCredentials(){for(const id of ['token','key','secret'])$(id).value=''}
function reset(show=true){epoch++;selection++;clearInterval(timer);timer=null;client?.close();client=null;entries=[];config=null;busy=false;clearCredentials();$('market').replaceChildren();$('search').value='';$('workspace').hidden=true;$('identity').textContent=$('quote').textContent=$('detail').textContent='';if(chart){klinecharts.dispose($('chart'));chart=null}for(const id of ['provider','environment','feed','token','key','secret','consent','connect'])$(id).disabled=false;$('disconnect').disabled=true;if(show)status('closed')}
function filter(preferred){const q=$('search').value.toUpperCase().replace(/[\s_/.-]/g,''),normalized=s=>s.toUpperCase().replace(/[\s_/.-]/g,'');const list=entries.filter(e=>!q||normalized(e.symbol).includes(q)||normalized(e.name).includes(q));const current=preferred??$('market').value;$('market').replaceChildren(...list.map(e=>new Option(e.symbol+' · '+e.name,e.symbol)));if(list.some(e=>e.symbol===current))$('market').value=current;$('refresh').disabled=!list.length;return list.length}
function mode(){return config?.provider==='oanda'?'fx':config?.feed==='sip'?'sip':'iex'}
function paintMeta(entry,rows,quote){$('identity').textContent=entry.id;$('detail').textContent=t(mode())+' · '+rows.length+' '+t('bars')+' · '+t('updated')+' '+new Date().toLocaleTimeString();$('quote').textContent=quote?t('bid')+' '+quote.bid+'  /  '+t('ask')+' '+quote.ask+' · '+t('quoteTime')+' '+new Date(quote.time).toLocaleString()+(quote.tradeable===false?' · '+t('marketClosed'):''):t('noQuote')}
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
  if(!chart){chart=klinecharts.init($('chart'),{styles:'dark',timezone:'UTC'});chart.createIndicator('MA',true,{id:'candle_pane'});chart.createIndicator('VOL',false)}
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
 for(const id of ['provider','environment','feed','token','key','secret','consent','connect'])$(id).disabled=true
 $('disconnect').disabled=false;status('loading')
 try{
  entries=await active.catalog();if(e!==epoch)return
  if(!entries.length)throw Error('noMarket')
  entries.sort((a,b)=>a.symbol.localeCompare(b.symbol));$('workspace').hidden=false;filter(provider==='oanda'?'XAU_USD':'AAPL');status('loaded',entries.length+' markets');void refresh({resetChart:true})
  timer=setInterval(()=>{if($('auto').checked)void refresh()},30000)
 }catch(err){if(e===epoch){reset(false);status('error',t(err.message))}}
}
$('disconnect').onclick=()=>reset()
$('provider').onchange=()=>{clearCredentials();providerUI()}
$('lang').onclick=()=>{chinese=!chinese;translate()}
$('search').oninput=()=>{const prior=$('market').value;if(filter(prior)&&$('market').value!==prior)changed();else if(!$('market').value){selection++;chart?.applyNewData([]);$('identity').textContent=$('quote').textContent=$('detail').textContent='';status('noMarket')}}
$('market').onchange=changed;$('period').onchange=changed;$('refresh').onclick=()=>void refresh()
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('auto').checked)void refresh()})
window.addEventListener('pagehide',()=>reset(false))
window.addEventListener('resize',()=>chart?.resize())
providerUI();translate()

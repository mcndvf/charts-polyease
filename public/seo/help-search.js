const input=document.querySelector('#help-search');
const entries=[...document.querySelectorAll('.help-entry')];
const count=document.querySelector('#help-count');
const links=[...document.querySelectorAll('.help-toc a')];
const lang=document.documentElement.lang;
const zh=lang==='zh-Hans',tw=lang==='zh-Hant';
const languageReady=import('/i18n/runtime.mjs?v=site-i18n-20261207').then(({translate})=>{
 const t=s=>translate(s,lang);
 if(!zh&&!tw){const p=document.querySelector('[data-help-ma]');if(p){p.firstChild.nodeValue=t('均线（移动平均线，MA、EMA）：打开图表的指标中心，搜索 MA 或 EMA，选择指标后添加到当前图表。')+' ';p.querySelector('a').textContent=t('打开指标中心')}reset.textContent=t('清除搜索')}
});
const indicator=entries.find(e=>e.id==='q1');
if(indicator){
 const p=document.createElement('p');p.dataset.helpMa='true';p.textContent=zh?'均线（移动平均线，MA、EMA）：打开图表的指标中心，搜索 MA 或 EMA，选择指标后添加到当前图表。':tw?'均線（移動平均線，MA、EMA）：開啟圖表的指標中心，搜尋 MA 或 EMA，選擇指標後加入目前圖表。':'Moving averages (MA, EMA): open the chart indicator center, search MA or EMA, then add the indicator to the current chart.';
 const a=document.createElement('a');a.href='/?nav=indicators&app-lang='+encodeURIComponent(lang);a.textContent=zh?'打开指标中心':tw?'開啟指標中心':'Open indicator center';p.append(' ',a);indicator.append(p);
}
const reset=document.createElement('button');reset.type='button';reset.hidden=true;reset.textContent=zh?'清除搜索':tw?'清除搜尋':'Clear search';count?.after(reset);
function filter(){
 const query=input.value.trim().toLocaleLowerCase();let shown=0;
 for(const entry of entries){const match=entry.textContent.toLocaleLowerCase().includes(query);entry.hidden=!match;if(match)shown++}
 for(const a of links){const target=entries.find(e=>a.hash==='#'+e.id);a.hidden=!!target?.hidden;}
 count.textContent=query?String(shown)+' / '+entries.length:'';reset.hidden=!(query&&!shown);
}
input?.addEventListener('input',filter);reset.onclick=()=>{input.value='';filter();input.focus()};
const toc=document.querySelector('.help-toc');
if(toc&&entries.length){const layout=document.createElement('div'),answers=document.createElement('div');layout.className='help-layout';answers.className='help-answers';toc.before(layout);layout.append(toc,answers);answers.append(...entries)}
import('/ia-navigation.mjs?v=site-i18n-20261207').then(({mountIANavigation})=>mountIANavigation());

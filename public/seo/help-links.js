// Resolve help destinations using the current application language, not the fallback Chinese href.
(() => {
 const titles={en:'Help center','zh-Hans':'帮助中心','zh-Hant':'說明中心',es:'Centro de ayuda',ko:'도움말 센터','pt-BR':'Central de ajuda',tr:'Yardım merkezi',de:'Hilfe-Center',ja:'ヘルプセンター',fr:'Centre d’aide',vi:'Trung tâm trợ giúp',id:'Pusat bantuan',ru:'Центр помощи',th:'ศูนย์ช่วยเหลือ',hi:'सहायता केंद्र',ar:'مركز المساعدة',uk:'Центр допомоги'};
 function match(value){
  const s=String(value||'').toLowerCase();
  if(/^zh-(hant|tw|hk|mo)/.test(s))return 'zh-Hant';
  if(/^zh(?:-|$)/.test(s))return 'zh-Hans';
  if(/^pt(?:-|$)/.test(s))return 'pt-BR';
  return Object.keys(titles).find(l=>l.toLowerCase()===s)||Object.keys(titles).find(l=>l===s.split('-')[0]);
 }
 let stored;try{stored=localStorage.getItem('charts.locale.v1')}catch{}
 function update(){
  const locale=match(new URLSearchParams(location.search).get('app-lang'))||match(stored)||(navigator.languages||[]).map(match).find(Boolean)||match(document.documentElement.lang)||'en';
  for(const a of document.querySelectorAll('a[href*="/help/"]')){
   if(!a.dataset.helpAnchor){a.dataset.helpAnchor=new URL(a.href).hash||'none'}
   a.href='/'+locale+'/help/'+(a.dataset.helpAnchor==='none'?'':a.dataset.helpAnchor);
   const label=a.querySelector('[data-help-label]');
   if(label)label.textContent=titles[locale];else a.textContent=titles[locale];
   if(label){a.setAttribute('aria-label',titles[locale]);a.title=titles[locale];}
  }
 }
 update();
})();

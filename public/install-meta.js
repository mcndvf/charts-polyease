(()=> {
 const names={"en":"Charts","zh-Hans":"Charts 图表","zh-Hant":"Charts 圖表","es":"Charts","ko":"Charts","pt-BR":"Charts","tr":"Charts","de":"Charts","ja":"Charts","fr":"Charts","vi":"Charts","id":"Charts","ru":"Charts","th":"Charts","hi":"Charts","ar":"Charts","uk":"Charts"};
 let lang;
 try{lang=localStorage.getItem('charts.locale.v1')}catch{}
 const launch=new URLSearchParams(location.search).get('app-lang');
 if(Object.hasOwn(names,launch)||!Object.hasOwn(names,lang)){
  const browser=(navigator.languages??[]).map(raw=>{const tag=raw.toLowerCase();if(/^zh-(hant|tw|hk|mo)/.test(tag))return 'zh-Hant';if(/^zh(?:-|$)/.test(tag))return 'zh-Hans';if(/^pt(?:-|$)/.test(tag))return 'pt-BR';return Object.keys(names).find(x=>x.toLowerCase()===tag)||Object.keys(names).find(x=>x===tag.split('-')[0])}).find(Boolean);
  lang=Object.hasOwn(names,launch)?launch:browser??'zh-Hans';
  if(Object.hasOwn(names,launch))try{localStorage.setItem('charts.locale.v1',lang)}catch{}
 }
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.querySelector('meta[name="apple-mobile-web-app-title"]').content=names[lang];
 const link=document.createElement('link');link.rel='manifest';link.href='/manifest-'+lang+'.json';document.head.append(link);
})()

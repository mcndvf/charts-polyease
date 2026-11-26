(()=> {
 const names={'en':'Charts','zh-Hans':'Charts 图表','zh-Hant':'Charts 圖表'};
 let lang;
 try{lang=localStorage.getItem('charts.locale.v1')}catch{}
 if(!Object.hasOwn(names,lang)){
  const launch=new URLSearchParams(location.search).get('app-lang');
  lang=Object.hasOwn(names,launch)?launch:'zh-Hans';
  if(Object.hasOwn(names,launch))try{localStorage.setItem('charts.locale.v1',lang)}catch{}
 }
 document.documentElement.lang=lang;
 document.querySelector('meta[name="apple-mobile-web-app-title"]').content=names[lang];
 const link=document.createElement('link');link.rel='manifest';link.href='/manifest-'+lang+'.json';document.head.append(link);
})()

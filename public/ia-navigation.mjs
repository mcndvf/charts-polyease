// Shared navigation for secondary workspaces. Only navigates; never signs or submits orders.
import {translate,locale} from './i18n/runtime.mjs'
import {chartPalette,paletteTone} from './chart-palette.mjs'
import {actionIcon} from './ui-action-icons.mjs'
const research=[['智能扫描预览','/v3/'],['专业订单流','/pro/'],['外汇参考','/macro/'],['基本面','/fundamentals/'],['AI 研究','/ai/']]
const strategy=[['历史研究','/?nav=research'],['回放与回测','/?nav=replay'],['组合回测','/portfolio/'],['Pine 脚本实验室','/pine/']]
const data=[['多市场','/markets/'],['美股、外汇与黄金','/traditional/'],['数据源','/data/']]
const support=[['账户与同步','/account/'],['提醒管理','/?nav=alerts'],['TradingView 迁移助手','/migrate/'],['帮助中心','help'],['软件许可','/source/'],['使用指南','/zh-Hans/'],['English guides','/en/'],['繁體指南','/zh-Hant/'],['X @polyease','https://x.com/polyease'],['PolyEase 交易 ↗','/account/api/trade-handoff']]
export function mountIANavigation(){
 if(document.querySelector('.ia-site-nav')||document.getElementById('view-chart'))return
 let activeLocale=location.pathname.includes('/help/')?document.documentElement.lang:locale;const lang=()=>activeLocale
 const t=k=>translate(k,lang())
 const path=location.pathname, wallet=path.startsWith('/wallet-research/')
 const nav=document.createElement('nav');nav.className='ia-site-nav';nav.setAttribute('aria-label',t('更多功能'))
 const desk=document.createElement('div');desk.className='ia-site-desktop site-primary-nav'
 const phone=document.createElement('div');phone.className='ia-site-phone'
 const link=(label,url,icon=null,alternate=null)=>{const a=document.createElement('a');a.href=url==='help'?'/'+lang()+'/help/':url;a.dataset.iaLabel=alternate||label;if(url.startsWith('https://')||url==='/account/api/trade-handoff'){a.target='_blank';a.rel='noopener noreferrer'};if(url==='help')a.dataset.iaHelp='true';if(icon)a.append(actionIcon(icon));const span=document.createElement('span');span.textContent=t(alternate||label);a.append(span);if((wallet&&url==='/wallet-research/')||(!url.includes('?')&&url!=='/'&&path===url))a.setAttribute('aria-current','page');return a}
 const group=(heading,rows,extra=[])=>{const d=document.createElement('details'),s=document.createElement('summary'),box=document.createElement('div');s.dataset.iaLabel=heading;s.textContent=t(heading)+' ⌄';box.className='ia-site-menu';for(const [title,items] of [[heading,rows],...extra]){const section=document.createElement('div');section.className='ia-menu-group';const h=document.createElement('strong');h.textContent=t(title);h.dataset.iaGroupLabel=title;section.append(h);for(const [k,u,alt] of items)section.append(link(k,u,null,alt));box.append(section)}d.append(s,box);if(box.querySelector('[aria-current=page]'))s.setAttribute('aria-current','page');return d}
 desk.append(link('图表','/'),link('钱包研究','/wallet-research/'),link('交易','/?nav=trade','trade'),group('市场研究',research,[['数据与连接',data]]),group('策略工具',strategy),group('帮助与支持',support),link('查找功能','/?nav=search','search'))
 for(const [label,url,icon] of [['行情','/?nav=markets','watch'],['图表','/','chart'],['钱包','/wallet-research/','wallet'],['交易','/?nav=trade','trade'],['更多','/?nav=more','more']])phone.append(link(label,url,icon))
 nav.append(desk,phone)
 const style=document.createElement('link');style.rel='stylesheet';style.href='/ia-navigation.css?v=stable-shell-20261204';document.head.append(style)
 const header=document.querySelector('body>header')
 if(header){
  const original=header.querySelector(':scope>.brand,:scope>.research-brand')
  const brand=document.createElement('a');brand.className='site-shell-brand';brand.href='/';brand.setAttribute('aria-label','PolyEase Charts')
  const image=document.createElement('img');image.src='/icon.svg';image.alt='';brand.append(image,document.createTextNode('Charts'))
  if(original){original.classList.add('site-shell-original-brand');original.hidden=true}
  header.prepend(brand);header.after(nav);header.classList.add('site-shell-header')
 }else document.body.prepend(nav)
 const shellStyle=document.createElement('link');shellStyle.rel='stylesheet';shellStyle.href='/site-shell.css?v=stable-shell-20261204';document.head.append(shellStyle)
 if(document.querySelector('link[href*="/seo/guide.css"]'))document.body.classList.add('site-shell-document')
 if(location.pathname==='/traditional/')document.body.classList.add('site-shell-traditional')
 const applyPalette=()=>{const light=document.body.classList.contains('light'),p=chartPalette(light?'light':'dark',localStorage.getItem('charts.direction.v1')||'standard',paletteTone());document.documentElement.classList.toggle('site-shell-light',light);document.documentElement.style.backgroundColor=p.bg;for(const [k,v] of Object.entries({bg:p.bg,panel:p.panel,line:p.border,text:p.text,muted:p.muted,blue:p.accent,accent:p.accent,'ux-accent':p.accent,'market-up':p.up,'market-down':p.down,risk:p.risk,reward:p.reward}))document.body.style.setProperty('--'+k,v)}
 const syncTheme=()=>{try{const light=JSON.parse(localStorage.getItem('charts-v1')||'null')?.theme==='light';document.body.classList.toggle('light',light);applyPalette()}catch{}}
 syncTheme()
 if(header&&!header.querySelector('#wr-theme,#research-theme,#pine-theme,#theme')){
  const toggle=document.createElement('button');toggle.type='button';toggle.className='site-shell-theme';toggle.setAttribute('aria-label',t('切换主题'));const paint=()=>toggle.textContent=document.body.classList.contains('light')?'☾':'☀';paint()
  toggle.onclick=()=>{try{const state=JSON.parse(localStorage.getItem('charts-v1')||'null')??{};state.theme=document.body.classList.contains('light')?'dark':'light';localStorage.setItem('charts-v1',JSON.stringify(state));syncTheme();paint()}catch{}}
  header.append(toggle)
 }
 new MutationObserver(applyPalette).observe(document.body,{attributes:true,attributeFilter:['class']})

 document.body.classList.add('ia-secondary-page')
 document.addEventListener('click',e=>{for(const d of desk.querySelectorAll('details[open]'))if(!d.contains(e.target))d.open=false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of desk.querySelectorAll('details[open]')){d.open=false;d.querySelector('summary').focus()}})
 document.addEventListener('charts:locale-changed',e=>{activeLocale=e.detail||document.documentElement.lang||locale;for(const h of nav.querySelectorAll('[data-ia-group-label]'))h.textContent=t(h.dataset.iaGroupLabel);for(const el of nav.querySelectorAll('[data-ia-label]')){const label=t(el.dataset.iaLabel);if(el.dataset.iaHelp)el.href='/'+lang()+'/help/';if(el.tagName==='SUMMARY')el.textContent=label+' ⌄';else {const span=el.querySelector('span');if(span)span.textContent=label;else el.textContent=label}}})
}
export function mountSectionLinks(host,entries){
 if(!host||host.querySelector(':scope>.ia-section-links'))return
 const nav=document.createElement('nav');nav.className='ia-section-links'
 for(const [label,target] of entries){if(!target||!label)continue;const a=document.createElement('a');a.textContent=label;a.href='#'+target.id;nav.append(a);target.classList.add('ia-section-target')}
 if(nav.childElementCount)host.prepend(nav)
}

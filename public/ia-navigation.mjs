// Shared navigation for secondary workspaces. Only navigates; never signs or submits orders.
import {translate,locale} from './i18n/runtime.mjs'
import {actionIcon} from './ui-action-icons.mjs'
const research=[['智能扫描','/v3/'],['专业订单流','/pro/'],['外汇参考','/macro/'],['基本面','/fundamentals/'],['AI 研究','/ai/']]
const strategy=[['历史研究','/?nav=research'],['回放与回测','/?nav=replay'],['组合回测','/portfolio/'],['Pine 脚本实验室','/pine/']]
const data=[['导入多市场历史行情','/markets/'],['美股、外汇与黄金','/traditional/'],['数据来源','/data/']]
const support=[['账户与同步','/account/'],['提醒管理','/?nav=alerts'],['TradingView 迁移助手','/migrate/'],['帮助中心','help'],['软件许可','/source/']]
export function mountIANavigation(){
 if(document.querySelector('.ia-site-nav')||document.getElementById('view-chart'))return
 const lang=()=>document.documentElement.lang||locale
 const t=k=>translate(k,lang())
 const path=location.pathname, wallet=path.startsWith('/wallet-research/')
 const nav=document.createElement('nav');nav.className='ia-site-nav';nav.setAttribute('aria-label',t('更多功能'))
 const desk=document.createElement('div');desk.className='ia-site-desktop'
 const phone=document.createElement('div');phone.className='ia-site-phone'
 const link=(label,url,icon=null,alternate=null)=>{const a=document.createElement('a');a.href=url==='help'?'/'+lang()+'/help/':url;a.dataset.iaLabel=alternate||label;if(url==='help')a.dataset.iaHelp='true';if(icon)a.append(actionIcon(icon));const span=document.createElement('span');span.textContent=t(alternate||label);a.append(span);if((wallet&&url==='/wallet-research/')||(!url.includes('?')&&url!=='/'&&path===url))a.setAttribute('aria-current','page');return a}
 const group=(heading,rows)=>{const d=document.createElement('details'),s=document.createElement('summary'),box=document.createElement('div');s.dataset.iaLabel=heading;s.textContent=t(heading)+' ⌄';box.className='ia-site-menu';for(const [k,u,alt] of rows)box.append(link(k,u,null,alt));d.append(s,box);return d}
 desk.append(link('图表','/'),link('钱包研究','/wallet-research/'),link('交易中心','/?nav=trade'),group('市场研究',[...research,...data]),group('策略工具',strategy),group('帮助与支持',support),link('查找功能','/?nav=search','search'))
 for(const [label,url,icon] of [['行情','/?nav=markets','watch'],['图表','/','chart'],['钱包','/wallet-research/','wallet'],['交易中心','/?nav=trade','trade'],['更多','/?nav=more','more']])phone.append(link(label,url,icon))
 nav.append(desk,phone)
 const style=document.createElement('link');style.rel='stylesheet';style.href='/ia-navigation.css?v=20261204b';document.head.append(style)
 const header=document.querySelector('body>header')
 if(header)header.append(nav);else document.body.prepend(nav)
 document.body.classList.add('ia-secondary-page')
 document.addEventListener('click',e=>{for(const d of desk.querySelectorAll('details[open]'))if(!d.contains(e.target))d.open=false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of desk.querySelectorAll('details[open]')){d.open=false;d.querySelector('summary').focus()}})
 document.addEventListener('charts:locale-changed',()=>{for(const el of nav.querySelectorAll('[data-ia-label]')){const label=t(el.dataset.iaLabel);if(el.dataset.iaHelp)el.href='/'+lang()+'/help/';if(el.tagName==='SUMMARY')el.textContent=label+' ⌄';else {const span=el.querySelector('span');if(span)span.textContent=label;else el.textContent=label}}})
}
export function mountSectionLinks(host,entries){
 if(!host||host.querySelector(':scope>.ia-section-links'))return
 const nav=document.createElement('nav');nav.className='ia-section-links'
 for(const [label,target] of entries){if(!target||!label)continue;const a=document.createElement('a');a.textContent=label;a.href='#'+target.id;nav.append(a);target.classList.add('ia-section-target')}
 if(nav.childElementCount)host.prepend(nav)
}

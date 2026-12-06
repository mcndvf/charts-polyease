import {installModalPolicy,dismissModal} from './modal-policy.mjs'
import {loginURL} from './login-entry.mjs'
import {readPageSession} from './page-session.mjs'
// Shared navigation for secondary workspaces. Only navigates; never signs or submits orders.
import {translate,locale,initLocaleUI} from './i18n/runtime.mjs'
import {chartPalette,paletteTone} from './chart-palette.mjs'
import {actionIcon} from './ui-action-icons.mjs'
const research=[['智能扫描','/v3/'],['专业订单流','/pro/'],['外汇参考','/macro/'],['基本面','/fundamentals/'],['AI 研究','/ai/']]
const strategy=[['历史研究','/?nav=research'],['回放与回测','/?nav=replay'],['组合回测','/portfolio/'],['Pine 脚本实验室','/pine/'],['TradingView 迁移助手','/migrate/']]
const data=[['导入多市场历史行情','/markets/'],['美股、外汇与黄金','/traditional/']]
const support=[['帮助中心','help'],['数据源','/data/'],['软件许可','/source/'],['使用指南','guide'],['X @polyease','https://x.com/polyease'],['PolyEase 交易 ↗','/account/api/trade-handoff']]
export function mountIANavigation(){
 if(document.querySelector('.ia-site-nav')||document.getElementById('view-chart'))return
 let activeLocale=/^\/(?:[a-z]{2}(?:-[A-Za-z]+)?)(?:\/|$)/.test(location.pathname)?document.documentElement.lang:locale;const lang=()=>activeLocale
 const t=k=>translate(k,lang())
 const path=location.pathname, wallet=/\/wallet-research\//.test(path)
 const nav=document.createElement('nav');nav.className='ia-site-nav';nav.setAttribute('aria-label',t('更多功能'))
 const desk=document.createElement('div');desk.className='ia-site-desktop site-primary-nav'
 const phone=document.createElement('div');phone.className='ia-site-phone'
 const link=(label,url,icon=null,alternate=null)=>{const a=document.createElement('a');a.href=url==='help'?'/'+lang()+'/help/':url==='guide'?'/'+lang()+'/':url;a.dataset.iaLabel=alternate||label;if(url.startsWith('https://')||url==='/account/api/trade-handoff'){a.target='_blank';a.rel='noopener noreferrer'};if(url==='help')a.dataset.iaHelp='true';if(url==='guide')a.dataset.iaGuide='true';if(icon)a.append(actionIcon(icon));const span=document.createElement('span');span.textContent=t(alternate||label);a.append(span);if((wallet&&url==='/wallet-research/')||(!url.includes('?')&&url!=='/'&&path===url))a.setAttribute('aria-current','page');return a}
 const group=(heading,rows,extra=[])=>{const d=document.createElement('details'),s=document.createElement('summary'),box=document.createElement('div');s.dataset.iaLabel=heading;s.textContent=t(heading)+' ⌄';box.className='ia-site-menu';for(const [title,items] of [[heading,rows],...extra]){const section=document.createElement('div');section.className='ia-menu-group';const h=document.createElement('strong');h.textContent=t(title);h.dataset.iaGroupLabel=title;section.append(h);for(const [k,u,alt] of items)section.append(link(k,u,null,alt));box.append(section)}d.append(s,box);if(box.querySelector('[aria-current=page]'))s.setAttribute('aria-current','page');return d}
 desk.append(link('图表','/'),link('钱包排行','/wallet-research/'),link('交易','/?nav=trade','trade'),group('市场研究',research,[['数据与连接',data]]),group('策略工具',strategy),group('帮助与支持',support))
 for(const [label,url,icon] of [['行情','/?nav=markets','watch'],['图表','/','chart'],['钱包排行','/wallet-research/','wallet'],['交易','/?nav=trade','trade'],['更多','/?nav=more','more']])phone.append(link(label,url,icon))
 nav.append(phone)
 const more=phone.querySelector('a[href="/?nav=more"]')
 if(more){more.href='#site-more';more.setAttribute('aria-haspopup','dialog');more.onclick=e=>{e.preventDefault();openSiteMore({language:lang()})}}

 const style=document.createElement('link');style.rel='stylesheet';style.href='/ia-navigation.css?v=ux-audit-20261205';document.head.append(style)
 const header=document.querySelector('body>header')
 if(header){
  const original=header.querySelector(':scope>.brand,:scope>.research-brand')
  const brand=document.createElement('a');brand.className='site-shell-brand';brand.href='/';brand.setAttribute('aria-label','PolyEase Charts')
  const image=document.createElement('img');image.src='/icon.svg';image.alt='';brand.append(image,document.createTextNode('Charts'))
  if(original){original.classList.add('site-shell-original-brand');original.hidden=true}
  header.prepend(brand);brand.after(desk);header.after(nav);header.classList.add('site-shell-header','site-unified-header')
 }else {nav.prepend(desk);document.body.prepend(nav)}
 if(!document.querySelector('link[href*="/modal-ui.css"]')){const modalStyle=document.createElement('link');modalStyle.rel='stylesheet';modalStyle.href='/modal-ui.css?v=modal-consistency-20261206';document.head.append(modalStyle)}
 const shellStyle=document.createElement('link');shellStyle.rel='stylesheet';shellStyle.href='/site-shell.css?v=site-width-20261205';document.head.append(shellStyle)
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

 document.body.classList.add('ia-secondary-page','site-workflow')
 if(!document.querySelector('body>footer')){
  // One shared footer for feature pages: help, data, licences and the research notice.
  const f=document.createElement('footer');f.className='site-shared-footer'
  for(const [label,url] of [['帮助中心','help'],['数据源','/data/'],['软件许可','/source/'],['X @polyease','https://x.com/polyease']])f.append(link(label,url))
  const note=document.createElement('span');note.dataset.iaLabel='仅供研究，不构成投资建议。';note.textContent=t('仅供研究，不构成投资建议。');f.append(note);document.body.append(f)
 }
 if(header){
  const brand=header.querySelector('.site-shell-brand')
  // Retain feature-specific controls in their existing page. Reuse its theme
  // button; the common account link never creates or signs orders.
  const utility=document.createElement('div');utility.className='site-public-actions'
  const bell=link('提醒','/v3/#monitorTitle','alert');bell.className='site-icon-link';bell.title=t('提醒');bell.setAttribute('aria-label',t('提醒'))
  const account=link('登录',path==='/account/'?'/account/':loginURL(path+location.search+location.hash),'account');account.className='site-account-link';account.setAttribute('aria-label',t('账户与同步'));account.title=t('账户与同步')
  // Read only the existing session, without wallet prompts.
  const paintSession=session=>{if(session?.binding)account.href='/account/';else if(path!=='/account/')account.href=loginURL(path+location.search+location.hash);account.querySelector('span').textContent=session?.binding?(session.address?session.address.slice(0,6)+'…'+session.address.slice(-4):t('账户')):t('登录');account.classList.toggle('site-signed-in',!!session?.binding)};
  readPageSession().then(paintSession).catch(()=>{});window.addEventListener('charts:acquisition-session',e=>paintSession(e.detail))
  const theme=header.querySelector('#wr-theme,#research-theme,#pine-theme,#theme,.site-shell-theme')
  const nativeLanguage=header.querySelector('select#language')
  // Use the shared globe entry; keep the original feature's select and its event
  // handlers available to the feature, but don't display two language controls.
  if(nativeLanguage){const label=nativeLanguage.closest('label');(label?.parentElement===header?label:nativeLanguage).classList.add('site-context-hidden')}
  if(!header.querySelector('#site-language'))initLocaleUI({translateStatic:false})
  const language=header.querySelector('.locale-selector')
  // Page-specific header actions stay accessible in a contextual strip.
  const context=document.createElement('div');context.className='site-context-strip'
  const follow=header.querySelector('.follow-notice-link')
  if(follow){context.append(follow)}
  for(const child of [...header.children])if(child!==brand&&child!==desk&&child!==theme&&child!==language&&child!==utility&&child!==nativeLanguage&&!(nativeLanguage&&child.contains(nativeLanguage))&&!child.hidden&&!child.matches('.site-shell-original-brand')){if(child.matches('a')&&!child.matches('.research-back,.account-back,#back,.help-entry-link')&&!/^(\/|\/[^/]+\/help\/)$/.test(child.getAttribute('href')||''))context.append(child);else if(child.matches('button')&&child.id&&!child.matches('#wr-theme,#research-theme,#pine-theme,#theme'))context.append(child);else child.classList.add('site-context-hidden')}
  utility.prepend(bell);if(language)utility.append(language);if(theme)utility.append(theme);utility.append(account);header.append(utility)
  if(context.childElementCount){const main=document.querySelector('body>main,body>section');const intro=main?.querySelector(':scope>.research-intro,:scope>.wr-heading,:scope>.intro,:scope>.pine-intro,:scope>h1');if(intro)intro.after(context);else if(main)main.prepend(context);else nav.after(context)}
 }

 document.addEventListener('click',e=>{for(const d of desk.querySelectorAll('details[open]'))if(!d.contains(e.target))d.open=false})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const d of desk.querySelectorAll('details[open]')){d.open=false;d.querySelector('summary').focus()}})
 document.addEventListener('charts:locale-changed',e=>{activeLocale=e.detail||document.documentElement.lang||locale;for(const h of desk.querySelectorAll('[data-ia-group-label]'))h.textContent=t(h.dataset.iaGroupLabel);for(const el of [...desk.querySelectorAll('[data-ia-label]'),...phone.querySelectorAll('[data-ia-label]')]){const label=t(el.dataset.iaLabel);if(el.dataset.iaHelp)el.href='/'+lang()+'/help/';if(el.dataset.iaGuide)el.href='/'+lang()+'/';if(el.tagName==='SUMMARY')el.textContent=label+' ⌄';else {const span=el.querySelector('span');if(span)span.textContent=label;else el.textContent=label}}})
}
export function openSiteMore({navigate,language=locale}={}){
 const existing=document.querySelector('#site-more-dialog');if(existing?.open)return
 const d=document.createElement('dialog');d.id='site-more-dialog';d.className='site-more-dialog';d.setAttribute('aria-label',translate('更多功能',language))
 const t=k=>translate(k,language),head=document.createElement('div'),title=document.createElement('h2'),close=document.createElement('button')
 title.textContent=t('更多功能');close.type='button';close.textContent='×';close.setAttribute('aria-label',t('关闭弹窗'));close.className='modal-close';close.onclick=()=>dismissModal(d);head.className='site-more-head modal-head';head.append(title,close);d.append(head)
 for(const [name,items] of [['市场研究',research],['策略工具',strategy],['数据与连接',data],['帮助与支持',support]]){
  const section=document.createElement('section'),h=document.createElement('h3');h.textContent=t(name);section.append(h)
  const list=document.createElement('div');list.className='site-more-list'
  for(const [label,url] of items){const a=document.createElement('a');a.textContent=t(label);a.href=url==='help'?'/'+language+'/help/':url==='guide'?'/'+language+'/':url;if(url.startsWith('https://')||url==='/account/api/trade-handoff'){a.target='_blank';a.rel='noopener noreferrer'}a.onclick=e=>{if(navigate?.(url)){e.preventDefault();d.close()}};list.append(a)}
  section.append(list);d.append(section)
 }
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);installModalPolicy(d);d.showModal()
}
export function mountSectionLinks(host,entries){
 if(!host||host.querySelector(':scope>.ia-section-links'))return
 const nav=document.createElement('nav');nav.className='ia-section-links'
 for(const [label,target] of entries){if(!target||!label)continue;const a=document.createElement('a');a.textContent=label;a.href='#'+target.id;nav.append(a);target.classList.add('ia-section-target')}
 if(nav.childElementCount){const intro=host.querySelector(':scope>.research-intro,:scope>.pine-intro,:scope>h1,:scope>h2');if(intro)intro.after(nav);else host.prepend(nav)}
}

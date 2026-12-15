"""Generate static localized entry pages and reciprocal alternates without network access."""
from pathlib import Path
import json, html, re, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/'public'
origin='https://chats.polyease.app'
data=json.loads((ROOT/'tools/reference/i18n-seo-copy.json').read_text())
INDEXED=json.loads((ROOT/'tools/reference/seo-index-locales.json').read_text())['indexed']
robots=lambda l:'index,follow,max-image-preview:large' if l in INDEXED else 'noindex,follow'
names={'en':'English','zh-Hans':'简体中文','zh-Hant':'繁體中文',**{l:d['language'] for l,d in data.items()}}
suffixes=['','learn/multi-chart-layout/','learn/wallet-trade-markers/','learn/technical-analysis/']
LANGUAGE_LABEL={'en': 'Language', 'zh-Hans': '语言', 'zh-Hant': '語言', 'es': 'Idioma', 'ko': '언어', 'pt-BR': 'Idioma', 'tr': 'Dil', 'de': 'Sprache', 'ja': '言語', 'fr': 'Langue', 'vi': 'Ngôn ngữ', 'id': 'Bahasa', 'ru': 'Язык', 'th': 'ภาษา', 'hi': 'भाषा', 'ar': 'اللغة', 'uk': 'Мова'}
help_copy=json.loads((ROOT/'tools/reference/help-center.json').read_text())
help_extra=json.loads((ROOT/'tools/reference/help-center-extra.json').read_text())
help_suffix='help/'
migration_help=json.loads((ROOT/'tools/reference/help-center-migration.json').read_text())
esc=lambda s:html.escape(s,quote=True)
def url(l,s):return f'{origin}/{l}/{s}'
def alternates(s):return '\n'.join(f'<link rel="alternate" hreflang="{l}" href="{url(l,s)}">' for l in names if l in INDEXED)+'\n'+f'<link rel="alternate" hreflang="x-default" href="{url("en",s)}">'
def nav(s):return ' '.join(f'<a href="{url(l,s)}" hreflang="{l}" lang="{l}">{esc(n)}</a>' for l,n in names.items())
for l,d in data.items():
 for idx,s in enumerate(suffixes):
  title,desc=d['pages'][idx]; full=title+' | PolyEase Charts'
  h=esc(full);de=esc(desc);u=url(l,s);social='social.png?v=multi-market-20261202' if idx==0 else 'social.png'
  ld=json.dumps({"@context":"https://schema.org","@type":"WebPage","name":full,"description":desc,"url":u,"inLanguage":l,"isPartOf":{"@type":"WebSite","name":"PolyEase Charts","url":origin+"/"}},ensure_ascii=False).replace('<','\\u003c')
  related=''.join(f'<li><a href="{url(l,other)}">{esc(d["pages"][j][0])}</a><p>{esc(d["pages"][j][1])}</p></li>' for j,other in enumerate(suffixes) if j!=idx)
  direction='rtl' if l=='ar' else 'ltr'
  text=f'''<!doctype html>
<html lang="{l}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h}</title>
<meta name="description" content="{de}">
<link rel="canonical" href="{u}">
<meta name="robots" content="{robots(l)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PolyEase Charts">
<meta property="og:title" content="{h}">
<meta property="og:description" content="{de}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{origin}/seo/{social}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{h}">
<meta name="twitter:description" content="{de}">
<meta name="twitter:image" content="{origin}/seo/{social}">
{alternates(s)}
<script type="application/ld+json">{ld}</script>
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/seo/guide.css"></head>
<body><header><a class="brand" href="/?app-lang={l}"><img src="/icon.svg" width="28" height="28" alt="">PolyEase Charts</a><details class="guide-languages"><summary>{esc(d["menu"])} · {esc(d["language"])}</summary><nav aria-label="{esc(d["menu"])}">{nav(s)}</nav></details></header>
<main><article><h1>{esc(title)}</h1><p class="intro">{de}</p><a class="cta" href="/?app-lang={l}">{esc(d["open"])}</a></article><section><h2>{esc(d["guides"])}</h2><ul>{related}</ul></section></main>
<footer><p>{esc(d["disclaimer"])}</p><a href="/data/">{esc(d["data"])}</a> · <a href="/source/">{esc(d["licenses"])}</a> · <a href="https://polyease.app/">PolyEase</a></footer></body></html>
'''
  p=PUBLIC/l/s/'index.html';p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text)
for l in names:
 copy=help_copy.get(l)
 if not copy:
  d=data[l]
  labels={'es':('Centro de ayuda','Buscar ayuda'),'de':('Hilfe-Center','Hilfe durchsuchen'),'fr':('Centre d’aide','Rechercher dans l’aide'),'pt-BR':('Central de ajuda','Buscar ajuda'),'ja':('ヘルプセンター','ヘルプを検索'),'ko':('도움말 센터','도움말 검색'),'tr':('Yardım merkezi','Yardımda ara'),'vi':('Trung tâm trợ giúp','Tìm kiếm trợ giúp'),'id':('Pusat bantuan','Cari bantuan'),'ru':('Центр помощи','Поиск справки'),'th':('ศูนย์ช่วยเหลือ','ค้นหาความช่วยเหลือ'),'hi':('सहायता केंद्र','सहायता खोजें'),'ar':('مركز المساعدة','البحث في المساعدة'),'uk':('Центр допомоги','Пошук довідки')}
  copy=list(labels[l])
  for title,description in d['pages'][:3]:
   copy.extend([title,description])
  copy[5]+=' '+d['pages'][3][1]
  copy.extend(help_extra[l])
 title,search,*qa=copy
 qa.extend(migration_help[l][:2])
 u=url(l,help_suffix);direction='rtl' if l=='ar' else 'ltr'
 # Screenshots are cropped from the public production UI, one for each locale.
 shots={3:'scan',4:'alert',5:'pine'}
 targets={0:'/?app-lang='+l,1:'/'+l+'/learn/multi-chart-layout/',2:'/?app-lang='+l,3:'/v3/?app-lang='+l,4:'/v3/?app-lang='+l+'#monitorTitle',5:'/pine/?app-lang='+l,6:'/?app-lang='+l,7:'/?app-lang='+l+'#tradingview-migration'}
 def screenshot(i):
  if i==7:return f'<p><a href="/migrate/example.json" download>{esc(migration_help[l][2])} (JSON)</a> · <a href="https://www.tradingview.com/support/solutions/43000487233-how-to-import-or-export-a-watchlist/" target="_blank" rel="noopener noreferrer">{esc(migration_help[l][3])}</a></p>'
  if i not in shots:return ''
  name=l+'-'+shots[i]+'.png'
  image=PUBLIC/'seo/help-screens'/name
  if not image.exists():return ''
  import struct
  width,height=struct.unpack('>II',image.read_bytes()[16:24])
  caption=qa[i*2]
  return f'<figure class="help-figure"><img src="/seo/help-screens/{name}" width="{width}" height="{height}" loading="lazy" decoding="async" alt="{esc(caption)} — PolyEase Charts"><figcaption>{esc(caption)} · PolyEase Charts</figcaption></figure>'
 # Native HTML navigation is usable without JavaScript and directly linkable.
 toc='<nav class="help-toc" aria-label="'+esc(title)+'">'+''.join(f'<a href="#q{i}">{esc(qa[i*2])}</a>' for i in range(len(qa)//2))+'</nav>'
 def answer(i):
  value=qa[i*2+1]
  if i!=7:return '<p>'+esc(value)+'</p>'
  # Keep the three numbered steps visually separate in every language.
  pieces=re.split(r'(?=(?:第二步：|第三步：|(?<!\S)[23]\.\s))',value)
  return ''.join('<p>'+esc(piece.strip())+'</p>' for piece in pieces if piece.strip())
 entries=''.join(f'<section class="help-entry" id="q{i}"><h2>{esc(qa[i*2])}</h2>{answer(i)}{screenshot(i)}<p><a class="help-action" href="{targets.get(i,"/?app-lang="+l)}">{esc(data[l]['open'] if l in data else {'en':'Open charts','zh-Hans':'打开功能','zh-Hant':'開啟功能'}[l])} →</a></p></section>' for i in range(len(qa)//2))
 ld=json.dumps({'@context':'https://schema.org','@type':'FAQPage','inLanguage':l,'mainEntity':[{'@type':'Question','name':qa[i*2],'acceptedAnswer':{'@type':'Answer','text':qa[i*2+1]}} for i in range(len(qa)//2)]},ensure_ascii=False).replace('<','\\u003c')
 feature_link='<p><a href="/features/#product-facts">Product facts, access, fees and limits</a></p>' if l=='en' else ''
 page=f'''<!doctype html><html lang="{l}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | PolyEase Charts</title><meta name="description" content="{esc(' · '.join(qa[6:12:2]))}"><meta name="robots" content="{robots(l)}"><link rel="canonical" href="{u}"><meta property="og:image" content="{origin}/seo/social.png"><meta name="twitter:card" content="summary_large_image">{alternates(help_suffix)}<script type="application/ld+json">{ld}</script><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/seo/guide.css"></head><body><header><a class="brand" href="/?app-lang={l}">PolyEase Charts</a><details class="guide-languages"><summary>{esc(names[l])}</summary><nav aria-label="{esc(LANGUAGE_LABEL[l])}">{nav(help_suffix)}</nav></details></header><main><h1>{esc(title)}</h1><label class="help-search">{esc(search)} <input type="search" id="help-search" placeholder="{esc(search)}" autocomplete="off"></label><p id="help-count" role="status"></p>{toc}{entries}{feature_link}<p><a href="/{l}/">{esc(data[l]['guides']) if l in data else esc(title)}</a> · <a href="/?app-lang={l}">{esc(data[l]['open']) if l in data else {'en':'Charts','zh-Hans':'图表','zh-Hant':'圖表'}[l]}</a></p></main><footer><a href="/data/">{esc(data.get(l,{}).get('data',{'en':'Data','zh-Hans':'数据来源','zh-Hant':'資料來源'}[l] if l in ('en','zh-Hans','zh-Hant') else 'Data'))}</a> · <a href="/source/">{esc(data.get(l,{}).get('licenses',{'en':'Licenses','zh-Hans':'软件许可','zh-Hant':'軟體授權'}[l] if l in ('en','zh-Hans','zh-Hant') else 'Licenses'))}</a></footer><script src="/seo/help-search.js?v=site-i18n-20261207" defer></script></body></html>'''
 p=PUBLIC/l/help_suffix/'index.html';p.parent.mkdir(parents=True,exist_ok=True);p.write_text(page)
# Existing pages retain their authored content; only extend the language alternatives and explicit launch links.
for l in ['en','zh-Hans','zh-Hant']:
 for s in suffixes:
  p=PUBLIC/l/s/'index.html';text=p.read_text()
  text=re.sub(r'(?:<link rel="alternate" hreflang="[^"]+" href="[^"]+">\s*)+',lambda _:alternates(s)+'\n',text,count=1)
  text=re.sub(r'<nav aria-label="([^"]+)">.*?</nav>',lambda m:f'<nav aria-label="{m[1]}">{nav(s)}</nav>',text,count=1,flags=re.S)
  text=re.sub(r'(<a class="cta" href=")/(?:"|\?app-lang=[^"]+")',lambda m:m[1]+f'/?app-lang={l}"',text)
  p.write_text(text)
# Add a crawlable help link to existing localized landing/guide pages, preserving their URLs.
for l in names:
 for sfx in suffixes:
  page=PUBLIC/l/sfx/'index.html'
  markup=page.read_text()
  help_title=help_copy.get(l,[data.get(l,{}).get('guides','Help')])[0]
  link=f'<p class="guide-help-link"><a href="/{l}/help/">{esc(help_title)}</a></p>'
  markup=re.sub(r'<p class="guide-help-link">.*?</p>','',markup)
  markup=markup.replace('</main>',link+'</main>',1)
  page.write_text(markup)
ns='http://www.sitemaps.org/schemas/sitemap/0.9';x='http://www.w3.org/1999/xhtml'
ET.register_namespace('',ns);ET.register_namespace('xhtml',x)
p=PUBLIC/'sitemap.xml';tree=ET.parse(p);r=tree.getroot()
localized=re.compile(r'^'+re.escape(origin)+r'/('+'|'.join(re.escape(l) for l in names)+r')/')
for el in list(r):
 if localized.match(el.findtext(f'{{{ns}}}loc') or '') and '/wallet-research/' not in (el.findtext(f'{{{ns}}}loc') or ''):r.remove(el)
for l in INDEXED:
 for s in suffixes+[help_suffix]:
  el=ET.SubElement(r,f'{{{ns}}}url');ET.SubElement(el,f'{{{ns}}}loc').text=url(l,s)
  for a in [*INDEXED,'x-default']:ET.SubElement(el,f'{{{x}}}link',{'rel':'alternate','hreflang':a,'href':url('en' if a=='x-default' else a,s)})
tree.write(p,encoding='utf-8',xml_declaration=True)

# Preserve acquisition telemetry on regenerated public guides.
for l in names:
 for sfx in suffixes+[help_suffix]:
  p=PUBLIC/l/sfx/'index.html';markup=p.read_text()
  if '/seo/acquisition.mjs' not in markup:p.write_text(markup.replace('</body>','<script type="module" src="/seo/acquisition.mjs"></script></body>',1))

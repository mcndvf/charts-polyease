"""Generate static localized entry pages and reciprocal alternates without network access."""
from pathlib import Path
import json, html, re, xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/'public'
origin='https://chats.polyease.app'
data=json.loads((ROOT/'tools/reference/i18n-seo-copy.json').read_text())
names={'en':'English','zh-Hans':'简体中文','zh-Hant':'繁體中文',**{l:d['language'] for l,d in data.items()}}
suffixes=['','learn/multi-chart-layout/','learn/wallet-trade-markers/','learn/technical-analysis/']
esc=lambda s:html.escape(s,quote=True)
def url(l,s):return f'{origin}/{l}/{s}'
def alternates(s):return '\n'.join(f'<link rel="alternate" hreflang="{l}" href="{url(l,s)}">' for l in names)+'\n'+f'<link rel="alternate" hreflang="x-default" href="{url("en",s)}">'
def nav(s):return ' '.join(f'<a href="{url(l,s)}" hreflang="{l}" lang="{l}">{esc(n)}</a>' for l,n in names.items())
for l,d in data.items():
 for idx,s in enumerate(suffixes):
  title,desc=d['pages'][idx]; full=title+' | PolyEase Charts'
  h=esc(full);de=esc(desc);u=url(l,s)
  ld=json.dumps({"@context":"https://schema.org","@type":"WebPage","name":full,"description":desc,"url":u,"inLanguage":l,"isPartOf":{"@type":"WebSite","name":"PolyEase Charts","url":origin+"/"}},ensure_ascii=False).replace('<','\\u003c')
  related=''.join(f'<li><a href="{url(l,other)}">{esc(d["pages"][j][0])}</a><p>{esc(d["pages"][j][1])}</p></li>' for j,other in enumerate(suffixes) if j!=idx)
  direction='rtl' if l=='ar' else 'ltr'
  text=f'''<!doctype html>
<html lang="{l}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h}</title>
<meta name="description" content="{de}">
<link rel="canonical" href="{u}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PolyEase Charts">
<meta property="og:title" content="{h}">
<meta property="og:description" content="{de}">
<meta property="og:url" content="{u}">
<meta property="og:image" content="{origin}/seo/social.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{h}">
<meta name="twitter:description" content="{de}">
<meta name="twitter:image" content="{origin}/seo/social.png">
{alternates(s)}
<script type="application/ld+json">{ld}</script>
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/seo/guide.css"></head>
<body><header><a class="brand" href="/?app-lang={l}"><img src="/icon.svg" width="28" height="28" alt="">PolyEase Charts</a><details class="guide-languages"><summary>{esc(d["menu"])} · {esc(d["language"])}</summary><nav aria-label="{esc(d["menu"])}">{nav(s)}</nav></details></header>
<main><article><h1>{esc(title)}</h1><p class="intro">{de}</p><a class="cta" href="/?app-lang={l}">{esc(d["open"])}</a></article><section><h2>{esc(d["guides"])}</h2><ul>{related}</ul></section></main>
<footer><p>{esc(d["disclaimer"])}</p><a href="/data/">{esc(d["data"])}</a> · <a href="/source/">{esc(d["licenses"])}</a> · <a href="https://polyease.app/">PolyEase</a></footer></body></html>
'''
  p=PUBLIC/l/s/'index.html';p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text)
# Existing pages retain their authored content; only extend the language alternatives and explicit launch links.
for l in ['en','zh-Hans','zh-Hant']:
 for s in suffixes:
  p=PUBLIC/l/s/'index.html';text=p.read_text()
  text=re.sub(r'(?:<link rel="alternate" hreflang="[^"]+" href="[^"]+">\s*)+',lambda _:alternates(s)+'\n',text,count=1)
  text=re.sub(r'<nav aria-label="([^"]+)">.*?</nav>',lambda m:f'<nav aria-label="{m[1]}">{nav(s)}</nav>',text,count=1,flags=re.S)
  text=re.sub(r'(<a class="cta" href=")/(?:"|\?app-lang=[^"]+")',lambda m:m[1]+f'/?app-lang={l}"',text)
  p.write_text(text)
ns='http://www.sitemaps.org/schemas/sitemap/0.9';x='http://www.w3.org/1999/xhtml'
ET.register_namespace('',ns);ET.register_namespace('xhtml',x)
p=PUBLIC/'sitemap.xml';tree=ET.parse(p);r=tree.getroot()
localized=re.compile(r'^'+re.escape(origin)+r'/('+'|'.join(re.escape(l) for l in names)+r')/')
for el in list(r):
 if localized.match(el.findtext(f'{{{ns}}}loc') or ''):r.remove(el)
for l in names:
 for s in suffixes:
  el=ET.SubElement(r,f'{{{ns}}}url');ET.SubElement(el,f'{{{ns}}}loc').text=url(l,s)
  for a in [*names,'x-default']:ET.SubElement(el,f'{{{x}}}link',{'rel':'alternate','hreflang':a,'href':url('en' if a=='x-default' else a,s)})
tree.write(p,encoding='utf-8',xml_declaration=True)

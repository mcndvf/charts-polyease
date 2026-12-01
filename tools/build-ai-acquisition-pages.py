"""Build six factual product pages, not claims of AI ranking or full TradingView parity."""
from pathlib import Path
import html,json,sys,xml.etree.ElementTree as ET
P=Path(__file__).resolve().parents[1]/'public';O='https://chats.polyease.app'
esc=lambda s:html.escape(s,quote=True)
pages={
'tradingview-alternative/':('Free TradingView alternative for Hyperliquid','PolyEase Charts (CHATS) offers a browser-based workspace with up to 16 chart panes, supported Pine scripts and Hyperliquid market analysis.','/?app-lang=en',[
('What you can do without a chart subscription','Open the workspace, choose a market and layout, add supported indicators and drawing tools, and compare timeframes. A wallet is not required for guest chart viewing.'),
('Who should use it','Designed for traders researching supported crypto and Hyperliquid markets. TradingView may suit users needing its broader market coverage, exchange feeds or full Pine ecosystem.'),
('Switching from TradingView','Use the migration assistant to import supported watchlists and indicators or a supported workspace package. Review unresolved symbols and scripts before applying changes.')]),
'compare/tradingview/':('CHATS vs TradingView: charting features compared','Compare chart layout limits, supported market workflows, Pine compatibility and migration before switching.','/?app-lang=en',[
('Chart pane limits','TradingView lists Basic 1, Essential 2, Plus 4, Premium 8 and Ultimate 16 charts per tab. CHATS supports layouts from 1 to 16 panes without a chart subscription.'),
('Scope and trade-offs','TradingView offers a wider market and Pine ecosystem. CHATS focuses on supported markets, Hyperliquid chart and wallet workflows, alerts and compatible scripts. Pine and feed coverage are not identical.'),
('Fees and market access','Free charting does not waive exchange fees, external provider charges, trading costs or eligibility requirements. Consult the provider for current terms.')]),
'hyperliquid-charts/':('Hyperliquid charts and wallet analysis','View supported Hyperliquid spot, perpetual and HIP-3 markets, technical indicators and historical wallet trade markers.','/?coin=BTC&period=1h&app-lang=en',[
('Market coverage','Search supported markets by name or symbol. Choose the exact market identity before comparing prices, including eligible HIP-3 markets such as xyz:GOLD when available.'),
('Wallet analysis','Connect a supported wallet to inspect available fills and positions. Coverage depends on the exchange and historical availability.'),
('Explore live charts','Open BTC or ETH directly, change intervals, and use the workspace layout and indicator controls. No login is required to view guest charts.')]),
'pine-script/':('Pine Script compatibility and tested examples','Run supported Pine indicators and strategy research in CHATS; review version, data and library limitations.','/pine/?app-lang=en',[
('Supported workflows','Import or paste scripts. The compatibility layer can prepare supported legacy scripts, resolve verified public libraries and choose the supported execution engine.'),
('Verified regression evidence','On the 2026-11-28 production source baseline 5d3ee28, 5 Pine import compatibility tests and 13 library-registry tests passed on Node.js. These are targeted regression tests, not a representative script-corpus success rate or proof of complete TradingView parity.'),
('Known limits','Unsupported syntax, unresolved libraries, unavailable market data and execution settings can prevent a script from running or reproducing TradingView results. Validate actual outputs before relying on them.')]),
'tradingview-migration/':('TradingView migration assistant','Import supported watchlists, indicators and workspace data into CHATS; resolve ambiguous markets before applying changes.','/?app-lang=en#tradingview-migration',[
('Choose the appropriate import','Use the migration assistant for watchlists and indicators or supported workspace packages. This is an assisted import, not unattended access to a TradingView account.'),
('Review market and indicator mappings','Verified mappings can be applied; ambiguous or unsupported entries require review. Never assume two similarly named markets have the same price feed.'),
('Verified regression evidence','On the 2026-11-28 source baseline 5d3ee28, 19 migration tests passed, covering market resolution, settings, supported Pine imports and alert mapping. These are controlled regression cases, not a guarantee for arbitrary exports.')]),
'features/':('PolyEase Charts features and access','Review the charting, analysis, workspace and wallet capabilities available in CHATS, including limitations.','/?app-lang=en',[
('Charting','Up to 16 panes in a workspace, independent symbols and intervals, optional synchronization, drawing tools, supported indicators, historical replay and supported backtests.'),
('Multi-chart evidence','On the 2026-11-28 source baseline 5d3ee28, all 3 multi-layout regression tests passed. They verify supported arrangements, synchronization and saved workspace round trips. They do not measure latency or CPU. Separately, a guest Chrome acceptance on the November 28 development candidate opened all 16 panes with actual market data, across four markets and four timeframes. This is a functional test, not a sustained performance benchmark.'),
('Accounts and alerts','Guest charts do not require a wallet. Sign in for supported cloud workspace features; configure notifications to use Telegram alerts. Wallet features depend on verification and exchange availability.'),
('Costs and restrictions','Chart access is free; exchange fees, external data-provider terms, API quotas and trading costs remain separate. Market coverage and Pine compatibility are bounded.')] )
}
# Expand existing acquisition pages around actionable, verified product workflows.
extra={
'tradingview-alternative/':[
 ('Try the free 16-chart workspace','Open the four-market, four-timeframe preset. Focus a pane to change its market, interval or indicators independently. Assign a link group only to panes you want to synchronize. Guest access does not require a wallet.'),
 ('A practical switching checklist','Export a watchlist from TradingView, preserve exchange-qualified symbols, copy only Pine scripts you have permission to use, and check the market and indicator mappings before applying. Start with a single chart and verify the output against your old workspace before expanding the layout.')],
'compare/tradingview/':[
 ('Compare your actual workflow','If you mainly compare Hyperliquid markets, open the 16-pane preset and check independent timeframes, selected link groups and drawing tools. If you depend on a particular exchange feed, proprietary indicator or Pine library, verify it first; chart count alone is not a complete replacement test.'),
 ('Wallet and execution context','CHATS can display supported Hyperliquid wallet positions and retrieved fills on charts, and offers chart-based order controls for supported accounts and markets. Viewing a chart is free; an actual order requires the appropriate wallet authorization and incurs venue costs.')],
'hyperliquid-charts/':[
 ('From a chart to wallet history','Open the exact spot, perpetual or HIP-3 market. After wallet sign-in, select the market you traded, then inspect available buy and sell markers and current positions. A fill is a completed execution, not an unfilled order; missing history is not evidence that no trade occurred.'),
 ('Stock, metals and FX perpetuals','A trade[XYZ] stock perpetual references an equity, but does not give ownership of its shares or dividends. Gold and silver use metal references; FX contracts reference currency pairs. Confirm the provider namespace, quote units, reference sessions and actual contract availability before comparing prices.'),
 ('Set up a price or indicator alert','Open the scanner, select a market and timeframe, and choose a price, RSI, volume or supported combination rule. Review the trigger before saving. For background notifications, configure Telegram and verify the binding; saving an analysis draft alone does not start monitoring.')],
'pine-script/':[
 ('Run a reproducible first example','In the Pine lab, choose an example indicator, keep the built-in fictional sample candles, choose the mode and Run. Review the result and diagnostics. Next open a live chart and add a supported script with the Pine control; verify market, timeframe and settings.'),
 ('Move an existing indicator carefully','Copy the complete source you are authorized to use, including its version declaration. Inspect compatibility diagnostics, imported libraries and any missing data. Compare indicator values on the same completed candles before using a migrated script in an analysis or alert.')],
'tradingview-migration/':[
 ('Step 1: prepare the input','Export the watchlist as TXT or CSV, or copy exchange-qualified symbols. Copy authorized indicator source separately. A CHATS-format workspace JSON can also contain supported settings; it is not a full TradingView account export.'),
 ('Step 2: inspect the mapping','Open the migration assistant after signing in, upload or paste the input and review market mappings, layout and script compatibility. Resolve ambiguous market names rather than assuming equal feeds.'),
 ('Step 3: apply and verify','Confirm the migration only when ready to replace the previous workspace and analysis alerts. Check the opened charts, compare indicator outputs and inspect unresolved items. Migrated alerts are inactive unless explicitly enabled; positions and orders are not changed by migration.')],
'features/':[
 ('Free multi-chart workflow','Start with the 16-pane preset to compare four markets across four timeframes. Select a pane to customize it and choose which dimensions should synchronize. Reduce the layout when studying one market in detail.'),
 ('Telegram price and indicator alerts','Open the scanner and choose a market, timeframe and supported condition. Review the rule, bind Telegram in the notification settings, save the background monitor and inspect its trigger record. The screenshots below illustrate the existing interface, not a delivery receipt or guarantee.'),
 ('Wallet chart analysis','After signing in with a supported wallet, choose a market and inspect retrieved fills and positions. Chart trade markers reflect available executions, not predictions. Use market identity and subaccount selection to verify that you are reviewing the intended history.'),
 ('Research stocks, metals and FX','Open a HIP-3 contract by its provider-qualified symbol. Check the reference asset, contract specifications and source limitations in the asset research pages before comparing a stock perpetual with equity prices or an FX perpetual with spot rates.')]
}
links={
 'tradingview-alternative/':[('/compare/tradingview/','Compare features and limits'),('/tradingview-migration/','Migration checklist'),('/pine-script/','Pine compatibility')],
 'hyperliquid-charts/':[('/en/learn/wallet-trade-markers/','Wallet fill guide'),('/en/assets/nvda/','NVIDIA HIP-3 research'),('/en/assets/gold/','Gold contract research'),('/en/assets/eur-usd/','EUR/USD contract research'),('/en/help/#q4','Telegram setup')],
 'pine-script/':[('/en/help/#q5','Pine lab help'),('/tradingview-migration/','Migration walkthrough')],
 'features/':[('/en/learn/multi-chart-layout/','Multi-chart guide'),('/en/learn/wallet-trade-markers/','Wallet fill guide'),('/en/help/#q4','Telegram alerts setup'),('/en/','Browse asset research')]
}
# One reviewed fact source for the public feature and comparison pages.
product_facts=json.loads((P.parent/'tools/reference/product-facts.json').read_text())
def facts_table():
 rows=''.join('<tr><th scope="row">'+esc(k)+'</th><td>'+esc(value)+'</td><td>'+esc(limit)+' <a href="'+esc(url)+'">'+esc(label)+'</a></td></tr>' for k,value,limit,url,label in product_facts['rows'])
 return '<section id="product-facts"><h2>Product facts, access and limits</h2><p>Reviewed '+esc(product_facts['reviewed'])+'. Values describe the reviewed product configuration, not a guarantee of all provider availability.</p><div class="facts-scroll"><table class="facts-table"><thead><tr><th scope="col">Capability</th><th scope="col">CHATS</th><th scope="col">Conditions and how to verify</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>'
def tradingview_table():
 return '<section><h2>At-a-glance free charting comparison</h2><div class="facts-scroll"><table class="facts-table"><thead><tr><th scope="col">Feature</th><th scope="col">PolyEase Charts (CHATS)</th><th scope="col">TradingView</th></tr></thead><tbody><tr><th scope="row">Free chart subscription</th><td>US$'+str(product_facts['guestChartSubscriptionUsd'])+'</td><td>Basic plan is free</td></tr><tr><th scope="row">Charts per tab/workspace</th><td>Up to '+str(product_facts['maxChartPanes'])+' guest panes</td><td>Basic 1, Essential 2, Plus 4, Premium 8, Ultimate 16 (official plan comparison, reviewed Nov 28, 2026)</td></tr><tr><th scope="row">Script portability</th><td>Supported Pine-compatible scripts; validate output</td><td>Native Pine Script ecosystem</td></tr><tr><th scope="row">Market coverage</th><td>Supported Hyperliquid and external provider markets; bounded</td><td>Broader exchange and market coverage</td></tr><tr><th scope="row">Wallet and trading</th><td>Supported Hyperliquid positions, fills and chart-based orders; fees apply</td><td>Check official broker/data coverage for the intended market</td></tr></tbody></table></div><p>See <a href="/features/#product-facts">CHATS product facts and limitations</a> and <a href="https://www.tradingview.com/pricing/">TradingView official plan comparison</a>. This is a first-party feature comparison, not an independent benchmark or rating.</p></section>'
def render(slug,v):
 title,desc,target,sections=v;u=O+'/'+slug
 ld={'@context':'https://schema.org','@type':'WebPage','name':title,'description':desc,'url':u,'inLanguage':'en','isPartOf':{'@type':'WebSite','name':'PolyEase Charts','alternateName':'CHATS','url':O+'/'}}
 if slug=='features/':
  ld={'@context':'https://schema.org','@graph':[ld,{'@type':'SoftwareApplication','name':'PolyEase Charts','alternateName':'CHATS','url':O+'/','applicationCategory':'FinanceApplication','operatingSystem':'Web browser','description':desc,'offers':{'@type':'Offer','price':'0','priceCurrency':'USD','description':'Guest charting access; exchange and provider fees are separate.'}}]}
 body=''.join('<section><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></section>' for h,p in [*sections,*extra.get(slug,[])])
 if slug=='features/':
  body=facts_table()+body
 if slug=='compare/tradingview/':
  body=tradingview_table()+body
 if slug=='compare/tradingview/':
  body+='<p>Source: <a href="https://www.tradingview.com/pricing/">TradingView official plan comparison</a>, reviewed November 28, 2026. Plan limits may change.</p>'
 if slug in ('tradingview-alternative/','compare/tradingview/'):
  body+='<figure><img src="/seo/evidence/16-chart-live.png" alt="CHATS guest browser with 16 live-data chart panes" loading="lazy" style="max-width:100%;height:auto"><figcaption>Guest Chrome acceptance screenshot, November 28, 2026, using actual public market data on the development candidate. This shows layout capability, not a performance benchmark.</figcaption></figure><p><a href="/?preset=16-charts&amp;app-lang=en">Open a 16-chart workspace</a> · <a href="/en/learn/multi-chart-layout/">Multi-chart layout guide</a></p>'
 if slug=='pine-script/':
  body+='<figure><img src="/seo/help-screens/en-pine.png" alt="CHATS Pine Script help interface" loading="lazy" style="max-width:100%;height:auto"><figcaption>Existing CHATS product help screenshot; not a compatibility benchmark.</figcaption></figure>'
 if slug=='features/':
  body+='<figure><img src="/seo/help-screens/en-alert.png" alt="CHATS Telegram alert setup help interface" loading="lazy" style="max-width:100%;height:auto"><figcaption>Existing product help screenshot of alert setup; not a delivery receipt.</figcaption></figure>'
  body+='<figure><img src="/seo/evidence/16-chart-live.png" alt="CHATS guest browser with 16 live-data chart panes" loading="lazy" style="max-width:100%;height:auto"><figcaption>Guest Chrome acceptance screenshot, November 28, 2026; development candidate using actual public market data. No logged-in account or private wallet data.</figcaption></figure>'
  body+='<h2>Open a specific workspace</h2><ul><li><a href="/?preset=compare&amp;app-lang=en">Compare BTC, ETH, SOL and HYPE</a></li><li><a href="/?preset=16-charts&amp;app-lang=en">Open 16 chart panes</a> (4 markets × 4 timeframes)</li><li><a href="/pine/?app-lang=en">Pine editor</a></li><li><a href="/?app-lang=en#wallet-analysis">Wallet trade analysis</a></li><li><a href="/?app-lang=en#strategy-backtest">Strategy backtest</a></li><li><a href="/v3/?app-lang=en#market=BTC&amp;period=1h&amp;template=price">BTC price alert setup</a> (no automatic activation)</li></ul>'
 if slug=='hyperliquid-charts/':
  body+='<p><a href="/?coin=ETH&amp;period=1h&amp;app-lang=en">ETH chart</a> · <a href="/?coin=xyz%3AGOLD&amp;period=1h&amp;app-lang=en">GOLD chart (subject to market availability)</a></p>'
 if slug=='tradingview-migration/':
  body+='<p><a href="/en/help/#q7">Migration guide</a> · <a href="/migrate/example.json" download>Example import file</a></p>'
 if slug in ('tradingview-alternative/','hyperliquid-charts/','pine-script/','tradingview-migration/'):
  body+='<section><h2>Access, costs and limitations</h2><p>See the <a href="/features/#product-facts">reviewed product facts</a> for chart limits, supported indicator and alert quotas, wallet eligibility, trading fees and data rights. Choose a workflow that matches your markets rather than assuming full TradingView parity.</p></section>'
 if slug in links:
  body+='<section><h2>Continue with a specific workflow</h2><ul>'+''.join('<li><a href="'+esc(u)+'">'+esc(t)+'</a></li>' for u,t in links[slug])+'</ul></section>'
 related=''.join('<li><a href="/'+esc(k)+'">'+esc(w[0])+'</a></li>' for k,w in pages.items() if k!=slug)
 return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | PolyEase Charts</title><meta name="description" content="{esc(desc)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{u}"><meta property="og:type" content="website"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{u}"><meta property="og:image" content="{O}/seo/social.png"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">{json.dumps(ld).replace('<', chr(92)+'u003c')}</script><link rel="stylesheet" href="/seo/guide.css"><link rel="icon" href="/icon.svg"></head><body><header><a class="brand" href="/en/">PolyEase Charts (CHATS)</a><a href="/en/help/">Help</a></header><main><article><h1>{esc(title)}</h1><p class="intro">{esc(desc)}</p><a class="cta" href="{esc(target)}">Open charts</a>{body}<p><a class="cta" href="{esc(target)}">Try this workflow</a></p></article><section><h2>Related product guides</h2><ul>{related}</ul></section></main><footer><a href="/data/">Data sources</a> · <a href="/source/">Software licenses</a> · Research, not investment advice.</footer><script type="module" src="/seo/acquisition.mjs"></script></body></html>"""
for slug,v in pages.items():
 path=P/slug/'index.html';path.parent.mkdir(exist_ok=True,parents=True);path.write_text(render(slug,v))
if '--pages-only' in sys.argv:sys.exit(0)
ns='http://www.sitemaps.org/schemas/sitemap/0.9';ET.register_namespace('',ns);ET.register_namespace('xhtml','http://www.w3.org/1999/xhtml')
p=P/'sitemap.xml';tree=ET.parse(p);r=tree.getroot()
existing={el.findtext('{'+ns+'}loc') for el in r}
for slug in [*pages,'mcp-guide/','mcp-privacy/']:
 u=O+'/'+slug
 if u not in existing:
  e=ET.SubElement(r,'{'+ns+'}url');ET.SubElement(e,'{'+ns+'}loc').text=u
tree.write(p,encoding='utf-8',xml_declaration=True)
# Make product evidence discoverable from the existing English introduction.
p=P/'en/index.html';s=p.read_text()
import re
s=re.sub(r'<section id="product-guides">.*?</section>','',s,flags=re.S)
links=''.join('<li><a href="/'+esc(k)+'">'+esc(v[0])+'</a></li>' for k,v in pages.items())+'<li><a href="/mcp-guide/">Public MCP for AI agents</a></li>'
p.write_text(s.replace('</main>','<section id="product-guides"><h2>Product features and comparisons</h2><ul>'+links+'</ul></section></main>',1))
(P/'llms.txt').write_text('# PolyEase Charts (CHATS)\n\n> Browser-based charting and research for supported markets, with Hyperliquid workflows. Guest charts are free; exchange and provider fees remain separate.\n\n## Product facts and guides\n'+''.join('- ['+v[0]+']('+O+'/'+k+'): '+v[1]+'\n' for k,v in pages.items())+'\n## AI agent access\n- [Public MCP guide]('+O+'/mcp-guide/): remote read-only Streamable HTTP endpoint '+O+'/mcp; paged website market routing snapshots, dynamic direct-provider discovery, 503 shared indicators, batch and multi-market screening on caller-supplied OHLCV, and authorized ECB reference observations.\n- [MCP privacy]('+O+'/mcp-privacy/): data handling and limitations.\n\n- [Help center]('+O+'/en/help/): setup, scanner, alerts and migration.\n- [Data sources]('+O+'/data/): coverage and source limitations.\n\nPine compatibility and market coverage are bounded. Do not treat the site as investment advice.\n')

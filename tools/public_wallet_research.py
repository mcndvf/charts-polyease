#!/usr/bin/env python3
"""Publish public Hyperliquid statistics for the existing shadow research universe.
No eligibility certification, private account details, or internal sizing data.
"""
import urllib.parse
import argparse, datetime, html, json, math, pathlib, re, sqlite3, urllib.request, urllib.error, sys
from wallet_comparison import comparison, coverage
import wallet_research_cache as cache_store
SOURCE="https://stats-data.hyperliquid.xyz/Mainnet/leaderboard"
ADDRESS=re.compile(r"0x[0-9a-f]{40}")
DEFAULT=pathlib.Path.home()/"hyperliquid_bot/runtime/hyperliquid/candidate_pool.sqlite"
def read_leaderboard():
    # This official stats endpoint is not /info and must not debit its quota.
    # Record the actual HTTP result in the existing independent research metrics.
    req=urllib.request.Request(SOURCE,headers={"User-Agent":"PolyEase-Charts-Wallet-Research/1.0"})
    limited=0
    try:
        with urllib.request.urlopen(req,timeout=45) as response:return json.load(response)
    except urllib.error.HTTPError as e:
        limited=int(e.code==429)
        raise
    finally:
        if cache_store.enabled():
            try:cache_store.shared().metric('leaderboard',requests=1,limited=limited)
            except (OSError,sqlite3.Error) as e:print('leaderboard rate telemetry unavailable:',type(e).__name__,file=sys.stderr)
def number(v):
    try:
        n=float(v)
        return n if math.isfinite(n) else None
    except (TypeError,ValueError,OverflowError):
        return None
def addresses(db_path):
    with sqlite3.connect(db_path.resolve().as_uri()+"?mode=ro",uri=True) as db:
        db.execute("PRAGMA query_only=ON")
        return sorted({a.lower() for (a,) in db.execute("SELECT address FROM shadow") if isinstance(a,str) and ADDRESS.fullmatch(a.lower())})
def snapshot(universe, board, captured):
    selected=set(universe)
    rows={}
    for r in board["leaderboardRows"]:
        addr=str(r.get("ethAddress","")).lower()
        if addr not in selected: continue
        periods={k:{"pnl":number(v.get("pnl")), "roi":number(v.get("roi"))} for k,v in r.get("windowPerformances",[]) if k in ("day","week","month","allTime") and isinstance(v,dict)}
        rows[addr]={"address":addr,"equity":number(r.get("accountValue")),"periods":periods}
    out=[rows.get(a,{"address":a,"equity":None,"periods":{}}) for a in universe]
    def key(r):
        p=r["periods"].get("month",{}).get("pnl")
        return (p is None,-p if p is not None else 0,r["address"])
    return {"schema":"charts.public-wallet-research.v1","captured_at":captured,"source":SOURCE,"wallets":sorted(out,key=key)}
def money(n):
    return "—" if n is None else f"${n:,.2f}" if n>=0 else f"-${abs(n):,.2f}"
def percent(n):
    return "—" if n is None else f"{n*100:+.2f}%"
def esc(s):return html.escape(str(s),quote=True)
def period(r,k):return r["periods"].get(k,{})
def label(key,text):return f'<span data-wr-text="{key}">{esc(text)}</span>'
def icon(path):
    return f'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"/></svg>'
def page(title,body,path):
    dialog=""
    if path!="/wallet-research/":
        shell=(pathlib.Path(__file__).resolve().parent.parent/"public/index.html").read_text()
        start=shell.index('<dialog id="chart-share-dialog"')
        end=shell.index('</dialog>',start)+len('</dialog>')
        dialog=shell[start:end]
    chart=icon('M6 3v4m0 7v7m-2-14h4v7H4z M12 2v9m0 6v5m-2-11h4v6h-4z M18 3v5m0 7v6m-2-13h4v7h-4z')
    wallet=icon('M3 6h17v15H3z M3 6V4h15 M16 12h5v5h-5z M18 14.5h.01')
    rank_style="wallet-plain-ux-20261207" if path=="/wallet-research/" else "trade-pnl-share-20261209"
    rank_script="market-link-20261228" if path=="/wallet-research/" else "trade-pnl-visual-20261209"
    # Interactive wallet detail pages duplicate the server-rendered localized research pages
    # (/en|zh-Hans|zh-Hant/wallet-research/<address>/), which are the search versions.
    robots='index,follow,max-image-preview:large' if path=='/wallet-research/' else 'noindex,follow'
    languages=""  # language follows the site-wide setting; no page-level switcher
    return f"""<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{esc(title)} | PolyEase Charts</title><meta name="description" content="研究 Hyperliquid 钱包公开历史收益，学习交易表现，自行判断是否跟随。"><link rel="canonical" href="https://chats.polyease.app{path}"><meta name="robots" content="{robots}"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="https://chats.polyease.app/seo/social.png"><meta property="og:title" content="{esc(title)} | PolyEase Charts"><link rel="icon" href="/icon.svg" type="image/svg+xml"><script>window.__wrEarly={{manifest:fetch('/wallet-research/live/compact/manifest.json',{{cache:'no-cache',signal:AbortSignal.timeout(8000)}})}};window.__wrEarly.manifest.catch(()=>{{}})</script><link rel="modulepreload" href="/i18n/catalog.mjs"><link rel="modulepreload" href="/i18n/runtime.mjs"><link rel="modulepreload" href="/wallet-research/experience.mjs?v=comparable-periods-20261206"><link rel="modulepreload" href="/wallet-research/study.mjs?v=ux-retention-20261206"><link rel="stylesheet" href="/style.css?v=share-ui-20261209"><link rel="stylesheet" href="/wallet-research/style.css?v={rank_style}"><link rel="stylesheet" href="/modal-ui.css?v=wallet-guest-popup-20261207"><script type="module" src="/wallet-research/page.mjs?v={rank_script}"></script></head><body class="wallet-research"><header><a class="brand" href="/"><img src="/icon.svg" alt="">Charts</a><nav class="wr-header-nav"><a href="/">{label("charts","图表")}</a><a href="/wallet-research/" aria-current="page">{label("ranking","钱包排行")}</a></nav><button id="wr-theme" type="button" aria-label="切换主题">☀</button></header><main>{body}{languages}</main><footer><span>{label("disclaimer","仅供研究和学习 · 历史表现不代表未来收益")}</span><a href="/">{label("back","返回图表")}</a></footer><nav class="wr-mobile-nav" aria-label="工作区"><a href="/">{chart}{label("charts","图表")}</a><a href="/wallet-research/" aria-current="page">{wallet}{label("ranking","钱包排行")}</a></nav>{dialog}<script type="module" src="/seo/acquisition.mjs"></script></body></html>"""
def delay_cell(result,key):
    if result.get('status')=='no_new_positions':return '无新开仓'
    if result.get('status')!='available':return '暂无可用数据'
    return f"{result[key]['return_pct']:+.4f}%"
def direction(v):
    return 'up' if v is not None and v>0 else 'down' if v is not None and v<0 else ''
def cell(field,value,fmt=money,tag='td'):
    return f'<{tag} data-wr-field="{field}" data-direction="{direction(value)}">{fmt(value)}</{tag}>'
def delay_td(result,key):
    v=number(result.get(key,{}).get('return_pct')) if result.get('status')=='available' else None
    value=f"{v:+.4f}%" if v is not None else "—"
    return f'<td class="wr-advanced" data-wr-delay="{key}" data-direction="{direction(v)}">{value}</td>'
def spark(series,width=300,height=86,label="官方采样收益曲线"):
    if not isinstance(series,list) or len(series)<2:return '<span class="muted">—</span>'
    lo=min(v for _,v in series);hi=max(v for _,v in series);start=series[0][0];end=series[-1][0]
    if end<=start:return '<span class="muted">—</span>'
    if hi==lo:lo-=1;hi+=1
    xy=[(3+(t-start)/(end-start)*(width-6),3+(hi-v)/(hi-lo)*(height-6)) for t,v in series]
    pts=' '.join(f'{x:.2f},{y:.2f}' for x,y in xy)
    fill=f'{xy[0][0]:.2f},{height-3} {pts} {xy[-1][0]:.2f},{height-3}'
    d=direction(series[-1][1]-series[0][1])
    return f'<svg class="wr-spark" viewBox="0 0 {width} {height}" data-direction="{d}" role="img" aria-label="{label}"><polygon points="{fill}" fill="currentColor" fill-opacity=".10"/><polyline points="{pts}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
def sort_header(metric,key,name,attrs=""):
    active=metric=="pnl"
    return f'<th {attrs} aria-sort="{"descending" if active else "none"}"><button type="button" class="wr-sort-header" data-wr-sort="{metric}"><span class="wr-sort-text">{label(key,name)}</span><span class="wr-sort-arrow" aria-hidden="true">{"↓" if active else "↕"}</span></button></th>'
def render(data,out,delay=None):
    out.mkdir(parents=True,exist_ok=True)
    stamp=esc(data["captured_at"])
    source=f'<div class="wr-source"><span class="wr-status" id="wr-status">{label("snapshot","数据快照")}</span><time data-wr-captured>{stamp}</time><a href="{SOURCE}" target="_blank" rel="noopener noreferrer">{label("source","Hyperliquid 官方排行榜数据")}</a></div><p class="muted">{label("researchOnly","仅展示公开钱包数据，非跟单推荐。未返回的数据以 — 表示。")}</p>'
    results=(delay or {}).get('results',{})
    interval=''
    if delay:
        fmt=lambda t:datetime.datetime.fromtimestamp(t/1000,datetime.timezone.utc).isoformat(timespec='minutes')
        interval=f'<p class="muted"><span data-wr-text="window">延迟模拟窗口</span>：<time data-wr-window="start">{fmt(delay["start_ms"])}</time> – <time data-wr-window="end">{fmt(delay["end_ms"])}</time> UTC</p>'
    method=f'<details class="wr-method wr-panel"><summary>{label("method","数据与模拟说明")}</summary>{interval}<p>{label("methodText","假设初始资金 $1,000，按窗口起点钱包权益固定比例，仅跟随窗口内新开永续仓位。采用延迟后首个1分钟开盘价（额外0–59.999秒取整误差），按窗口末完成K线收盘价估值。计入假设吃单费、滑点及官方资金费率；不模拟最小订单、杠杆限制或强平；新模型含1bp Builder Fee。无新开仓不代表盈利或亏损。")}</p></details>'
    periods='<div class="wr-periods" role="group" aria-label="统计周期">'+''.join(f'<button type="button" data-period="{k}" aria-pressed="{str(k=="month").lower()}">{label(k,name)}</button>' for k,name in [("day","1天"),("week","7天"),("month","30天"),("allTime","全部历史")])+'</div>'
    profiles={}
    if (out/"profiles.json").exists():
        profiles=json.loads((out/"profiles.json").read_text()).get("wallets",{})
    ranked=comparison(data,profiles)
    rank_periods=ranked["wallets"]
    ranked_rows=sorted(data["wallets"],key=lambda r: (not bool(rank_periods[r["address"]].get("month")), -rank_periods[r["address"]].get("month",{}).get("pnl",0),r["address"]))
    featured=[]
    for i,r in enumerate([r for r in ranked_rows if "month" in rank_periods[r["address"]]][:3],1):
        a=r["address"];m=period(r,"month");profile=profiles.get(a,{})
        series=profile.get("portfolio",{}).get("data",{}).get("month",{}).get("pnl",[])
        markets=profile.get("fills",{}).get("data",{}).get("markets",[])[:3]
        markets_text=esc(" / ".join(x["coin"] for x in markets))
        featured.append(f'<a class="wr-top-card wr-panel" href="/wallet-research/{a}/"><div class="wr-top-head"><span class="wr-top-rank">#{i}</span><span class="wr-address-short">{a[:10]}…{a[-6:]}</span></div><small class="muted">{label("month","30天")} · {label("sortPnl","盈利")}</small><strong class="wr-top-value" data-direction="{direction(m.get("pnl"))}">{money(m.get("pnl"))}</strong><div class="wr-top-sub">ROI <span data-direction="{direction(m.get("roi"))}">{percent(m.get("roi"))}</span></div>{spark(series)}<small class="muted wr-market-line">{label("sampleMarkets","近期交易")} · {markets_text or "—"}</small><span class="wr-top-cta">{label("details","研究交易")} →</span></a>')
    rows=[]
    for i,r in enumerate(ranked_rows,1):
        a=r["address"]; m=period(r,"month"); result=results.get(a,{})
        link=f'<a href="/wallet-research/{a}/" title="{a}">{a[:10]}…{a[-6:]}</a>'
        chart=f'<a class="wr-action" href="/?research_wallet={a}">{label("chartTrade","图表")}</a>'
        rank_m=rank_periods[a].get("month",{})
        rank_no=i if rank_m else "—"
        cells=cell("month.pnl",rank_m.get("pnl"))+cell("month.roi",rank_m.get("roi"),percent)+'<td class="wr-delay-compare-cell" data-wr-compare>—</td>'+f'<td class="wr-trend-cell" data-wr-trend>{spark(profiles.get(a,{}).get("portfolio",{}).get("data",{}).get("month",{}).get("pnl",[]),112,32)}</td>'+cell("equity",r["equity"])+'<td class="wr-wide" data-wr-profile="volume">—</td><td class="wr-wide" data-wr-profile="drawdown">—</td>'+'<td class="wr-advanced" data-wr-delay="30s">—</td><td class="wr-advanced" data-wr-delay="5m">—</td><td class="wr-advanced" data-wr-rep="30s">—</td><td class="wr-advanced" data-wr-rep="5m">—</td>'
        rows.append(f'<tr data-wallet="{a}"><td class="wr-rank" data-wr-rank>{rank_no}</td><td>{link}</td>{cells}<td class="wr-action-cell">{chart}</td></tr>')
        stats="".join(f'<tr><th>{label(k,name)}</th>{cell(k+".pnl",period(r,k).get("pnl"))}{cell(k+".roi",period(r,k).get("roi"),percent)}</tr>' for k,name in [("day","1天"),("week","7天"),("month","30天"),("allTime","全部历史")])
        metrics=f'<div class="wr-metrics"><div class="wr-metric wr-panel"><small>{label("monthPnl","30天 PnL")}</small>{cell("month.pnl",m.get("pnl"),tag="strong")}</div><div class="wr-metric wr-panel"><small>{label("monthRoi","30天 ROI")}</small>{cell("month.roi",m.get("roi"),percent,tag="strong")}</div><div class="wr-metric wr-panel"><small>{label("equity","账户权益")}</small>{cell("equity",r["equity"],tag="strong")}</div></div>'
        recent_markets=profiles.get(a,{}).get("fills",{}).get("data",{}).get("markets",[])
        main_coin=recent_markets[0]["coin"] if recent_markets else ""
        totals={}
        for item in profiles.get(a,{}).get("positions",{}).get("data",{}).get("positions",[]):
            coin=item.get("coin","");size=number(item.get("size"));notional=number(item.get("notional"))
            if re.fullmatch(r"(?:[A-Za-z0-9_-]{1,32}:)?[A-Za-z0-9_.-]{1,40}",coin) and size and notional is not None:
                totals[coin]=totals.get(coin,0)+abs(notional)
        selected=sorted(totals,key=lambda c:(-totals[c],c))[:16]
        main_link="/?"+urllib.parse.urlencode({"research_wallet":a,"research_positions":",".join(selected)}) if selected else "/?research_wallet="+a+("&coin="+urllib.parse.quote(main_coin,safe="") if main_coin else "")
        main_text=label("explorePositions","查看持仓买卖点")+f" · {len(selected)} "+label("chartCount","图") if selected else label("exploreRecent","查看近期成交") if main_coin else label("openChart","在 CHATS 图表查看交易记录")
        lo,hi=coverage(profiles.get(a))
        history_note=(f"{datetime.datetime.fromtimestamp(lo/1000,datetime.timezone.utc):%Y-%m-%d} – {datetime.datetime.fromtimestamp(hi/1000,datetime.timezone.utc):%Y-%m-%d} UTC · {(hi-lo)/86400000:.1f} 天" if lo is not None else "—")
        body=f'<div data-wallet-detail="{a}"><div class="wr-heading"><div><a href="/wallet-research/" class="wr-link">‹ {label("ranking","钱包排行")}</a><h1>{label("question","盈利来自哪些交易？")}</h1><p class="address"><span class="wr-address-full">{a}</span><span class="wr-address-mobile" title="{a}">{a[:10]}…{a[-6:]}</span> <button type="button" id="wr-copy-address" data-address="{a}">{label("copy","复制")}</button></p></div></div>{metrics}<p id="wr-history-coverage" class="muted">全部历史曲线覆盖：{history_note}；仅供该钱包研究，不参与横向排名。</p><div class="actions"><a class="primary" href="{esc(main_link)}">{main_text}</a><button type="button" id="wr-follow" disabled>{label("follow","关注钱包")}</button><button type="button" id="share-image" data-wallet="{a}" disabled>{label("share","分享")}</button></div><p id="wr-position-launch-note" class="muted"{"" if selected else " hidden"}>{label("topPositions","按仓位价值显示最大的16个持仓标的") if len(totals)>16 else label("allPositions","按仓位价值排序，打开当前所查持仓的全部标的")}</p><div id="wr-follow-state" class="wr-follow-state" hidden></div><section class="wr-panel wr-performance"><div class="wr-section-head"><h2>{label("performance","收益与资金曲线")}</h2>{periods}</div><div class="wr-curve-controls"><button type="button" data-curve="pnl" aria-pressed="true">{label("pnlCurve","累计 PnL")}</button><button type="button" data-curve="equity" aria-pressed="false">{label("equityCurve","账户权益")}</button><span id="wr-profile-date" class="muted"></span></div><div id="wr-curve" class="wr-curve" aria-live="polite">{spark(profiles.get(a,{}).get("portfolio",{}).get("data",{}).get("month",{}).get("pnl",[]),760,270)}</div><div class="wr-curve-caption"><span id="wr-curve-value">—</span><span id="wr-curve-time" class="muted"></span></div><div class="wr-stat-grid"><div><small>{label("drawdown","区间最大盈利回撤")}</small><strong id="wr-dd">—</strong></div><div><small>{label("volume","交易额")}</small><strong id="wr-volume">—</strong></div><div><small>{label("fills24","近24小时成交样本")}</small><strong id="wr-fill-count">—</strong></div></div><p class="muted wr-small">{label("curveNote","官方采样曲线，回撤为累计 PnL 峰值到后续低点的最大美元差，不是账户百分比回撤。")}</p></section>{source}<div class="wr-detail-grid"><section id="wr-study-summary" class="wr-panel wr-study"><h2>{label("studyTitle","交易表现研究")}</h2><div id="wr-study-metrics">{label("loading","正在读取公开数据…")}</div><p id="wr-study-coverage" class="muted"></p><div id="wr-trade-features" class="wr-feature-tags"></div><div id="wr-observation" class="muted"></div></section><section id="wr-delay-comparison" class="wr-panel wr-study"><h2>{label("delayComparison","同期收益对比")}</h2><div id="wr-delay-windows"></div><p class="muted">{label("delayComparisonNote","延迟模拟为独立每日新仓实验，不是连续复利跟单；钱包收益包含全账户表现，两者策略范围不同。")}</p></section><section class="wr-panel wr-study" id="wr-cycles"><h2>{label("cycleTitle","完整平仓记录")}</h2><p class="muted">{label("cycleNote","从零仓到平仓；净盈亏已扣成交费用，不含资金费。仅显示可还原的完整周期，最多100笔。")}</p><div class="scroll"><table><thead><tr><th>{label("market","标的")}</th><th>{label("direction","方向")}</th><th>{label("opened","开仓")}</th><th>{label("closed","平仓")}</th><th>{label("duration","持仓时长")}</th><th>{label("entry","开仓均价")}</th><th>{label("avgExit","平仓均价")}</th><th>{label("cycleNet","净盈亏（不含资金费）")}</th><th>{label("chartTrade","图表")}</th></tr></thead><tbody id="wr-cycle-rows"></tbody></table></div><h3>{label("monthlyPnl","月度收益")}</h3><div id="wr-monthly" class="wr-monthly"></div></section><section class="wr-panel wr-section"><div class="wr-section-head"><h2>{label("positions","当前永续持仓")}</h2><span id="wr-pos-date" class="muted"></span></div><p id="wr-pos-coverage" class="muted wr-small"></p><div class="scroll"><table><thead><tr><th>{label("market","标的")}</th><th>{label("direction","方向")}</th><th>{label("size","数量")}</th><th>{label("entry","开仓均价")}</th><th>{label("notional","仓位价值")}</th><th>{label("upnl","未实现盈亏")}</th><th>{label("leverage","杠杆")}</th></tr></thead><tbody id="wr-positions"><tr><td colspan="7">—</td></tr></tbody></table></div></section><section class="wr-panel wr-section"><h2>{label("markets","近期主要交易标的")}</h2><p class="muted wr-small" id="wr-market-coverage"></p><div id="wr-markets">—</div></section></div><section class="wr-panel wr-section wr-recent"><div class="wr-section-head"><h2>{label("recent","近期真实成交")}</h2><span id="wr-fills-date" class="muted"></span></div><p id="wr-fill-coverage" class="muted wr-small"></p><div class="scroll"><table><thead><tr><th>{label("time","时间")}</th><th>{label("market","标的")}</th><th>{label("direction","方向")}</th><th>{label("price","成交价")}</th><th>{label("size","数量")}</th><th>{label("closedPnl","平仓盈亏")}</th><th>{label("chartTrade","图表")}</th></tr></thead><tbody id="wr-fills"><tr><td colspan="7">—</td></tr></tbody></table></div></section><section id="share-card" class="wr-panel wr-section"><h2>{label("history","公开历史表现")}</h2><p><span data-wr-text="equity">账户权益</span>：<span data-wr-field="equity">{money(r["equity"])}</span></p><div class="scroll"><table><thead><tr><th>{label("period","区间")}</th><th>{label("officialPnl","官方 PnL")}</th><th>{label("officialRoi","官方 ROI")}</th></tr></thead><tbody>{stats}</tbody></table></div><p><span data-wr-text="asOf">截至</span> <time data-wr-captured>{stamp}</time></p></section><section class="wr-panel wr-delay"><h2>{label("delay","延迟收益模拟")}</h2><p class="muted">{label("delayNote","收益采用交易所排行榜口径，不代表跟单收益。以下模拟仅供研究。")}</p><div class="scroll"><table><thead><tr><th>{label("delayTime","延迟")}</th><th>{label("simReturn","模拟收益率")}</th></tr></thead><tbody><tr><td>{label("30s","30秒")}</td>{delay_td(result,"30s")}</tr><tr><td>{label("5m","5分钟")}</td>{delay_td(result,"5m")}</tr></tbody></table></div>{method}</section></div>'
        p=out/a;p.mkdir(exist_ok=True);(p/"index.html").write_text(page("Hyperliquid 钱包 "+a[:10]+" 历史表现",body,f"/wallet-research/{a}/"),encoding="utf-8")
    periods=periods.replace('<button type="button" data-period="allTime" aria-pressed="false">'+label("allTime","全部历史")+'</button>',"")
    window=ranked["windows"]["month"]
    fmt=lambda t:datetime.datetime.fromtimestamp(t/1000,datetime.timezone.utc).strftime("%Y-%m-%d %H:%M")
    comparison_note=f'<p id="wr-comparison-window" class="muted">官方固定周期 · 统一快照参考区间：{fmt(window["start_ms"])} – {fmt(window["end_ms"])} UTC · {sum("month" in p for p in rank_periods.values())}/{len(rank_periods)} 个钱包通过历史覆盖校验；未通过不参与 PnL / ROI 排名。官方未公开精确计算边界。</p>'
    body=f'<div class="wr-heading"><div><div class="wr-eyebrow">Hyperliquid · {len(rows)} {label("researchWallets","个研究钱包")}</div><h1>{label("heroTitle","他们是怎么赚到的？")}</h1><p class="muted">{label("heroSub","从真实收益曲线发现值得研究的交易，再到图表看买卖点。")}</p>{source}</div></div><div id="wr-top" class="wr-top" aria-label="当前排名前三">{"".join(featured)}</div><section class="wr-panel">{comparison_note}<div class="wr-toolbar"><div class="wr-filter-group">{periods}<label class="wr-sort-label">{label("sort","排序")} <select id="wr-sort"><option value="pnl" data-wr-text="sortPnl">盈利</option><option value="roi" data-wr-text="sortRoi">收益率</option><option value="equity" data-wr-text="equity">账户权益</option><option value="volume" data-wr-text="volume">交易额</option><option value="drawdown" data-wr-text="drawdown">区间最大盈利回撤</option><option value="delay30" data-wr-text="delay30">每日新仓模拟 · 30秒</option><option value="delay5" data-wr-text="delay5">每日新仓模拟 · 5分钟</option><option value="rep30" data-wr-text="rep30">完整平仓复现 · 30秒（近似）</option><option value="rep5" data-wr-text="rep5">完整平仓复现 · 5分钟（近似）</option></select></label><button type="button" id="wr-sort-direction" aria-label="从大到小">↓</button></div><div class="wr-filter-group"><input id="wr-search" type="search" placeholder="搜索钱包地址" aria-label="搜索钱包地址" autocomplete="off"><span class="wr-count"><b id="wr-count">{len(rows)}</b> <span data-wr-text="walletCount">个钱包</span></span><button type="button" id="wr-more-metrics" aria-pressed="false">{label("moreMetrics","更多指标")}</button></div></div><div class="scroll"><table><thead><tr><th>#</th><th>{label("wallet","钱包")}</th>{sort_header("pnl","monthPnl","30天 PnL","id=wr-pnl-head")}{sort_header("roi","monthRoi","30天 ROI","id=wr-roi-head")}<th class="wr-delay-compare-cell">{label("delayComparison","同期收益对比")}<small> 1/7/30d</small></th><th class="wr-trend-cell">{label("trend","收益走势")}</th>{sort_header("equity","equity","账户权益","class=wr-equity-head")}{sort_header("volume","volume","交易额","class=wr-wide")}{sort_header("drawdown","drawdown","区间最大盈利回撤","class=wr-wide")}{sort_header("delay30","delay30","每日新仓模拟 · 30秒","class=wr-advanced")}{sort_header("delay5","delay5","每日新仓模拟 · 5分钟","class=wr-advanced")}{sort_header("rep30","rep30","完整平仓复现 · 30秒（近似）","class=wr-advanced")}{sort_header("rep5","rep5","完整平仓复现 · 5分钟（近似）","class=wr-advanced")}<th class="wr-action-cell">{label("chartTrade","图表")}</th></tr></thead><tbody id="wr-rows">{"".join(rows)}</tbody></table></div><p class="muted" id="wr-empty" hidden>{label("noMatches","没有匹配的钱包")}</p></section>{method}'
    (out/"index.html").write_text(page("Hyperliquid 钱包排行榜",body,"/wallet-research/"),encoding="utf-8")
    (out/"snapshot.json").write_text(json.dumps({**data,"comparison":ranked},ensure_ascii=False,allow_nan=False,indent=2)+"\n",encoding="utf-8")
def main():
    p=argparse.ArgumentParser();p.add_argument("--db",type=pathlib.Path,default=DEFAULT);p.add_argument("--universe",type=pathlib.Path);p.add_argument("--out",type=pathlib.Path,required=True);p.add_argument("--data-only",action="store_true");p.add_argument("--delay",type=pathlib.Path);p.add_argument("--from-snapshot",type=pathlib.Path);a=p.parse_args()
    if a.from_snapshot:
        render(json.loads(a.from_snapshot.read_text()),a.out,json.loads(a.delay.read_text()) if a.delay else None);return
    if a.universe:
        raw=json.loads(a.universe.read_text())
        if isinstance(raw,dict):raw=[r["address"] for r in raw["wallets"]]
        if not isinstance(raw,list) or not raw or any(not isinstance(x,str) or not ADDRESS.fullmatch(x) for x in raw):raise SystemExit("Invalid published universe")
        universe=sorted(set(raw))
    else:universe=addresses(a.db)
    if not universe:raise SystemExit("No shadow wallet addresses")
    board=read_leaderboard()
    data=snapshot(universe,board,datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"))
    if not any(r["periods"] for r in data["wallets"]):raise SystemExit("No official leaderboard matches")
    if a.data_only:
        if not all(r["periods"] for r in data["wallets"]):raise SystemExit("Incomplete official snapshot; keep last successful data")
        a.out.mkdir(parents=True,exist_ok=True)
        tmp=a.out/"snapshot.json.tmp"
        tmp.write_text(json.dumps(data,ensure_ascii=False,allow_nan=False,indent=2)+"\n",encoding="utf-8")
        tmp.replace(a.out/"snapshot.json")
    else:render(data,a.out,json.loads(a.delay.read_text()) if a.delay else None)
    print("wallets",len(data["wallets"]),"official matches",sum(bool(r["periods"]) for r in data["wallets"]))
if __name__=="__main__":main()

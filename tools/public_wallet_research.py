#!/usr/bin/env python3
"""Publish public Hyperliquid statistics for the existing shadow research universe.
No eligibility certification, private account details, or internal sizing data.
"""
import argparse, datetime, html, json, math, pathlib, re, sqlite3, urllib.request
SOURCE="https://stats-data.hyperliquid.xyz/Mainnet/leaderboard"
ADDRESS=re.compile(r"0x[0-9a-f]{40}")
DEFAULT=pathlib.Path.home()/"hyperliquid_bot/runtime/hyperliquid/candidate_pool.sqlite"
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
    chart=icon('M6 3v4m0 7v7m-2-14h4v7H4z M12 2v9m0 6v5m-2-11h4v6h-4z M18 3v5m0 7v6m-2-13h4v7h-4z')
    wallet=icon('M3 6h17v15H3z M3 6V4h15 M16 12h5v5h-5z M18 14.5h.01')
    return f"""<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>{esc(title)} | PolyEase Charts</title><meta name="description" content="研究 Hyperliquid 钱包公开历史收益，学习交易表现，自行判断是否跟随。"><link rel="canonical" href="https://chats.polyease.app{path}"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/wallet-research/style.css?v=2"><script type="module" src="/wallet-research/page.mjs?v=2"></script><script type="module" src="/wallet-research/share.mjs?v=2"></script></head><body class="wallet-research"><header><a class="brand" href="/"><img src="/icon.svg" alt="">Charts</a><nav class="wr-header-nav"><a href="/">{label("charts","图表")}</a><a href="/wallet-research/" aria-current="page">{label("ranking","钱包排行")}</a></nav><button id="wr-theme" type="button" aria-label="切换主题">☀</button></header><main>{body}</main><footer><span>{label("disclaimer","仅供研究和学习 · 历史表现不代表未来收益")}</span><a href="/">{label("back","返回图表")}</a></footer><nav class="wr-mobile-nav" aria-label="工作区"><a href="/">{chart}{label("charts","图表")}</a><a href="/wallet-research/" aria-current="page">{wallet}{label("ranking","钱包排行")}</a></nav><script type="module" src="/seo/acquisition.mjs"></script></body></html>"""
def delay_cell(result,key):
    if result.get('status')=='no_new_positions':return '无新开仓'
    if result.get('status')!='available':return '暂无可用数据'
    return f"{result[key]['return_pct']:+.4f}%"
def direction(v):
    return 'up' if v is not None and v>0 else 'down' if v is not None and v<0 else ''
def cell(field,value,fmt=money,tag='td'):
    return f'<{tag} data-wr-field="{field}" data-direction="{direction(value)}">{fmt(value)}</{tag}>'
def delay_td(result,key):
    v=result.get(key,{}).get('return_pct')
    return f'<td data-wr-delay="{key}" data-direction="{direction(v)}">{delay_cell(result,key)}</td>'
def render(data,out,delay=None):
    out.mkdir(parents=True,exist_ok=True)
    stamp=esc(data["captured_at"])
    source=f'<div class="wr-source"><span class="wr-status" id="wr-status">{label("snapshot","数据快照")}</span><time data-wr-captured>{stamp}</time><a href="{SOURCE}">{label("source","Hyperliquid 官方排行榜数据")}</a></div><p class="muted">{label("researchOnly","仅展示公开钱包数据，非跟单推荐。未返回的数据以 — 表示。")}</p>'
    results=(delay or {}).get('results',{})
    interval=''
    if delay:
        fmt=lambda t:datetime.datetime.fromtimestamp(t/1000,datetime.timezone.utc).isoformat(timespec='minutes')
        interval=f'<p class="muted"><span data-wr-text="window">延迟模拟窗口</span>：<time data-wr-window="start">{fmt(delay["start_ms"])}</time> – <time data-wr-window="end">{fmt(delay["end_ms"])}</time> UTC</p>'
    method=f'<details class="wr-method wr-panel"><summary>{label("method","数据与模拟说明")}</summary>{interval}<p>{label("methodText","假设初始资金 $1,000，按窗口起点钱包权益固定比例，仅跟随窗口内新开永续仓位。采用延迟后首个1分钟开盘价（额外0–59.999秒取整误差），按窗口末完成K线收盘价估值。计入假设吃单费、滑点及官方资金费率；不模拟最小订单、杠杆限制、强平或 Builder Fee。无新开仓不代表盈利或亏损。")}</p></details>'
    rows=[]
    for i,r in enumerate(data["wallets"],1):
        a=r["address"]; m=period(r,"month"); result=results.get(a,{})
        link=f'<a href="/wallet-research/{a}/" title="{a}">{a[:10]}…{a[-6:]}</a>'
        chart=f'<a class="wr-action" href="/?research_wallet={a}">{label("chartTrade","图表")}</a>'
        cells=cell("month.pnl",m.get("pnl"))+cell("month.roi",m.get("roi"),percent)+cell("week.pnl",period(r,"week").get("pnl"))+cell("equity",r["equity"])+delay_td(result,"30s")+delay_td(result,"5m")
        rows.append(f'<tr data-wallet="{a}"><td class="wr-rank" data-wr-rank>{i}</td><td>{link}</td>{cells}<td>{chart}</td></tr>')
        stats="".join(f'<tr><th>{label(k,name)}</th>{cell(k+".pnl",period(r,k).get("pnl"))}{cell(k+".roi",period(r,k).get("roi"),percent)}</tr>' for k,name in [("day","1天"),("week","7天"),("month","30天"),("allTime","全部历史")])
        metrics=f'<div class="wr-metrics"><div class="wr-metric wr-panel"><small>{label("monthPnl","30天 PnL")}</small>{cell("month.pnl",m.get("pnl"),tag="strong")}</div><div class="wr-metric wr-panel"><small>{label("monthRoi","30天 ROI")}</small>{cell("month.roi",m.get("roi"),percent,tag="strong")}</div><div class="wr-metric wr-panel"><small>{label("equity","账户权益")}</small>{cell("equity",r["equity"],tag="strong")}</div></div>'
        body=f'<div data-wallet-detail="{a}"><div class="wr-heading"><div><a href="/wallet-research/" class="wr-link">‹ {label("ranking","钱包排行")}</a><h1>{label("detail","钱包交易研究")}</h1><p class="address">{a}</p>{source}</div></div>{metrics}<div class="actions"><a class="primary" href="/?research_wallet={a}">{label("openChart","在 CHATS 图表查看交易记录")}</a><button id="share-image" data-wallet="{a}">{label("share","保存分享图片")}</button></div><section id="share-card" class="wr-panel"><h2>{label("history","公开历史表现")}</h2><p><span data-wr-text="equity">账户权益</span>：<span data-wr-field="equity">{money(r["equity"])}</span></p><div class="scroll"><table><thead><tr><th>{label("period","区间")}</th><th>{label("officialPnl","官方 PnL")}</th><th>{label("officialRoi","官方 ROI")}</th></tr></thead><tbody>{stats}</tbody></table></div><p><span data-wr-text="asOf">截至</span> <time data-wr-captured>{stamp}</time></p></section><section class="wr-panel wr-delay"><h2>{label("delay","延迟收益模拟")}</h2><p class="muted">{label("delayNote","收益采用交易所排行榜口径，不代表跟单收益。以下模拟仅供研究。")}</p><div class="scroll"><table><thead><tr><th>{label("delayTime","延迟")}</th><th>{label("simReturn","模拟收益率")}</th></tr></thead><tbody><tr><td>{label("30s","30秒")}</td>{delay_td(result,"30s")}</tr><tr><td>{label("5m","5分钟")}</td>{delay_td(result,"5m")}</tr></tbody></table></div>{method}</section></div>'
        p=out/a;p.mkdir(exist_ok=True);(p/"index.html").write_text(page("Hyperliquid 钱包 "+a[:10]+" 历史表现",body,f"/wallet-research/{a}/"),encoding="utf-8")
    body=f'<div class="wr-heading"><div><h1>{label("title","Hyperliquid 钱包排行榜")}</h1><p class="muted">{label("subtitle","研究公开钱包交易表现，按官方近30天 PnL 排序。用户自行学习和判断。")}</p>{source}</div></div><section class="wr-panel"><div class="wr-toolbar"><input id="wr-search" type="search" placeholder="搜索钱包地址" aria-label="搜索钱包地址" autocomplete="off"><span class="wr-count"><b id="wr-count">{len(rows)}</b> <span data-wr-text="walletCount">个钱包</span></span></div><div class="scroll"><table><thead><tr><th>#</th><th>{label("wallet","钱包")}</th><th>{label("monthPnl","30天 PnL")}</th><th>{label("monthRoi","30天 ROI")}</th><th>{label("weekPnl","7天 PnL")}</th><th>{label("equity","账户权益")}</th><th>{label("delay30","30秒延迟模拟")}</th><th>{label("delay5","5分钟延迟模拟")}</th><th>{label("chartTrade","图表")}</th></tr></thead><tbody id="wr-rows">{"".join(rows)}</tbody></table></div><p class="muted" id="wr-empty" hidden>{label("noMatches","没有匹配的钱包")}</p></section>{method}'
    (out/"index.html").write_text(page("Hyperliquid 钱包排行榜",body,"/wallet-research/"),encoding="utf-8")
    (out/"snapshot.json").write_text(json.dumps(data,ensure_ascii=False,allow_nan=False,indent=2)+"\n",encoding="utf-8")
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
    req=urllib.request.Request(SOURCE,headers={"User-Agent":"PolyEase-Charts-Wallet-Research/1.0"})
    with urllib.request.urlopen(req,timeout=45) as response:board=json.load(response)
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

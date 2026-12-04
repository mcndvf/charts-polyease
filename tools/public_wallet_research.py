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
def page(title,body,path):
    return f"""<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | PolyEase Charts</title><meta name="description" content="研究 Hyperliquid 钱包公开历史收益，学习交易表现，自行判断是否跟随。"><link rel="canonical" href="https://chats.polyease.app{path}"><link rel="stylesheet" href="/wallet-research/style.css"><script type="module" src="/wallet-research/share.mjs"></script></head><body><header><a href="/">PolyEase Charts</a><a href="/wallet-research/">钱包研究</a></header><main>{body}</main><footer>仅供研究和学习 · 历史表现不代表未来收益</footer><script type="module" src="/seo/acquisition.mjs"></script></body></html>"""
def delay_cell(result,key):
    if result.get('status')=='no_new_positions':return '无新开仓'
    if result.get('status')!='available':return '暂无可用数据'
    return f"{result[key]['return_pct']:+.4f}%"
def render(data,out,delay=None):
    out.mkdir(parents=True,exist_ok=True)
    stamp=esc(data["captured_at"])
    source=f'<p class="muted">抓取时间：<time>{stamp}</time> · <a href="{SOURCE}">Hyperliquid 官方排行榜数据</a>。仅展示公开钱包数据，非跟单推荐。未返回的数据以 — 表示。</p>'
    results=(delay or {}).get('results',{})
    interval=''
    if delay:
        fmt=lambda t:datetime.datetime.fromtimestamp(t/1000,datetime.timezone.utc).isoformat(timespec='minutes')
        interval=f'<p class="muted">延迟模拟窗口：{fmt(delay["start_ms"])} 至 {fmt(delay["end_ms"])} UTC；假设初始资金 $1,000，按窗口起点钱包权益固定比例，仅跟随窗口内新开永续仓位。采用延迟后首个1分钟开盘价（额外0–59.999秒取整误差），按窗口末完成K线收盘价估值。计入假设吃单费、滑点及官方资金费率；不模拟最小订单、杠杆限制、强平或 Builder Fee。无新开仓不代表盈利或亏损。</p>'
    rows=[]
    for r in data["wallets"]:
        a=r["address"]; m=period(r,"month"); result=results.get(a,{})
        rows.append(f'<tr><td><a href="/wallet-research/{a}/" title="{a}">{a[:10]}…{a[-6:]}</a></td><td>{money(m.get("pnl"))}</td><td>{percent(m.get("roi"))}</td><td>{money(period(r,"week").get("pnl"))}</td><td>{money(r["equity"])}</td><td>{delay_cell(result,"30s")}</td><td>{delay_cell(result,"5m")}</td></tr>')
        stats="".join(f'<tr><th>{label}</th><td>{money(period(r,k).get("pnl"))}</td><td>{percent(period(r,k).get("roi"))}</td></tr>' for k,label in [("day","1天"),("week","7天"),("month","30天"),("allTime","全部历史")])
        body=f'<h1>钱包交易研究</h1><p class="address">{a}</p>{source}<div id="share-card"><h2>公开历史表现</h2><p>账户权益：{money(r["equity"])}</p><table><thead><tr><th>区间</th><th>官方 PnL</th><th>官方 ROI</th></tr></thead><tbody>{stats}</tbody></table><p>截至 {stamp}</p></div><div class="actions"><a href="/?research_wallet={a}">在 CHATS 图表查看交易记录</a><button id="share-image" data-wallet="{a}">保存分享图片</button></div><p>收益采用交易所排行榜口径，不代表跟单收益。以下模拟仅供研究。</p>{interval}<div class="scroll"><table><thead><tr><th>延迟</th><th>模拟收益率</th></tr></thead><tbody><tr><td>30秒</td><td>{delay_cell(result,"30s")}</td></tr><tr><td>5分钟</td><td>{delay_cell(result,"5m")}</td></tr></tbody></table></div><p class="muted">仅显示有足够数据的模拟结果；无新开仓或数据不足不会被当作策略排名。</p>'
        p=out/a;p.mkdir(exist_ok=True);(p/"index.html").write_text(page("Hyperliquid 钱包 "+a[:10]+" 历史表现",body,f"/wallet-research/{a}/"),encoding="utf-8")
    body=f'<h1>Hyperliquid 钱包研究</h1><p>从现有影子观察钱包中研究公开交易表现。按官方近30天 PnL 排序，不代表平台认证或推荐。</p>{source}<p>{len(rows)} 个钱包 · 用户自行研究和判断。</p>{interval}<div class="scroll"><table><thead><tr><th>钱包</th><th>30天 PnL</th><th>30天 ROI</th><th>7天 PnL</th><th>账户权益</th><th>30秒延迟模拟</th><th>5分钟延迟模拟</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>'
    (out/"index.html").write_text(page("Hyperliquid 钱包研究",body,"/wallet-research/"),encoding="utf-8")
    (out/"snapshot.json").write_text(json.dumps(data,ensure_ascii=False,allow_nan=False,indent=2)+"\n",encoding="utf-8")
def main():
    p=argparse.ArgumentParser();p.add_argument("--db",type=pathlib.Path,default=DEFAULT);p.add_argument("--out",type=pathlib.Path,required=True);p.add_argument("--delay",type=pathlib.Path);p.add_argument("--from-snapshot",type=pathlib.Path);a=p.parse_args()
    if a.from_snapshot:
        render(json.loads(a.from_snapshot.read_text()),a.out,json.loads(a.delay.read_text()) if a.delay else None);return
    universe=addresses(a.db)
    if not universe:raise SystemExit("No shadow wallet addresses")
    req=urllib.request.Request(SOURCE,headers={"User-Agent":"PolyEase-Charts-Wallet-Research/1.0"})
    with urllib.request.urlopen(req,timeout=45) as response:board=json.load(response)
    data=snapshot(universe,board,datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"))
    if not any(r["periods"] for r in data["wallets"]):raise SystemExit("No official leaderboard matches")
    render(data,a.out,json.loads(a.delay.read_text()) if a.delay else None)
    print("wallets",len(data["wallets"]),"official matches",sum(bool(r["periods"]) for r in data["wallets"]))
if __name__=="__main__":main()

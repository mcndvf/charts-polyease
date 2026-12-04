#!/usr/bin/env python3
"""Generate reviewable X drafts from published CHATS wallet research, without posting."""
import argparse
import datetime as dt
import json
import math
import pathlib
import re

DAY = 86400000
ORIGIN = 'https://chats.polyease.app/wallet-research/'
SOURCE = 'https://api.hyperliquid.xyz/info'

def finite(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)

def stamp(ms):
    return dt.datetime.fromtimestamp(ms / 1000, dt.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')

def sampled(portfolio, start, end):
    # Never splice separately rebased official PnL histories.
    candidates = []
    for period in ('day', 'week', 'month', 'allTime'):
        points = {}
        for t, v in portfolio.get(period, {}).get('pnl', []):
            if finite(t) and finite(v) and start <= t <= end:
                points[int(t)] = v
        rows = sorted(points.items())
        if len(rows) >= 2:
            a, b = rows[0], rows[-1]
            candidates.append((a[0], -b[0], period, a, b))
    if not candidates:
        return None
    _, _, period, a, b = min(candidates, key=lambda r: (r[0], r[1]))
    return dict(start_ms=a[0], end_ms=b[0], pnl_usd=round(b[1]-a[1], 2), series=period)

def report(snapshot, observation, profiles, end):
    for obj, schema in [(snapshot,'charts.public-wallet-research.v1'),(observation,'charts.wallet-observation.v1'),(profiles,'charts.wallet-profiles.v1')]:
        if obj.get('schema') != schema:
            raise ValueError('unexpected public research schema')
    start = end - 7 * DAY
    rows = []
    addresses = sorted({w['address'].lower() for w in snapshot['wallets']})
    for address in addresses:
        if not re.fullmatch(r'0x[0-9a-f]{40}', address):
            raise ValueError('invalid public address')
        obs = observation['wallets'].get(address, {}).get('observed_from_ms')
        pf = profiles['wallets'].get(address, {}).get('portfolio', {})
        data = pf.get('data', {})
        row = dict(address=address, observed_from_ms=obs if finite(obs) else None,
                   portfolio_captured_at=pf.get('captured_at'), week=None, since_observation=None)
        if finite(obs) and obs <= end:
            row['week'] = sampled(data, max(start, obs), end)
            row['since_observation'] = sampled(data, obs, end)
        rows.append(row)
    available = [r for r in rows if r['week'] is not None]
    count = lambda predicate: sum(predicate(r['week']['pnl_usd']) for r in available)
    return dict(schema='charts.wallet-weekly-report.v1', source=SOURCE, start_ms=start, end_ms=end,
                universe=len(rows), available=len(available), unavailable=len(rows)-len(available),
                positive=count(lambda v:v>0), negative=count(lambda v:v<0), flat=count(lambda v:v==0),
                note='Current published cohort; observation start can reset. Actual sampled windows differ, not exact seven-day returns or first-ever selection. Missing samples are not zero.',
                wallets=rows)

def money(v):
    return ('+' if v >= 0 else '-') + '$' + format(abs(v), ',.2f')

def drafts(r):
    begin, end = stamp(r['start_ms'])[:10], stamp(r['end_ms'])[:10]
    posts = [
        f"CHATS 钱包观察周报｜{begin}—{end} UTC\n"
        f"当前 {r['universe']} 个公开研究钱包：{r['available']} 个有观察期内可用样本，"
        f"{r['positive']} 正、{r['negative']} 负、{r['flat']} 持平，{r['unavailable']} 个不足。"
        f"不把缺失当零；各钱包采样区间不同，非完整七日收益。\n{ORIGIN}?utm_source=x&utm_medium=social&utm_campaign=wallet_weekly",
    ]
    available = [row for row in r['wallets'] if row['week'] is not None]
    # Show both ends when present, never only the successful examples.
    for sign, title, key in [(1,'正收益样本',lambda row:-row['week']['pnl_usd']),(-1,'负收益样本',lambda row:row['week']['pnl_usd'])]:
        subset = [row for row in available if sign*row['week']['pnl_usd']>0]
        if not subset:
            continue
        row = min(subset,key=key)
        w = row['week']
        addr = row['address']
        posts.append(f"{title}（本周可用采样中金额极值）\n{addr[:10]}…{addr[-6:]}：{money(w['pnl_usd'])}\n"
                     f"{stamp(w['start_ms'])} → {stamp(w['end_ms'])}\n"
                     f"官方 PnL 采样差值，不是可复制收益。查看真实成交及图上买卖点：\n"
                     f"{ORIGIN}{addr}/?utm_source=x&utm_medium=social&utm_campaign=wallet_weekly")
    posts.append("观察起点可能因历史中断重置，不代表首次入选。数据直接来自 Hyperliquid。"
                 "CHATS 提供交易研究，不作跟单推荐；真实成交、延迟对照和样本限制见钱包详情。")
    return posts

def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp=path.with_suffix(path.suffix+'.tmp')
    tmp.write_text(content,encoding='utf-8')
    tmp.replace(path)

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--snapshot',type=pathlib.Path,required=True)
    p.add_argument('--observation',type=pathlib.Path,required=True)
    p.add_argument('--profiles',type=pathlib.Path,required=True)
    mode=p.add_mutually_exclusive_group()
    mode.add_argument('--end-date',help='UTC cutoff YYYY-MM-DD, default current UTC midnight')
    mode.add_argument('--weekly',action='store_true',help='Use most recent Monday UTC midnight, including timer catch-up')
    p.add_argument('--out',type=pathlib.Path,required=True)
    a=p.parse_args()
    end=dt.date.fromisoformat(a.end_date) if a.end_date else dt.datetime.now(dt.timezone.utc).date()
    if a.weekly:
        end -= dt.timedelta(days=end.weekday())
    if end > dt.datetime.now(dt.timezone.utc).date():
        p.error('cutoff must not be in the future')
    cutoff=int(dt.datetime.combine(end,dt.time(),dt.timezone.utc).timestamp()*1000)
    r=report(*(json.loads(f.read_text()) for f in (a.snapshot,a.observation,a.profiles)),cutoff)
    write(a.out/f'{end}.json',json.dumps(r,ensure_ascii=False,allow_nan=False,indent=2)+'\n')
    write(a.out/f'{end}.x-draft.txt','\n\n---\n\n'.join(drafts(r))+'\n')
    print(f"{end}: {r['available']}/{r['universe']} available; {r['positive']} positive, {r['negative']} negative, {r['flat']} flat")
if __name__=='__main__':
    main()

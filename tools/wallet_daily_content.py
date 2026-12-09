#!/usr/bin/env python3
"""Private editorial drafts, offline: only existing published research snapshots."""
import argparse
import datetime as dt
import hashlib
import json
import pathlib
import re
from urllib.parse import urlencode

from wallet_weekly_report import DAY, ORIGIN, finite, money, report, stamp, write
from wallet_editorial_package import open_cache, cached_chart, research_detail, pnl_chart, strategy_copy, render

CAMPAIGNS = ('wallet_activity', 'wallet_study', 'wallet_loss', 'wallet_consensus', 'wallet_weekly')

def tagged(address, campaign, content, source='x'):
    return ORIGIN + (address+'/' if address else '') + '?' + urlencode(dict(
        utm_source=source, utm_medium='social', utm_campaign=campaign, utm_content=content))

def exact_fill_url(address, fill, chart, content):
    """Official Telegram link to one historical fill, only when its price was verified
    against cached OHLC and the fill has an exchange trade ID; otherwise None."""
    if not isinstance(address,str) or not re.fullmatch(r'0x[0-9a-f]{40}',address) or not isinstance(chart,dict) or chart.get('kind')!='candles':
        return None
    marker, tid, coin, t = chart.get('marker') or {}, fill.get('tid'), fill.get('coin'), fill.get('time')
    if chart.get('interval') not in ('1m','5m','15m','1h') or chart.get('coin')!=coin or marker.get('time')!=t or marker.get('price')!=fill.get('price'):
        return None
    if not isinstance(tid,str) or not re.fullmatch(r'\d{1,24}',tid) or not isinstance(coin,str) or not re.fullmatch(r'[A-Za-z0-9_:.\-]{1,40}',coin) or isinstance(t,bool) or not isinstance(t,int) or not 10**11<=t<=4*10**12:
        return None
    return ORIGIN.removesuffix('wallet-research/')+'?'+urlencode(dict(research_wallet=address,coin=coin,period=chart['interval'],fill_time=t,fill_tid=tid,
        utm_source='telegram',utm_medium='social',utm_campaign='wallet_activity',utm_content=content))

def build(snapshot, observation, profiles, now, seen=(), study=None, replay=None, cache=None):
    weekly = report(snapshot, observation, profiles, now)
    date = dt.datetime.fromtimestamp(now/1000, dt.timezone.utc).strftime('%Y%m%d')
    pool = []
    open_sides = {}
    seen = set(seen)
    def add(campaign, key, address, text, evidence, score):
        digest = hashlib.sha256(key.encode()).hexdigest()
        if digest in seen:
            return
        content = date+'_'+digest[:12]
        pool.append(dict(campaign=campaign, content=content, event_key=digest, address=address,
                         text=text, evidence=evidence, score=score,
                         x_url=tagged(address,campaign,content),
                         telegram_url=tagged(address,campaign,content,'telegram')))
    for row in weekly['wallets']:
        address = row['address']
        short = address[:10]+'…'+address[-6:]
        profile = profiles['wallets'].get(address,{})
        f = profile.get('fills',{}).get('data',{})
        end = f.get('end_ms')
        if finite(end) and now-DAY <= end <= now:
            for trade in f.get('recent',[]):
                t, price, size = (trade.get(k) for k in ('time','price','size'))
                coin, direction = trade.get('coin'),trade.get('direction')
                if not all(finite(v) for v in (t,price,size)) or not now-DAY <= t <= end or price<=0 or size<=0:
                    continue
                if not isinstance(coin,str) or not re.fullmatch(r'[A-Za-z0-9:@._-]{1,40}',coin) or direction not in ('Open Long','Open Short','Close Long','Close Short'):
                    continue
                # An Open fill may be an increase, never claim a new position.
                key = json.dumps([address,coin,t,direction,price,size],separators=(',',':'))
                if direction.startswith('Open '):
                    sides = open_sides.setdefault(coin,{}).setdefault(address,{})
                    sides[direction] = max(t,sides.get(direction,0))
                add('wallet_activity',key,address,
                    f"{short} traded {coin}: {direction} fill, ${price*size:,.0f} notional at {price:g}. {stamp(t)}. This is a recorded fill, not necessarily a new position. See the actual trades on CHATS.",
                    dict(fill=trade, sample_end_ms=end,possibly_capped=f.get('possibly_capped')),price*size)
        w=row['week']
        if w and w['pnl_usd'] and now-DAY <= w['end_ms'] <= now:
            campaign='wallet_study' if w['pnl_usd']>0 else 'wallet_loss'
            key=json.dumps([address,campaign,w['start_ms'],w['end_ms'],w['pnl_usd']])
            detail=research_detail(address,study or {},replay or {},now,cache,loss=campaign=='wallet_loss') if study is not None else None
            if study is not None and not detail:continue
            chart=pnl_chart(row,profile)
            add(campaign,key,address,
                f"{short}: {money(w['pnl_usd'])} sampled PnL change. {stamp(w['start_ms'])} to {stamp(w['end_ms'])}. Not a full seven-day return or replicable profit. Explore the wallet's trades on CHATS.",
                dict(sample=w,observed_from_ms=row['observed_from_ms'],strategy=detail,chart=chart),abs(w['pnl_usd']))
    for coin, wallets in open_sides.items():
        long = sorted(a for a,s in wallets.items() if set(s)=={'Open Long'})
        short = sorted(a for a,s in wallets.items() if set(s)=={'Open Short'})
        if max(len(long),len(short))<3:
            continue
        key=json.dumps([coin,sorted((a,sorted(s.items())) for a,s in wallets.items())],separators=(',',':'))
        add('wallet_consensus',key,None,
            f"{coin}: observed open-side fills from {len(long)} long-only and {len(short)} short-only research wallets in the last 24h; {len(wallets)-len(long)-len(short)} had both. Partial recent-fill sample, not net positioning or a signal. Explore CHATS.",
            dict(coin=coin,long_wallets=long,short_wallets=short,ambiguous_count=len(wallets)-len(long)-len(short),
                 from_ms=now-DAY,to_ms=now),max(len(long),len(short)))
    # One best candidate per category; no repeated wallet in a batch.
    selected=[]
    for campaign in ('wallet_activity','wallet_study','wallet_loss','wallet_consensus'):
        choices=[r for r in pool if r['campaign']==campaign and r['address'] not in {s['address'] for s in selected}]
        if choices:
            choices.sort(key=lambda r:(r['score'],r['event_key']),reverse=True)
            if campaign=='wallet_activity' and cache is not None:
                for candidate in choices:
                    chart=cached_chart(cache,candidate['evidence']['fill'])
                    if chart:
                        candidate['evidence']['chart']=chart
                        candidate['telegram_url']=exact_fill_url(candidate['address'],candidate['evidence']['fill'],chart,candidate['content']) or candidate['telegram_url']
                        selected.append(candidate)
                        break
                else:
                    selected.append(choices[0])
            else:
                selected.append(choices[0])
    # Keep all four categories as candidates; the editor selects up to three for publishing.
    for r in selected:
        r.pop('score')
        evidence=r['evidence']
        if evidence.get('strategy'):
            r['text'],r['x_text']=strategy_copy(evidence['strategy'],evidence['sample'],r['address'][:10]+'…'+r['address'][-6:])
        elif r['campaign']=='wallet_activity':
            f=evidence['fill']
            r['x_text']=f"Look at this {f['coin']} fill: {f['direction']} at {f['price']:.7g}, ${f['price']*f['size']:,.0f} notional. {stamp(f['time'])}. Actual recorded fill, not necessarily a new position. Historical, not a signal."
        else:
            r['x_text']=r['text']
        r['x_text']=r['x_text']+'\n'+r['x_url']
        r['image']=None
        r['status']='DRAFT_ONLY'
        r['post_url']=None
    return dict(schema='charts.wallet-daily-content.v1',generated_ms=now,universe=weekly['universe'],
                available_weekly_samples=weekly['available'],status='DRAFT_ONLY' if selected else 'NO_ELIGIBLE_CONTENT',items=selected)

def main():
    p=argparse.ArgumentParser()
    for k in ('snapshot','observation','profiles','out'):
        p.add_argument('--'+k,type=pathlib.Path,required=True)
    for k in ('study','replay','cache'):
        p.add_argument('--'+k,type=pathlib.Path,required=True)
    a=p.parse_args()
    now=int(dt.datetime.now(dt.timezone.utc).timestamp()*1000)
    day=dt.datetime.fromtimestamp(now/1000,dt.timezone.utc).date()
    target=a.out/f'{day}.json'
    if target.exists():
        write(a.out/'latest.json',target.read_text())
        print(f'{day}: existing editorial batch retained')
        return
    seen=set()
    for f in a.out.glob('????-??-??.json'):
        old=json.loads(f.read_text())
        if old.get('schema')=='charts.wallet-daily-content.v1':
            seen.update(r['event_key'] for r in old['items'])
    study,replay=(json.loads(f.read_text()) for f in (a.study,a.replay))
    if study.get('schema')!='charts.wallet-study.v1' or replay.get('schema')!='charts.wallet-replication.v1':raise ValueError('unexpected study or replay schema')
    with open_cache(a.cache) as db:
        result=build(*(json.loads(f.read_text()) for f in (a.snapshot,a.observation,a.profiles)),now,seen,study,replay,db)
    for item in result['items']:
        item['image']=render(item,a.out/'images')
        # Only a real, source-matched image and text is eligible for X.
        item['status']='READY_FOR_REVIEW' if item['image'] else 'NO_VERIFIED_IMAGE'
    result['package_version']=1
    write(target,json.dumps(result,ensure_ascii=False,allow_nan=False,indent=2)+'\n')
    write(a.out/'latest.json',target.read_text())
    write(a.out/f'{day}.x-draft.txt','\n\n---\n\n'.join(
        f"{r['content']} · {r['status']}\n{r['x_text']}" for r in result['items'])+'\n')
    print(f'{day}: {result["status"]}; {len(result["items"])} drafts; no publishing')
if __name__=='__main__':
    main()

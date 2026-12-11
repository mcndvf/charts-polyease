#!/usr/bin/env python3
"""Observed public main-account perpetual trade cycles, not a copy recommendation."""
import argparse, collections, datetime as dt, json, math, pathlib, statistics, time
from wallet_delay_replay import request, raw_request, fills_for, perp, finite, after, near, DAY
import wallet_research_cache as cache_store
def safe_fills(addr,start,end):
    if cache_store.enabled():
        raw,complete=cache_store.shared().fills(addr,start,end,raw_request,partial=True)
        if not raw and not complete:raise ValueError('fill coverage unavailable')
        return raw,complete

    try:return fills_for(addr,start,end),True
    except ValueError:
        # The exchange's newest-fill limit can hide early history. Report only a sample.
        raw=request({'type':'userFills','user':addr,'aggregateByTime':False})
        return [r for r in raw if start<=int(r['time'])<end],False
def ordered(fills):
    groups=collections.defaultdict(list)
    for f in fills:
        if perp(f['coin']):groups[(f['coin'],int(f['time']))].append(f)
    states={};bad=set();out=collections.defaultdict(list)
    for (coin,t),fs in sorted(groups.items()):
        if coin in bad:continue
        if coin in states:pos=states[coin]
        else:
            choices=[finite(f['startPosition']) for f in fs if not any(g is not f and near(after(g),finite(f['startPosition'])) for g in fs)]
            if len(fs)==1:choices=[finite(fs[0]['startPosition'])]
            if len(choices)!=1:bad.add(coin);continue
            pos=choices[0]
        while fs:
            choices=[f for f in fs if near(finite(f['startPosition']),pos)]
            if len(choices)!=1:bad.add(coin);break
            f=choices[0];fs.remove(f);out[coin].append(f);pos=after(f)
        states[coin]=pos
    return {c:r for c,r in out.items() if c not in bad},sorted(bad)
def cycles(rows):
    trades=[];groups,bad=ordered(rows);incomplete=0
    for coin,fs in groups.items():
        if any(f.get('feeToken')!='USDC' or finite(f['sz'])<0 or (finite(f['sz'])>0 and finite(f['px'])<=0) or (finite(f['sz'])==0 and (finite(f['fee'])!=0 or finite(f['closedPnl'])!=0)) for f in fs):
            bad.append(coin);continue
        t=None
        for f in fs:
            before=finite(f['startPosition']);end=after(f);sz=finite(f['sz']);px=finite(f['px'])
            if sz==0 and near(before,end) and finite(f['fee'])==0 and finite(f['closedPnl'])==0:continue
            if sz<=0 or px<=0:raise ValueError('invalid fill')
            fee=finite(f['fee']);pnl=finite(f['closedPnl']);side=1 if f['side']=='B' else -1
            if f.get('feeToken')!='USDC':raise ValueError('fee denomination unavailable')
            close=min(abs(before),sz) if before*side<0 else 0
            opening=sz-close
            if close>0 and t:
                t['exit_size']+=close;t['exit_value']+=close*px;t['pnl']+=pnl;t['fees']+=fee*close/sz;t['legs']+=1
            if close and (near(end,0) or before*end<0):
                if t:
                    t['closed_at']=int(f['time']);t['hold_ms']=t['closed_at']-t['opened_at'];t['net_before_funding']=t['pnl']-t['fees']
                    t['avg_entry']=t['entry_value']/t['entry_size'];t['avg_exit']=t['exit_value']/t['exit_size'];trades.append(t)
                else:incomplete+=1
                t=None
            if opening>0:
                if near(before,0) or before*end<0:
                    t={'coin':coin,'side':'long' if side>0 else 'short','opened_at':int(f['time']),'entry_size':0.,'exit_size':0.,'entry_value':0.,'exit_value':0.,'pnl':0.,'fees':0.,'legs':0}
                if t:
                    t['entry_size']+=opening;t['entry_value']+=opening*px;t['fees']+=fee*opening/sz;t['legs']+=1
    trades.sort(key=lambda r:r['closed_at'],reverse=True)
    return trades,sorted(set(bad)),incomplete
def metrics(trades):
    net=[t['net_before_funding'] for t in trades];wins=[v for v in net if v>0]
    return {'closed':len(net),'wins':len(wins),'win_rate':len(wins)/len(net) if net else None,'net_before_funding':sum(net) if net else None,'ex_largest_win':sum(net)-max(wins,default=0) if net else None,'largest_win_share':max(wins)/sum(wins) if wins else None,'median_hold_ms':statistics.median(t['hold_ms'] for t in trades) if trades else None}
def equity_dd(rows):
    peak=0.;worst=None
    for _,v in rows:
        if v<0:continue
        peak=max(peak,v)
        if peak>0:worst=max(worst or 0,(peak-v)/peak)
    return worst
def monthly(rows):
    # Perpetual-only cumulative PnL (the part a copy can follow) read at the exact UTC month boundaries.
    # All-time sampling is often weekly: interpolate between the two samples around a boundary, and skip a
    # month when they are more than 15 days apart (no reliable reading there).
    if len(rows)<2:return []
    import bisect
    rows=sorted(rows);times=[t for t,_ in rows]
    def at(x):
        j=bisect.bisect_right(times,x)-1
        if j<0:return None
        if times[j]==x:return rows[j][1]
        if j+1>=len(times) or times[j+1]-times[j]>15*DAY:return None
        return rows[j][1]+(rows[j+1][1]-rows[j][1])*(x-times[j])/(times[j+1]-times[j])
    first=dt.datetime.fromtimestamp(times[0]/1000,dt.timezone.utc).replace(day=1,hour=0,minute=0,second=0,microsecond=0)
    last=dt.datetime.fromtimestamp(times[-1]/1000,dt.timezone.utc).replace(day=1,hour=0,minute=0,second=0,microsecond=0)
    out=[]
    while first<last:
        nxt=(first.replace(day=28)+dt.timedelta(days=4)).replace(day=1)
        lo=int(first.timestamp()*1000);hi=int(nxt.timestamp()*1000);a=at(lo);b=at(hi)
        if a is not None and b is not None:
            out.append({'month':first.strftime('%Y-%m'),'pnl':b-a,'start_ms':lo,'end_ms':hi})
        first=nxt
    return out[-12:]
def collect(addr,end):
    start=end-30*DAY;raw,complete=safe_fills(addr,start,end)
    unique={(r['coin'],str(r['tid'])):r for r in raw};raw=list(unique.values())
    # Capacity-limited response can be missing older rows even if fewer than 10k returned.
    trades,bad,incomplete=cycles(raw)
    pf=dict(request({'type':'portfolio','user':addr}))
    def points(name,field):return sorted((int(t),finite(v)) for t,v in pf.get(name,{}).get(field,[]))
    eq=points('month','accountValueHistory');pnl=points('perpAllTime','pnlHistory')
    obs=[int(r['time']) for r in raw];orders={(r['coin'],str(r.get('oid',r['tid']))) for r in raw}
    return {'start_ms':start,'end_ms':end,'oldest_fill_ms':min(obs,default=None),'complete':complete and not bad,'fill_count':len(raw),'order_count':len(orders),'excluded_markets':bad,'opening_missing':incomplete,'metrics':metrics(trades),'trades':trades[:100],'monthly':monthly(pnl),'monthly_basis':'perp_utc_month','equity_drawdown':equity_dd(eq),'equity_window':[eq[0][0],eq[-1][0]] if eq else None}
def main():
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--out',type=pathlib.Path,required=True);p.add_argument('--only-missing',action='store_true');a=p.parse_args()
    old={}
    if a.out.exists():
        try:old=json.loads(a.out.read_text())['wallets']
        except Exception:pass
    end=int(time.time()*1000)//60000*60000
    universe={w['address'] for w in json.loads(a.snapshot.read_text())['wallets']}
    out={k:v for k,v in old.items() if k in universe}
    a.out.parent.mkdir(parents=True,exist_ok=True)
    def publish():
        tmp=a.out.with_suffix('.tmp');tmp.write_text(json.dumps({'schema':'charts.wallet-study.v1','source':'https://api.hyperliquid.xyz/info','wallets':out},allow_nan=False,separators=(',',':'))+'\n');tmp.replace(a.out)
    for w in json.loads(a.snapshot.read_text())['wallets']:
        addr=w['address']
        if a.only_missing and addr in old:out[addr]=old[addr];continue
        try:out[addr]=collect(addr,end);print(addr[:10],out[addr]['metrics']['closed'],out[addr]['complete'],flush=True)
        except Exception as e:
            if addr in old:out[addr]=old[addr]
            print(addr[:10],'unavailable',str(e)[:100],flush=True)
        publish()
        time.sleep(1.2)
    if not out:raise SystemExit('no available study')
    publish()
if __name__=='__main__':main()

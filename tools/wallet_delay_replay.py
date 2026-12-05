#!/usr/bin/env python3
"""Independent read-only research replay, not the live copy strategy.
Official fills, 1m candle opens and historical funding only. No HyperX.
"""
import argparse, bisect, collections, datetime, json, math, os, pathlib, time, urllib.request, urllib.error
import hl_budget
import wallet_research_cache as cache_store
INFO='https://api.hyperliquid.xyz/info'
MINUTE=60000
DAY=86400000
CAPITAL=1000.
DELAYS=(30000,300000)
def finite(x):
    n=float(x)
    if not math.isfinite(n): raise ValueError('nonfinite')
    return n
def raw_request(payload,budget=None):
    """POST /info through the host-wide weight budget; 429 and transient errors retry with a shared cooldown."""
    if os.environ.get("CHARTS_RESEARCH_LOCAL_ONLY")=="1":raise ValueError("verified local data unavailable")
    budget=budget or hl_budget.shared()
    req=urllib.request.Request(INFO,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json','User-Agent':'PolyEase-Charts-Research/1.0'})
    last=None
    for attempt in range(6):
        base=hl_budget.base_weight(payload); reserved=hl_budget.reserve_weight(payload)
        budget.acquire(reserved)
        try:
            with urllib.request.urlopen(req,timeout=30) as r:
                data=json.load(r)
            weight=base+hl_budget.extra_weight(payload,data)
            budget.charge(weight-reserved);budget.ok()
            if cache_store.enabled():cache_store.shared().metric(payload.get("type","unknown"),requests=1,items=len(data) if isinstance(data,list) else 0,weight=weight)
            return data
        except urllib.error.HTTPError as e:
            last=e
            if cache_store.enabled():cache_store.shared().metric(payload.get("type","unknown"),requests=1,weight=base,limited=int(e.code==429))
            budget.charge(base-reserved)
            if e.code==429:
                retry=e.headers.get('Retry-After') if e.headers else None
                budget.limited(float(retry) if retry and retry.replace('.','',1).isdigit() else None);continue
            if e.code<500:raise
        except (urllib.error.URLError,TimeoutError,ConnectionError) as e:
            last=e
            if cache_store.enabled():cache_store.shared().metric(payload.get("type","unknown"),requests=1,weight=base)
            budget.charge(base-reserved)
        time.sleep(min(30,2*2**attempt))
    raise last or RuntimeError('unavailable')
def request(payload,budget=None):
    if budget is not None or not cache_store.enabled():return raw_request(payload,budget)
    store=cache_store.shared();kind=payload.get('type')
    if kind=='portfolio':return store.portfolio(payload['user'],raw_request)
    if kind=='candleSnapshot':
        r=payload['req'];interval=r['interval']
        if interval in cache_store.INTERVALS:
            return store.market('candle',r['coin']+'|'+interval,r['startTime'],r['endTime']+1,raw_request,interval)
    if kind=='fundingHistory':return store.market('funding',payload['coin'],payload['startTime'],payload['endTime']+1,raw_request)
    return raw_request(payload)

def fills_for(user,start,end):
    if cache_store.enabled():
        rows,complete=cache_store.shared().fills(user,start,end,raw_request)
        if not complete:raise ValueError('fill history capacity or coverage incomplete')
        return rows

    rows=[]; cursor=start
    # Official endpoint returns a maximum of 2,000 rows per request and 10,000 recent fills.
    while cursor<end:
        page=request({'type':'userFillsByTime','user':user,'startTime':cursor,'endTime':end-1,'aggregateByTime':False})
        if not isinstance(page,list):raise ValueError('invalid fills')
        rows.extend(page)
        if len(rows)>=10000:raise ValueError('fill history capacity reached')
        if len(page)<2000:break
        boundary=max(int(f['time']) for f in page)
        # Re-query the boundary to avoid losing other fills sharing its timestamp.
        edge=request({'type':'userFillsByTime','user':user,'startTime':boundary,'endTime':boundary,'aggregateByTime':False})
        if len(edge)>=2000 or boundary<cursor:raise ValueError('fill boundary incomplete')
        rows.extend(edge);cursor=boundary+1
    unique={(f['coin'],str(f['tid'])):f for f in rows if start<=int(f['time'])<end}
    return list(unique.values())
def perp(c):return isinstance(c,str) and not c.startswith('@') and '/' not in c and c!='PURR'
def after(f):return finite(f['startPosition'])+(1 if f['side']=='B' else -1)*finite(f['sz'])
def near(a,b):return abs(a-b)<=1e-8*max(1,abs(a),abs(b))
def targets(fills):
    """Net same-ms fills via position continuity; skip preexisting exposure."""
    groups=collections.defaultdict(list)
    for f in fills:
        if perp(f['coin']):groups[(int(f['time']),f['coin'])].append(f)
    state={};active=set();out=[]
    for (t,coin),fs in sorted(groups.items()):
        remaining=list(fs)
        if coin in state:before=state[coin]
        else:
            candidates=[finite(f['startPosition']) for f in fs if not any(g is not f and near(after(g),finite(f['startPosition'])) for g in fs)]
            if len(candidates)!=1:
                # If a cycle has identical start/end, no defensible order from time alone.
                if len(fs)==1:candidates=[finite(fs[0]['startPosition'])]
                else:raise ValueError('ambiguous same-ms initial fills')
            before=candidates[0]
        pos=before
        while remaining:
            matched=[f for f in remaining if near(finite(f['startPosition']),pos)]
            if len(matched)!=1:raise ValueError('fill continuity incomplete')
            f=matched[0];remaining.remove(f);new=after(f)
            if near(pos,0) or pos*new<0:active.add(coin)
            pos=new
        state[coin]=pos
        if coin in active:
            out.append((t,coin,pos))
            if near(pos,0):active.discard(coin)
    return out
def load_market(coin,start,end,events=None):
    if events is not None and cache_store.enabled():
        funding=request({'type':'fundingHistory','coin':coin,'startTime':start,'endTime':end-1})
        rates=[(int(r['time']),finite(r['fundingRate'])) for r in funding if start<=int(r['time'])<end]
        needed={end-MINUTE,*[t//MINUTE*MINUTE for t,_ in rates]}
        for t,c,_ in events:
            if c==coin:
                for delay in DELAYS:
                    bar=(t+delay+MINUTE-1)//MINUTE*MINUTE
                    if bar<end:needed.add(bar)
        # Merge gaps when the weight of extra candles is below another base request.
        # Already cached ranges are removed by the shared store before requesting.
        spans=[]
        for t in sorted(x for x in needed if start<=x<end):
            if spans and t-spans[-1][1]<=1200*MINUTE:spans[-1][1]=t+MINUTE
            else:spans.append([t,t+MINUTE])
        bars={}
        for lo,hi in spans:
            raw=request({'type':'candleSnapshot','req':{'coin':coin,'interval':'1m','startTime':lo,'endTime':hi-1}})
            bars.update({int(r['t']):(finite(r['o']),finite(r['c'])) for r in raw if start<=int(r['t'])<end and int(r['T'])<end})
        return sorted(bars),bars,rates
    raw=request({'type':'candleSnapshot','req':{'coin':coin,'interval':'1m','startTime':start,'endTime':end-1}})
    bars={int(r['t']):(finite(r['o']),finite(r['c'])) for r in raw if start<=int(r['t'])<end and int(r['T'])<end}
    if not bars:raise ValueError('no candle coverage')
    funding=request({'type':'fundingHistory','coin':coin,'startTime':start,'endTime':end-1})
    if not isinstance(funding,list) or len(funding)>=500:raise ValueError('funding history incomplete')
    rates=[(int(r['time']),finite(r['fundingRate'])) for r in funding if start<=int(r['time'])<end]
    return sorted(bars),bars,rates
def simulate(events,markets,ratio,start,end,delay,builder_bps=0):
    timeline=[];pending=0
    for t,c,q in events:
        when=t+delay
        if when>=end:pending+=1;continue
        ts,bars,_=markets[c];i=bisect.bisect_left(ts,when)
        if i==len(ts) or ts[i]-when>=MINUTE:raise ValueError('missing delayed candle')
        timeline.append((ts[i],1,c,q*ratio,bars[ts[i]][0]))
    for c,(ts,bars,rates) in markets.items():
        for t,rate in rates:
            timeline.append((t,0,c,rate,None))
    cash=CAPITAL;positions=collections.defaultdict(float);fees=0.;funding=0.;trades=0
    for t,kind,c,v,px in sorted(timeline,key=lambda r:(r[0],r[1])):
        ts,bars,_=markets[c];q=positions[c]
        if kind==0:
            if not q:continue
            k=t//MINUTE*MINUTE
            if k not in bars:raise ValueError('missing funding candle')
            amount=q*bars[k][0]*v;cash-=amount;funding-=amount
            continue
        d=v-q
        if near(d,0):continue
        fee_rate=(.0009 if ':' in c else .00045)+builder_bps/10000
        slip=.001 if ':' in c else .0005
        px*=1+(1 if d>0 else -1)*slip
        fee=abs(d)*px*fee_rate
        cash-=d*px+fee;fees+=fee;positions[c]=v;trades+=1
    for c,q in positions.items():
        if near(q,0):continue
        ts,bars,_=markets[c]
        if end-MINUTE not in bars:raise ValueError('missing end mark')
        cash+=q*bars[end-MINUTE][1]
    return {'return_pct':round((cash/CAPITAL-1)*100,4),'pnl_usd':round(cash-CAPITAL,2),'trades':trades,'fees_usd':round(fees,2),'funding_usd':round(funding,2),'pending':pending}
def sampled_window(pf,start,end,user=None):
    eqs={int(t):finite(v) for t,v in pf.get('week',{}).get('accountValueHistory',[])}
    pnls={int(t):finite(v) for t,v in pf.get('week',{}).get('pnlHistory',[])}
    points=sorted(set(eqs)&set(pnls))
    def before(t):
        i=bisect.bisect_right(points,t)-1
        return points[i] if i>=0 and t-points[i]<=4*3600000 else None
    def point(boundary):
        store=cache_store.shared() if user and cache_store.enabled() else None
        if store:
            old=store.boundary(user,boundary)
            if old:return old
        t=before(boundary)
        if t is None:return None
        value=(t,eqs[t],pnls[t])
        return store.boundary(user,boundary,value) if store else value
    a,b=point(start),point(end)
    if a is None or b is None or a[0]>=b[0] or a[1]<=0:return None
    return a[0],b[0],a[1],(b[2]-a[2])/a[1]*100
def collect(snapshot,end=None,builder_bps=0,aligned=False,coverage_end=None,on_result=None):
    end=end or int(time.time()*1000)//MINUTE*MINUTE;start=end-DAY
    cache={};out={}
    for row in snapshot['wallets']:
        addr=row['address']
        try:
            sample=sampled_window({},start,end,addr) if aligned and cache_store.enabled() else None
            pf={}
            if not sample:
                pf=dict(request({'type':'portfolio','user':addr}))
                sample=sampled_window(pf,start,end,addr) if aligned else None
            if aligned and sample is None:raise ValueError('official sampled boundary unavailable')
            lo,hi=start,end
            actual=None
            if sample:
                a,b,equity,actual=sample;lo=a//MINUTE*MINUTE;hi=b//MINUTE*MINUTE
            else:
                eq=[(int(t),finite(v)) for t,v in pf['week']['accountValueHistory'] if int(t)<=start and finite(v)>0]
                if not eq:raise ValueError('historical starting equity missing')
                _,equity=max(eq)
            fills=fills_for(addr,lo,hi if cache_store.enabled() else max(hi,coverage_end or hi));fills=[f for f in fills if lo<=int(f['time'])<hi];events=targets(fills)
            if not events:out[addr]={'status':'no_new_positions','fills':len(fills)}
            else:
                coins={c for _,c,_ in events};markets={}
                for c in sorted(coins):
                    key=(c,lo,hi)
                    if cache_store.enabled() or key not in cache:
                        try:cache[key]=load_market(c,lo,hi,events)
                        except Exception as e:cache[key]=e
                    if isinstance(cache[key],Exception):raise ValueError('market data unavailable: '+c)
                    markets[c]=cache[key]
                out[addr]={'status':'available','fills':len(fills),'30s':simulate(events,markets,CAPITAL/equity,lo,hi,30000,builder_bps),'5m':simulate(events,markets,CAPITAL/equity,lo,hi,300000,builder_bps)}
            out[addr].update(start_ms=lo,end_ms=hi,wallet_return_pct=actual,wallet_start_ms=sample[0] if sample else None,wallet_end_ms=sample[1] if sample else None)
        except Exception as e:
            out[addr]={'status':'unavailable','reason':str(e)[:160]}
        print(addr[:10],out[addr]['status'],out[addr].get('reason',''),flush=True)
        if on_result:on_result(addr,out[addr])
    return {'schema':'charts.wallet-delay.v1','source':INFO,'start_ms':start,'end_ms':end,'capital_usd':CAPITAL,'price_model':'first 1m open at or after delay (0-59.999s additional rounding); final completed 1m close','sizing':'fixed proportional size using last public starting equity; new perpetual positions only; no leverage/liquidation/minimum-size execution model','costs':f'assumed main taker 4.5bp + 5bp slippage, HIP-3 9bp + 10bp slippage; official funding; builder {builder_bps:g}bp','builder_bps':builder_bps,'aligned':aligned,'results':out}
def main():
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--out',type=pathlib.Path,required=True);a=p.parse_args()
    result=collect(json.loads(a.snapshot.read_text()))
    if all(r['status']=='unavailable' for r in result['results'].values()):
        raise SystemExit('All research data unavailable; keep last successful snapshot')
    a.out.parent.mkdir(parents=True,exist_ok=True)
    tmp=a.out.with_suffix('.json.tmp')
    tmp.write_text(json.dumps(result,ensure_ascii=False,indent=2,allow_nan=False)+'\n')
    tmp.replace(a.out)
    print(collections.Counter(r['status'] for r in result['results'].values()),flush=True)
if __name__=='__main__':main()

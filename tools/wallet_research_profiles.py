#!/usr/bin/env python3
"""Public, timestamped wallet research details from official Hyperliquid APIs."""
import argparse, collections, datetime, json, math, pathlib, time
from wallet_delay_replay import request, raw_request
import wallet_research_cache as cache_store
from public_wallet_research import number
DAY=86400000
PERIODS=('day','week','month','allTime')
def points(rows):
    out={}
    for t,v in rows:
        n=number(v)
        if n is not None:out[int(t)]=n
    return [[t,v] for t,v in sorted(out.items())]
def drawdown(series):
    if len(series)<2:return None
    peak=series[0][1];worst=0
    for _,v in series:
        peak=max(peak,v);worst=max(worst,peak-v)
    return round(worst,2)
def portfolio(raw):
    out={}
    for k,v in raw:
        if k not in PERIODS:continue
        pnl=points(v.get('pnlHistory',[]));equity=points(v.get('accountValueHistory',[]))
        out[k]={'pnl':pnl,'equity':equity,'volume':number(v.get('vlm')),'drawdown_usd':drawdown(pnl)}
    return out
def positions(raw,dex):
    out=[]
    for x in raw['assetPositions']:
        p=x['position'];size=number(p.get('szi'))
        if not size:continue
        out.append({'coin':p['coin'],'dex':dex,'size':size,'entry':number(p.get('entryPx')),'notional':number(p.get('positionValue')),'pnl':number(p.get('unrealizedPnl')),'leverage':number(p.get('leverage',{}).get('value')),'liquidation':number(p.get('liquidationPx')),'margin_mode':p.get('leverage',{}).get('type'),'venue_equity':number(raw.get('marginSummary',{}).get('accountValue'))})
    return out
def fills(raw,start,end):
    by={}
    for r in raw:
        if start<=int(r['time'])<end:by[(r['coin'],str(r['tid']))]=r
    rows=sorted(by.values(),key=lambda r:(int(r['time']),int(r['tid'])),reverse=True)
    def clean(r):
        return {'coin':r['coin'],'time':int(r['time']),'tid':str(r['tid']),'direction':r.get('dir'),'side':r.get('side'),'price':number(r.get('px')),'size':number(r.get('sz')),'pnl':number(r.get('closedPnl')),'fee':number(r.get('fee')),'fee_token':r.get('feeToken')}
    markets=collections.Counter()
    for r in rows:markets[r['coin']]+=(number(r.get('px')) or 0)*(number(r.get('sz')) or 0)
    # 2,000 response cap: don't present counts or market totals as complete when capped.
    return {'start_ms':start,'end_ms':end,'sample_count':len(rows),'possibly_capped':len(raw)>=2000,'markets':[{'coin':c,'notional':round(v,2)} for c,v in markets.most_common(8)],'recent':[clean(r) for r in rows[:50]]}
def venue_directory():
    """Discover all registered HIP-3 venues once per refresh, not per wallet."""
    try:
        raw=request({'type':'perpDexs'})
        if not isinstance(raw,list) or not raw or raw[0] is not None:raise ValueError('invalid perpDexs')
        names=set()
        for row in raw:
            if row is None:continue
            if not isinstance(row,dict) or not isinstance(row.get('name'),str) or not row['name']:raise ValueError('invalid venue')
            names.add(row['name'])
        return sorted(names)
    except Exception as e:
        print('venue directory unavailable',type(e).__name__,flush=True)
        return None

def collect(addr,previous,venues):
    out={}
    def section(key,func):
        try:out[key]={'captured_at':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),'data':func()}
        except Exception as e:
            if previous.get(key):out[key]=previous[key]
            print(addr[:10],key,'unavailable',type(e).__name__,flush=True)
    section('portfolio',lambda:portfolio(request({'type':'portfolio','user':addr})))
    if cache_store.enabled() and 'portfolio' in out:
        captured=cache_store.shared().db.execute('SELECT at,body FROM portfolio WHERE k=?',(addr,)).fetchone()
        if captured and out['portfolio'].get('data')==portfolio(json.loads(captured[1])):out['portfolio']['captured_at']=datetime.datetime.fromtimestamp(captured[0]/1000,datetime.timezone.utc).isoformat(timespec='seconds')
    end=int(time.time()*1000);start=end-DAY
    def recent():
        if not cache_store.enabled():return fills(request({'type':'userFillsByTime','user':addr,'startTime':start,'endTime':end-1,'aggregateByTime':False}),start,end)
        raw,complete=cache_store.shared().fills(addr,start,end,raw_request,partial=True)
        if not raw and not complete:raise ValueError('fill coverage unavailable')
        result=fills(raw,start,end);result['possibly_capped']=not complete
        return result
    section('fills',recent)
    # All registered perpetual venues for this address; never infer flatness from fills.
    def pos():
        f=out.get('fills',{}).get('data',{})
        if venues is None:
            old=previous.get('positions',{}).get('data',{})
            known={r['coin'].split(':',1)[0] for r in f.get('markets',[]) if ':' in r['coin']}
            known.update(d for d in old.get('checked',[])+old.get('failed',[]) if d and d!='main')
            known.update(r['dex'] for r in old.get('positions',[]) if r.get('dex') and r['dex']!='main')
            dexes=sorted(known)
        else:
            dexes=venues
        checked=[];failed=[];items=[]
        for dex in ['',*dexes]:
            try:
                params={'user':addr,**({'dex':dex} if dex else {})}
                venue=positions(request({'type':'clearinghouseState',**params}),dex or 'main')
                # Optional current order evidence; failure never invalidates positions.
                if venue:
                    try:
                        orders=request({'type':'frontendOpenOrders',**params})
                        if not isinstance(orders,list):raise ValueError('orders unavailable')
                        observed=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
                        for p in venue:
                            triggers=[o for o in orders if o.get('coin')==p['coin'] and o.get('isTrigger') is True and (o.get('reduceOnly') is True or o.get('isPositionTpsl') is True) and o.get('side')==('A' if p['size']>0 else 'B') and (number(o.get('triggerPx')) or 0)>0]
                            p['protection']={'status':'ready' if all(o.get('orderType') in ('Take Profit Market','Take Profit Limit','Stop Market','Stop Limit') for o in triggers) else 'unknown','captured_at':observed,'tp':any(o.get('orderType') in ('Take Profit Market','Take Profit Limit') for o in triggers),'sl':any(o.get('orderType') in ('Stop Market','Stop Limit') for o in triggers)}
                    except Exception:
                        for p in venue:p['protection']={'status':'unknown'}
                items.extend(venue)
                checked.append(dex or 'main')
            except Exception:failed.append(dex or 'main')
        return {'checked':checked,'failed':failed,'coverage_complete':venues is not None and not failed,'positions':sorted(items,key=lambda r:-(r['notional'] or 0))}
    section('positions',pos)
    return out
def main():
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--out',type=pathlib.Path,required=True);p.add_argument('--address',help='Refresh only one published address, preserving other rows');a=p.parse_args()
    universe=[r['address'] for r in json.loads(a.snapshot.read_text())['wallets']]
    old={}
    if a.out.exists():
        try:old=json.loads(a.out.read_text()).get('wallets',{})
        except Exception:pass
    rows={addr:old[addr] for addr in universe if addr in old}
    a.out.parent.mkdir(parents=True,exist_ok=True)
    def publish():
        tmp=a.out.with_suffix('.tmp')
        tmp.write_text(json.dumps({'schema':'charts.wallet-profiles.v1','source':'https://api.hyperliquid.xyz/info','wallets':rows},allow_nan=False,separators=(',',':'))+'\n')
        tmp.replace(a.out)
    if a.address and a.address not in universe:raise SystemExit('Address not in published universe')
    venues=venue_directory()
    for addr in ([a.address] if a.address else universe):
        rows[addr]=collect(addr,old.get(addr,{}),venues)
        print(addr[:10],','.join(rows[addr]),flush=True)
        publish()
        time.sleep(1.5)
    if not any(rows.values()):raise SystemExit('No available public profiles')
    data={'schema':'charts.wallet-profiles.v1','source':'https://api.hyperliquid.xyz/info','wallets':rows}
    a.out.parent.mkdir(parents=True,exist_ok=True)
    tmp=a.out.with_suffix('.json.tmp');tmp.write_text(json.dumps(data,allow_nan=False,separators=(',',':'))+'\n');tmp.replace(a.out)
if __name__=='__main__':main()

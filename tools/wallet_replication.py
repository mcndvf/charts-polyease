#!/usr/bin/env python3
"""Copy replication of completed leader position cycles (research only, not a forecast).

For every completed cycle in public/wallet-research/study.json a hypothetical
follower opens the same direction at the first 1m candle open at or after
leader first open + delay, and closes at the first 1m open at or after the
leader's final close + delay. Return is per unit notional, unlevered, with
assumed taker fee + slippage on both sides (main 4.5bp+5bp, HIP-3 9bp+10bp) and
the 1bp builder fee. Funding is excluded on both sides so the comparison is
like for like. The leader return is net_before_funding / entry_value.

Scaled entries and exits are approximated by the first open and final close;
legs > 1 are reported. Candles are cached so the run can resume in chunks:
  python3 tools/wallet_replication.py --budget 150   # repeat until "complete"
"""
import argparse, hashlib, json, pathlib, statistics, sys, time, urllib.error
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
from wallet_delay_replay import request, finite, MINUTE
ROOT=pathlib.Path(__file__).resolve().parents[1]
W=ROOT/'public/wallet-research'
DELAYS={'30s':30000,'5m':300000}
BUILDER_BPS=1.0
def cost_bps(coin):return (9+10 if ':' in coin else 4.5+5)+BUILDER_BPS
# candleSnapshot serves only the latest 5,000 bars per interval, so 1m data covers
# about 3.4 days. Older cycles use the finest interval that still covers them; the
# effective delay is then "next bar open", which is coarser and recorded per cycle.
INTERVALS=(('1m',MINUTE),('5m',5*MINUTE),('15m',15*MINUTE))
def interval_for(when,now):
    for name,size in INTERVALS:
        if now-when<4900*size:return name,size
    return None,None
def bar_open(cache,coin,when,now=None):
    """First bar open at or after `when` at the finest available interval -> (open, bar_time, interval)."""
    now=now or int(time.time()*1000)
    name,size=interval_for(when,now)
    if name is None:return None,None,None
    start=when-when%size
    def value(b):
        v=cache.get(f'{coin}|{name}|{b}')
        if v is None and name=='1m':v=cache.get(f'{coin}|{b}')
        return v
    candidates=[b for b in (start,start+size) if b>=when]
    # Exact candle only. A missing candle is not a permanent negative cache.
    if candidates and value(candidates[0]) is not None:return value(candidates[0]),candidates[0],name
    raw=request({'type':'candleSnapshot','req':{'coin':coin,'interval':name,'startTime':start,'endTime':start+(7 if name=='1m' else 3)*size-1}})
    for r in raw or []:cache[f'{coin}|{name}|{int(r["t"])}']=finite(r['o'])
    for b in candidates:
        if value(b) is not None:return value(b),b,name
    return None,None,name

def cycle_return(side,entry,exit_,coin):
    gross=(exit_/entry-1)*(1 if side=='long' else -1)
    return gross-2*cost_bps(coin)/1e4
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--budget',type=float,default=150);ap.add_argument('--max-cycles',type=int,default=30);ap.add_argument('--study',default=str(W/'study.json'));ap.add_argument('--out',default=str(W/'replication.json'));ap.add_argument('--cache',default=str(pathlib.Path.home()/'.cache/chats-replication-candles.json'))
    a=ap.parse_args();deadline=time.time()+a.budget
    cache_path=pathlib.Path(a.cache);cache_path.parent.mkdir(parents=True,exist_ok=True)
    cache=json.loads(cache_path.read_text()) if cache_path.exists() else {}
    study=json.loads(pathlib.Path(a.study).read_text())
    if study.get('schema')!='charts.wallet-study.v1':raise SystemExit('unexpected study schema')
    out_path=pathlib.Path(a.out)
    try:prev=json.loads(out_path.read_text())
    except Exception:prev={}
    previous=prev.get('wallets',{})
    # Reuse only the same input and interval choices, not arbitrary previous results.
    out={addr:r for addr,r in previous.items() if addr in study['wallets']}
    pending=set(study['wallets'])
    def atomic(path,doc):
        tmp=path.with_name(path.name+'.tmp');tmp.write_text(json.dumps(doc,separators=(',',':')));tmp.replace(path)
    def publish():
        doc={'schema':'charts.wallet-replication.v1','complete':not pending,'pending':sorted(pending),'source':'https://api.hyperliquid.xyz/info','study_captured':study.get('captured_at'),'generated_ms':int(time.time()*1000),
             'method':'Most recent completed leader cycles (up to max_cycles per wallet); follower opens/closes at the first bar open (1m within ~3.4 days, else 5m or 15m; see resolution) at or after leader first open/final close + delay; per-unit unlevered; costs main 4.5bp+5bp, HIP-3 9bp+10bp per side plus 1bp builder; funding excluded on both sides; scaled legs approximated by first open and final close.',
             'delays_ms':DELAYS,'max_cycles':a.max_cycles,'wallets':out}
        atomic(out_path,doc)
        atomic(cache_path,cache)
    now=int(time.time()*1000)
    inputs={}
    for address,w in study['wallets'].items():
        trades=sorted(w.get('trades') or [],key=lambda c:c['closed_at'],reverse=True)[:a.max_cycles]
        intervals=[interval_for(c[t]+d,now)[0] for c in trades for t in ('opened_at','closed_at') for d in DELAYS.values()]
        fingerprint=hashlib.sha256(json.dumps([trades,intervals,len(w.get('trades') or []),bool(w.get('complete')),BUILDER_BPS],sort_keys=True).encode()).hexdigest()
        inputs[address]=(trades,fingerprint)
        if out.get(address,{}).get('input_fingerprint')==fingerprint and not out[address].get('retry_needed'):pending.discard(address)
    publish()
    for address in sorted(pending,key=lambda addr:out.get(addr,{}).get('attempted_ms',0)):
        w=study['wallets'][address]
        if out.get(address,{}).get('retry_needed') and now-out[address].get('attempted_ms',0)<3600000:continue
        if time.time()>deadline:break
        trades,fingerprint=inputs[address];rows=[];retry=False
        for c in trades:
            if time.time()>deadline:retry=True;break
            coin,side=c['coin'],c['side']
            if side not in('long','short') or not c.get('entry_value'):continue
            leader=c['net_before_funding']/c['entry_value']
            r={'coin':coin,'side':side,'opened_at':c['opened_at'],'closed_at':c['closed_at'],'legs':c.get('legs'),'leader_pct':leader*100}
            try:
                for k,d in DELAYS.items():
                    e,et,ei=bar_open(cache,coin,c['opened_at']+d,now);x,xt,xi=bar_open(cache,coin,c['closed_at']+d,now)
                    r[k]=None if e is None or x is None or xt<=et else cycle_return(side,e,x,coin)*100
                    r['resolution']=ei if ei==xi else f'{ei}/{xi}'
            except (urllib.error.URLError,TimeoutError,ConnectionError,ValueError) as err:
                retry=True
                print(address[:10],coin,'unavailable',str(err)[:100],flush=True)
                continue
            rows.append(r)
        if retry and address in previous:
            # Keep the timestamped last good wallet while this input awaits retry.
            out[address]={**previous[address],'retry_needed':True,'attempted_ms':int(time.time()*1000)}
            publish();continue
        ev=[r for r in rows if r['30s'] is not None and r['5m'] is not None]
        lead=sum(r['leader_pct'] for r in ev)
        def agg(k):
            s=sum(r[k] for r in ev)
            return {'sum_pct':s,'capture':(s/lead if lead>0 else None),'profitable_share':(sum(r[k]>0 for r in ev)/len(ev) if ev else None),'median_pct':(statistics.median(r[k] for r in ev) if ev else None)}
        out[address]={'cycles':len(w.get('trades') or []),'sampled':len(trades),'evaluated':len(ev),'complete_sample':bool(w.get('complete')),'leader_sum_pct':lead,'leader_profitable_share':(sum(r['leader_pct']>0 for r in ev)/len(ev) if ev else None),
            'delays':{k:agg(k) for k in DELAYS},'one_minute_share':(sum(r.get('resolution')=='1m' for r in ev)/len(ev) if ev else None),'cycles_detail':[{k:r.get(k) for k in ('coin','side','opened_at','closed_at','leader_pct','30s','5m','resolution')} for r in ev],
            'input_fingerprint':fingerprint,'generated_ms':int(time.time()*1000),'retry_needed':retry,'attempted_ms':int(time.time()*1000)}
        if not retry:pending.discard(address)
        publish()
    publish()
    # Existing low-priority shared-budget job, at most four additional gap
    # requests per run, only for actual mature prospective opportunity signals.
    try:
        from wallet_opportunities import warm_forward_cache
        calls=warm_forward_cache(out_path.parent/'.raw'/'opportunity-observations.json')
        if calls:print('opportunity evaluation cache requests:',calls,flush=True)
    except Exception as e:
        print('opportunity evaluation cache pending',type(e).__name__,flush=True)
    print(('complete: ' if not pending else 'pending retries: ')+f'{len(study["wallets"])-len(pending)}/{len(study["wallets"])} wallets ->',out_path)
if __name__=='__main__':main()

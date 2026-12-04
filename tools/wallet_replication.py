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
import argparse, json, pathlib, statistics, sys, time, urllib.error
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
    key=f'{coin}|{name}|{start}'
    if key not in cache and not (name=='1m' and f'{coin}|{start}' in cache):
        time.sleep(0.9)
        raw=request({'type':'candleSnapshot','req':{'coin':coin,'interval':name,'startTime':start,'endTime':start+(7 if name=='1m' else 3)*size-1}})
        for r in raw or []:cache[f'{coin}|{name}|{int(r["t"])}']=finite(r['o'])
        cache.setdefault(key,None)
    for b in (start,start+size):
        v=cache.get(f'{coin}|{name}|{b}')
        if v is None and name=='1m':v=cache.get(f'{coin}|{b}')  # legacy 1m cache keys
        if b>=when and v is not None:return v,b,name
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
    out={};complete=True
    for address,w in study['wallets'].items():
        rows=[]
        # Most recent completed cycles first; a bounded, recent sample per wallet.
        trades=sorted(w.get('trades') or [],key=lambda c:c['closed_at'],reverse=True)[:a.max_cycles]
        for c in trades:
            if time.time()>deadline:complete=False;break
            coin,side=c['coin'],c['side']
            if side not in('long','short') or not c.get('entry_value'):continue
            leader=c['net_before_funding']/c['entry_value']
            r={'coin':coin,'side':side,'opened_at':c['opened_at'],'closed_at':c['closed_at'],'legs':c.get('legs'),'leader_pct':leader*100}
            for k,d in DELAYS.items():
                while True:
                    try:e,et,ei=bar_open(cache,coin,c['opened_at']+d);x,xt,xi=bar_open(cache,coin,c['closed_at']+d);break
                    except urllib.error.HTTPError as err:
                        if err.code!=429:raise
                        if time.time()+35>deadline:complete=False;break
                        cache_path.write_text(json.dumps(cache));time.sleep(30)
                if not complete:break
                r[k]=None if e is None or x is None or xt<=et else cycle_return(side,e,x,coin)*100
                r['resolution']=ei if ei==xi else f'{ei}/{xi}'
            if not complete:break
            rows.append(r)
        if not complete:break
        ev=[r for r in rows if r['30s'] is not None and r['5m'] is not None]
        lead=sum(r['leader_pct'] for r in ev)
        def agg(k):
            s=sum(r[k] for r in ev)
            return {'sum_pct':s,'capture':(s/lead if lead>0 else None),'profitable_share':(sum(r[k]>0 for r in ev)/len(ev) if ev else None),'median_pct':(statistics.median(r[k] for r in ev) if ev else None)}
        out[address]={'cycles':len(w.get('trades') or []),'sampled':len(trades),'evaluated':len(ev),'complete_sample':bool(w.get('complete')),'leader_sum_pct':lead,'leader_profitable_share':(sum(r['leader_pct']>0 for r in ev)/len(ev) if ev else None),
            'delays':{k:agg(k) for k in DELAYS},'one_minute_share':(sum(r.get('resolution')=='1m' for r in ev)/len(ev) if ev else None),'cycles_detail':[{k:r.get(k) for k in ('coin','side','opened_at','closed_at','leader_pct','30s','5m','resolution')} for r in ev]}
    cache_path.write_text(json.dumps(cache))
    # A partial file is still useful: wallets not yet computed simply fall back in the UI.
    doc={'schema':'charts.wallet-replication.v1','complete':complete,'pending':[a for a in study['wallets'] if a not in out],'source':'https://api.hyperliquid.xyz/info','study_captured':study.get('captured_at'),'generated_ms':int(time.time()*1000),
         'method':'Most recent completed leader cycles (up to max_cycles per wallet); follower opens/closes at the first bar open (1m within ~3.4 days, else 5m or 15m; see resolution) at or after leader first open/final close + delay; per-unit unlevered; costs main 4.5bp+5bp, HIP-3 9bp+10bp per side plus 1bp builder; funding excluded on both sides; scaled legs approximated by first open and final close.',
         'delays_ms':DELAYS,'max_cycles':a.max_cycles,'wallets':out}
    out_path=pathlib.Path(a.out)
    # A partial run never replaces a previous complete result; its cache is kept for the next run.
    try:prev=json.loads(out_path.read_text())
    except Exception:prev=None
    if not complete and prev and prev.get('complete'):
        print(f'partial ({len(out)}/{len(study["wallets"])}); kept previous complete result');return
    # Atomic replace: readers never see a partial file.
    tmp=out_path.with_name(out_path.name+'.tmp');tmp.write_text(json.dumps(doc,separators=(',',':')));tmp.replace(out_path)
    tmp_cache=cache_path.with_name(cache_path.name+'.tmp');tmp_cache.write_text(json.dumps(cache));tmp_cache.replace(cache_path)
    print(('complete: ' if complete else 'partial (run again to resume): ')+f'{len(out)}/{len(study["wallets"])} wallets ->',out_path)
if __name__=='__main__':main()

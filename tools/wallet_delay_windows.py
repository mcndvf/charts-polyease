#!/usr/bin/env python3
"""UTC daily independent $1000 experiments, rolling sums, never fabricated backfills."""
import argparse, pathlib,json,time,collections,re
from wallet_delay_replay import collect,DAY
def aggregate(days,end,wallets):
    out={}
    for a in wallets:
        out[a]={}
        for n in (1,7,30):
            rows=[days.get(str(end-i*DAY),{}).get('results',{}).get(a,{}) for i in range(n)]
            valid=[r for r in rows if r.get('status') in ('available','no_new_positions')]
            active=[r for r in valid if r['status']=='available']
            exact=[r for r in valid if r.get('wallet_return_pct') is not None]
            continuous=len(valid)==n and all(rows[i].get('start_ms')==rows[i+1].get('end_ms') for i in range(n-1))
            ready=continuous and bool(active)
            out[a][str(n)]={'start_ms':end-n*DAY,'end_ms':end,'valid_days':len(valid),'active_days':len(active),'required_days':n,'status':'available' if ready else 'no_new_positions' if continuous and not active else 'insufficient',
              '30s':sum(r['30s']['return_pct'] for r in active) if ready else None,'5m':sum(r['5m']['return_pct'] for r in active) if ready else None,
              'wallet_return_pct':sum(r['wallet_return_pct'] for r in exact) if continuous and len(exact)==n else None,'wallet_days':len(exact),'actual_start_ms':rows[-1].get('start_ms') if continuous else None,'actual_end_ms':rows[0].get('end_ms') if continuous else None}
    return out
def write(path,data):
    tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,allow_nan=False,separators=(',',':'))+'\n');tmp.replace(path)
def main():
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--out',type=pathlib.Path,required=True);p.add_argument('--history',type=pathlib.Path,required=True);p.add_argument('--builder-bps',type=float,default=1);p.add_argument('--backfill-days',type=int,choices=range(3),default=2);a=p.parse_args()
    snapshot=json.loads(a.snapshot.read_text());end=int(time.time()*1000)//DAY*DAY;days={}
    if a.history.exists():days=json.loads(a.history.read_text()).get('days',{})
    # Preserve only the same model; missing days remain missing.
    days={k:v for k,v in days.items() if int(k)>end-31*DAY and v.get('builder_bps')==a.builder_bps and v.get('aligned') is True}
    if str(end) not in days:
        # A deployment may already carry a real experiment for this UTC day.
        # Reuse only the exact same model and boundary; never backfill invented days.
        try:
            seed=json.loads(a.snapshot.with_name('delay.json').read_text())
            if seed.get('schema')=='charts.wallet-delay.v1' and seed.get('end_ms')==end and seed.get('builder_bps')==a.builder_bps and seed.get('aligned') is True:
                days[str(end)]=seed
        except (OSError,ValueError):pass
    if str(end) not in days:
        today=collect(snapshot,end,a.builder_bps,aligned=True)
        if all(r['status']=='unavailable' for r in today['results'].values()):raise SystemExit('no available daily research')
        days[str(end)]=today
    # Recover at most two recent UTC days using the same price and cost model.
    # Keep verified data; unavailable historical minute bars never become estimates.
    for offset in range(1,a.backfill_days+1):
        boundary=end-offset*DAY
        key=str(boundary)
        existing=days.get(key)
        old=existing.get('results',{}) if existing else {}
        missing=[w for w in snapshot['wallets'] if old.get(w['address'],{}).get('status') not in ('available','no_new_positions')]
        if not missing:continue
        recovered=collect({**snapshot,'wallets':missing},boundary,a.builder_bps,aligned=True,coverage_end=int(time.time()*1000))
        valid={k:v for k,v in recovered['results'].items() if v['status'] in ('available','no_new_positions')}
        if valid:days[key]={**(existing or recovered),'results':{**old,**valid}}
    a.out.parent.mkdir(parents=True,exist_ok=True);a.history.parent.mkdir(parents=True,exist_ok=True)
    write(a.history,{'days':days})
    write(a.out,{'schema':'charts.wallet-delay-windows.v1','source':'https://api.hyperliquid.xyz/info','builder_bps':a.builder_bps,'end_ms':end,'wallets':aggregate(days,end,[w['address'] for w in snapshot['wallets']])})
    # Existing 24h display reads the latest same-model daily experiment.
    write(a.out.parent/'delay.json',days[str(end)])
if __name__=='__main__':main()

#!/usr/bin/env python3
"""UTC daily independent $1000 experiments, rolling sums, never fabricated backfills."""
import argparse, pathlib,json,time,os
from wallet_delay_replay import collect,DAY
import wallet_research_cache as cache_store

VALID=('available','no_new_positions')
def aggregate(days,end,wallets):
    out={}
    for a in wallets:
        out[a]={}
        for n in (1,7,30):
            rows=[days.get(str(end-i*DAY),{}).get('results',{}).get(a,{}) for i in range(n)]
            valid=[r for r in rows if r.get('status') in VALID]
            active=[r for r in valid if r['status']=='available']
            exact=[r for r in valid if r.get('wallet_return_pct') is not None]
            continuous=len(valid)==n and all(rows[i].get('start_ms')==rows[i+1].get('end_ms') for i in range(n-1))
            ready=continuous and bool(active)
            pending=sum(not r or r.get('status')=='pending' for r in rows)
            failed=sum(r.get('status')=='unavailable' for r in rows)
            out[a][str(n)]={'start_ms':end-n*DAY,'end_ms':end,'valid_days':len(valid),'active_days':len(active),'required_days':n,'status':'available' if ready else 'no_new_positions' if continuous and not active else 'insufficient',
              'pending_days':pending,'failed_days':failed,'latest_status':rows[0].get('status','pending'),'latest_reason':rows[0].get('reason'),'continuity_gap':len(valid)==n and not continuous,
              '30s':sum(r['30s']['return_pct'] for r in active) if ready else None,'5m':sum(r['5m']['return_pct'] for r in active) if ready else None,
              'wallet_return_pct':sum(r['wallet_return_pct'] for r in exact) if continuous and len(exact)==n else None,'wallet_days':len(exact),'actual_start_ms':rows[-1].get('start_ms') if continuous else None,'actual_end_ms':rows[0].get('end_ms') if continuous else None}
    return out
def write(path,data):
    tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,allow_nan=False,separators=(',',':'))+'\n');tmp.replace(path)

def main():
    p=argparse.ArgumentParser();p.add_argument('--snapshot',type=pathlib.Path,required=True);p.add_argument('--out',type=pathlib.Path,required=True);p.add_argument('--history',type=pathlib.Path,required=True);p.add_argument('--builder-bps',type=float,default=1);p.add_argument('--backfill-days',type=int,choices=range(31),default=2);p.add_argument('--budget-seconds',type=int,default=4800);a=p.parse_args()
    snapshot=json.loads(a.snapshot.read_text());wallets=[w['address'] for w in snapshot['wallets']]
    end=int(time.time()*1000)//DAY*DAY;days={};deadline=time.monotonic()+a.budget_seconds
    if a.history.exists():days=json.loads(a.history.read_text()).get('days',{})
    days={k:v for k,v in days.items() if int(k)>end-31*DAY and v.get('builder_bps')==a.builder_bps and v.get('aligned') is True}
    try:
        seed=json.loads(a.snapshot.with_name('delay.json').read_text())
        if seed.get('schema')=='charts.wallet-delay.v1' and seed.get('builder_bps')==a.builder_bps and seed.get('aligned') is True and end-30*DAY<seed['end_ms']<=end:
            days.setdefault(str(seed['end_ms']),seed)
    except (OSError,ValueError,KeyError):pass
    a.out.parent.mkdir(parents=True,exist_ok=True);a.history.parent.mkdir(parents=True,exist_ok=True)
    def envelope(boundary):
        return days.setdefault(str(boundary),{'schema':'charts.wallet-delay.v1','source':'https://api.hyperliquid.xyz/info','builder_bps':a.builder_bps,'aligned':True,'capital_usd':1000,'start_ms':boundary-DAY,'end_ms':boundary,'results':{}})
    def publish():
        write(a.history,{'days':days})
        write(a.out,{'schema':'charts.wallet-delay-windows.v1','source':'https://api.hyperliquid.xyz/info','builder_bps':a.builder_bps,'end_ms':end,'wallets':aggregate(days,end,wallets)})
        today=envelope(end)
        write(a.out.parent/'delay.json',{**today,'results':{w:today['results'].get(w,{'status':'pending'}) for w in wallets}})
    publish()
    # Today's experiment first; then recent recoverable gaps. Never overwrite success.
    for offset in range(30 if cache_store.enabled() else a.backfill_days+1):
        boundary=end-offset*DAY
        os.environ['CHARTS_HL_PRIORITY']='low' if offset else 'normal'
        local_only=offset>a.backfill_days
        if local_only:
            store=cache_store.shared()
            eligible=set()
            for addr in wallets:
                left=store.boundary(addr,boundary-DAY);right=store.boundary(addr,boundary)
                if left and right and not store.gaps('fills',addr,left[0]//60000*60000,right[0]//60000*60000):eligible.add(addr)
            if not eligible:continue
        else:eligible=set(wallets)
        os.environ['CHARTS_RESEARCH_LOCAL_ONLY']='1' if local_only else '0'
        day=envelope(boundary);results=day['results']
        def checkpoint(addr,result):
            if results.get(addr,{}).get('status') not in VALID:
                results[addr]={**result,'attempted_ms':int(time.time()*1000)}
                write(a.history,{'days':days})
            if time.monotonic()>=deadline:raise StopIteration
        pending=[w for w in snapshot['wallets'] if w['address'] in eligible and results.get(w['address'],{}).get('status') not in VALID and int(time.time()*1000)-results.get(w['address'],{}).get('attempted_ms',0)>=(21600000 if local_only else 3600000)]
        for i in range(0,len(pending),8):
            if time.monotonic()>=deadline:publish();return
            try:
                chunk=collect({**snapshot,'wallets':pending[i:i+8]},boundary,a.builder_bps,aligned=True,coverage_end=int(time.time()*1000),on_result=checkpoint)
                for k,v in chunk.items():
                    if k!='results':day[k]=v
            except StopIteration:publish();return
            publish()
    if cache_store.enabled():cache_store.shared().prune()
if __name__=='__main__':main()

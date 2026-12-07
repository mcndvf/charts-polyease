#!/usr/bin/env python3
"""Protect active research wallets from the rolling 10k fill retention limit."""
import argparse,json,pathlib,time
from wallet_delay_replay import raw_request
from wallet_research_cache import shared,DAY

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--snapshot',type=pathlib.Path,required=True)
    p.add_argument('--profiles',type=pathlib.Path,required=True)
    a=p.parse_args()
    store=shared()
    try:profiles=json.loads(a.profiles.read_text()).get('wallets',{})
    except (OSError,ValueError):profiles={}
    for w in json.loads(a.snapshot.read_text())['wallets']:
        addr=w['address'];now=store.now()
        section=profiles.get(addr,{}).get('fills',{}).get('data',{})
        # A capped sample or over 1k fills in the last hour deserves a shorter
        # poll interval. Low-activity wallets keep the existing hourly poll.
        active=store.db.execute("SELECT COUNT(*) FROM records WHERE kind='fills' AND k=? AND t>=?",(addr,now-3600000)).fetchone()[0]
        if not(section.get('possibly_capped') or active>=1000):continue
        if not store.gaps('fills',addr,now-600000,now-60000):continue
        try:
            last=store.db.execute("SELECT MAX(hi) FROM coverage WHERE kind='fills' AND k=?",(addr,)).fetchone()[0]
            start=min(now-600000,max(now-3600000,last or now-600000))
            _,covered=store.fills(addr,start,now,raw_request,partial=True)
            print(addr[:10],'covered' if covered else 'partial',flush=True)
        except Exception as e:print(addr[:10],'unavailable',str(e)[:120],flush=True)
    try:
        from wallet_opportunities import collect_opportunity_inputs
        n=collect_opportunity_inputs(a.profiles.parent)
        if n:print('opportunity input gap requests:',n,flush=True)
    except Exception as e:print('opportunity input pending',type(e).__name__,flush=True)
if __name__=='__main__':main()

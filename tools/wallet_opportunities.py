"""Point-in-time public market research. Reads existing snapshots/cache only."""
import datetime, json, math, statistics, sqlite3, time
from collections import defaultdict, Counter

HOUR=3600000
DAY=24*HOUR
WINDOWS=(15*60000,HOUR,4*HOUR,DAY)
MIN_CYCLES=10
MIN_VALIDATION=20
def finite(v):return isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)
def stamp(v):
    try:return int(datetime.datetime.fromisoformat(v.replace('Z','+00:00')).timestamp()*1000)
    except (TypeError,ValueError,AttributeError):return 0
def stats(values):
    n=len(values); wins=[v for v in values if v>0]; losses=[v for v in values if v<0]
    p=len(wins)/n if n else None
    interval=None
    if n:
        z=1.96;d=1+z*z/n;c=(p+z*z/(2*n))/d;h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
        interval=[max(0,c-h),min(1,c+h)]
    return dict(n=n,win=p,mean=statistics.mean(values) if n else None,avg_win=statistics.mean(wins) if wins else None,avg_loss=statistics.mean(losses) if losses else None,interval=interval)
def cache_open(path):
    try:return sqlite3.connect(path.resolve().as_uri()+'?mode=ro',uri=True,timeout=2)
    except sqlite3.Error:return None
def covered(db,kind,key,lo,hi):
    if db is None:return False
    cursor=lo
    for a,b in db.execute('SELECT lo,hi FROM coverage WHERE kind=? AND k=? AND hi>? AND lo<? ORDER BY lo',(kind,key,lo,hi)):
        if a>cursor:return False
        cursor=max(cursor,b)
    return cursor>=hi
def records(db,kind,key,lo,hi):
    return [json.loads(x[0]) for x in db.execute('SELECT body FROM records WHERE kind=? AND k=? AND t>=? AND t<? ORDER BY t,id',(kind,key,lo,hi))]
def num(v):
    try:v=float(v);return v if math.isfinite(v) else None
    except (ValueError,TypeError):return None
def perp(coin):return isinstance(coin,str) and not coin.startswith('@') and '/' not in coin and coin!='PURR'
def event(r):
    coin=r.get('coin');t=r.get('time');px=num(r.get('px'));sz=num(r.get('sz'));start=num(r.get('startPosition'))
    if not perp(coin) or not finite(t) or not px or not sz or start is None or r.get('side') not in ('B','A'):return []
    if px<=0 or sz<=0:return []
    delta=sz if r['side']=='B' else -sz;end=start+delta
    if abs(end)<max(1e-10,sz*1e-9):end=0
    if abs(start)<1e-10:start=0
    def row(side,action,amount):return dict(coin=coin,time=t,side=side,action=action,notional=amount*px)
    side=lambda q:'long' if q>0 else 'short'
    if start==0:return [row(side(end),'open',abs(end))] if end else []
    if end==0:return [row(side(start),'close',abs(start))]
    if start*end<0:return [row(side(start),'close',abs(start)),row(side(end),'open',abs(end))]
    return [row(side(start),'add' if abs(end)>abs(start) else 'reduce',abs(delta))]
def specialty(study,replay,coin,side,now,obs):
    trades=[r for r in study.get('trades',[]) if r.get('coin')==coin and r.get('side')==side and finite(r.get('closed_at')) and now-30*DAY<=r['closed_at']<=now and finite(r.get('entry_value')) and r['entry_value']>0 and finite(r.get('net_before_funding'))]
    vals=[100*r['net_before_funding']/r['entry_value'] for r in trades]
    s=stats(vals)
    ids={(r.get('opened_at'),r['closed_at']) for r in trades}
    rv=[r['30s'] for r in replay.get('cycles_detail',[]) if r.get('coin')==coin and r.get('side')==side and (r.get('opened_at'),r.get('closed_at')) in ids and finite(r.get('30s'))]
    rs=stats(rv)
    # Descriptive fixed evidence filter, never a calibrated probability or trading gate.
    quality=bool(study.get('complete') and finite(study.get('end_ms')) and now-2*DAY<=study['end_ms']<=now and len(vals)>=MIN_CYCLES and sum(vals)-max(vals)>0 and len(rv)>=5 and rs['mean']>0 and not replay.get('retry_needed'))
    holds=[r['hold_ms'] for r in trades if finite(r.get('hold_ms')) and r['hold_ms']>0]
    return dict(**s,replay=rs,qualified=quality,median_hold_ms=statistics.median(holds) if holds else None,complete=bool(study.get('complete')),observed_from_ms=obs)
def opportunities(documents,db=None,now=None):
    now=now or int(time.time()*1000)
    profiles=documents['profiles']['wallets']; studies=documents['study']['wallets']; replays=documents['replication']['wallets']; observations=documents['observation']['wallets']
    board={r['address']:r for r in documents['snapshot']['wallets']}
    markets=defaultdict(lambda:dict(wallets=[],events=[],flow_coverage=[0]*4))
    fresh=partial=0
    # Use a common as-of cut, and count coverage independently for each wallet.
    flow_coverage=[0]*4;flow_ends=[[] for _ in WINDOWS]
    for a in sorted(board):
        p=profiles.get(a,{});sec=p.get('positions',{});at=stamp(sec.get('captured_at'));data=sec.get('data',{})
        if 0<=now-at<=2*HOUR and isinstance(data.get('positions'),list):
            fresh+=1;complete=data.get('coverage_complete') is True and 'main' in data.get('checked',[]) and data.get('failed')==[]
            if not complete:partial+=1
            seen=set()
            for r in data['positions']:
                coin=r.get('coin');size=r.get('size');notional=r.get('notional');entry=r.get('entry')
                if not perp(coin) or coin in seen or not finite(size) or size==0:continue
                seen.add(coin);side='long' if size>0 else 'short'
                mark=notional/abs(size) if finite(notional) and notional>0 else None
                gap=(mark/entry-1)*(1 if size>0 else -1)*100 if mark and finite(entry) and entry>0 else None
                s=specialty(studies.get(a,{}),replays.get(a,{}),coin,side,now,observations.get(a,{}).get('observed_from_ms'))
                markets[coin]['wallets'].append(dict(address=a,side=side,at=at,partial=not complete,notional=notional,entry=entry,mark=mark,price_gap_pct=gap,leverage=r.get('leverage'),history=s,roi=board[a].get('periods',{}).get('month',{}).get('roi'),dd=studies.get(a,{}).get('equity_drawdown')))
        # Raw cached fills: only verified intervals count; no API request.
        if db is not None:
            # The incremental collector may trail now. Use its last verified
            # endpoint, explicitly labeled and excluded if more than 2h old.
            end=db.execute("SELECT max(hi) FROM coverage WHERE kind='fills' AND k=? AND hi<=?",(a,now)).fetchone()[0]
            if end is not None and now-end<=2*HOUR:
                valid=[covered(db,'fills',a,end-w,end) for w in WINDOWS]
                for i,v in enumerate(valid):
                    if v:flow_coverage[i]+=1;flow_ends[i].append(end)
                for r in records(db,'fills',a,end-DAY,end):
                    for e in event(r):
                        e.update(address=a,as_of=end,windows=[i for i,w in enumerate(WINDOWS) if valid[i] and e['time']>=end-w])
                        if e['windows']:markets[e['coin']]['events'].append(e)
    rows=[]
    for coin,m in markets.items():
        wallets=m['wallets'];events=m['events'];counts=Counter(x['side'] for x in wallets)
        qualified=Counter(x['side'] for x in wallets if x['history']['qualified'] and not x['partial'])
        notionals={s:sum(x['notional'] for x in wallets if x['side']==s and finite(x['notional'])) for s in ('long','short')}
        flow=[]
        for i in range(4):
            ev=[x for x in events if i in x['windows']]
            totals={s:{act:sum(x['notional'] for x in ev if x['side']==s and x['action']==act) for act in ('open','add','reduce','close')} for s in ('long','short')}
            flow.append(dict(coverage=flow_coverage[i],totals=totals,open_wallets={s:len({x['address'] for x in ev if x['side']==s and x['action']=='open'}) for s in ('long','short')},as_of_min=min(flow_ends[i],default=None),as_of_max=max(flow_ends[i],default=None)))
        # Equal address votes are capped at one each. Beneficial ownership and external hedges unknown.
        qlong,qshort=qualified['long'],qualified['short'];qtotal=qlong+qshort
        direction='long' if qlong>qshort else 'short' if qshort>qlong else None
        support=[x for x in wallets if direction and x['side']==direction and x['history']['qualified'] and not x['partial']]
        # Fixed forward-study condition: >=2 qualified addresses, >=2/3 directional agreement,
        # new/add fill from a supporting address in its verified 4h window.
        # No arbitrary probability; price gaps are displayed separately, not trading gates.
        latest_events={}
        for e in events:
            if 2 in e['windows']:
                previous=latest_events.get(e['address'])
                if previous is None or (e['time'],e['action'] in ('close','reduce'))>(previous['time'],previous['action'] in ('close','reduce')):
                    latest_events[e['address']]=e
        latest=max((e['time'] for x in support for e in [latest_events.get(x['address'])] if e and e['side']==direction and e['action'] in ('open','add') and e['time']<=x['at']),default=None)
        active=latest is not None
        candidate=bool(qtotal>=2 and len(support)>=2 and len(support)/qtotal>=2/3 and active)
        rows.append(dict(coin=coin,counts=dict(counts),qualified=dict(qualified),notionals=notionals,direction=direction,candidate=candidate,latest_support_ms=latest,wallets=sorted(wallets,key=lambda x:(not x['history']['qualified'],x['side'],x['address'])),flow=flow,events=sorted(events,key=lambda x:x['time'],reverse=True)[:12]))
    return dict(schema='charts.wallet-opportunities.v1',generated_ms=now,universe=len(board),fresh=fresh,partial=partial,flow_coverage=flow_coverage,markets=sorted(rows,key=lambda x:(-int(x['candidate']),-sum(x['qualified'].values()),-sum(x['counts'].values()),x['coin'])))
def evaluate(db,signal,now):
    # Actual publication timestamp, next 1m open >=5m later, fixed 4h exit.
    start=((signal['at']+5*60000+59999)//60000)*60000;end=start+4*HOUR
    if now<end+60000:return None
    coin=signal['coin'];key=coin+'|1m'
    if not all(covered(db,'candle',key,t,t+60000) for t in (start,end)) or not covered(db,'funding',coin,start+1,end+1):return None
    bars=[records(db,'candle',key,t,t+60000) for t in (start,end)]
    if any(len(b)!=1 for b in bars):return None
    a,b=[num(v[0].get('o')) for v in bars]
    if not a or not b or a<=0 or b<=0:return None
    sign=1 if signal['side']=='long' else -1
    funding=0
    for r in records(db,'funding',coin,start+1,end+1):
        rate=num(r.get('fundingRate'));t=int(r['time']);bar_t=t-t%60000
        if rate is None or not covered(db,'candle',key,bar_t,bar_t+60000):return None
        bar=records(db,'candle',key,bar_t,bar_t+60000)
        mark=num(bar[0].get('o')) if len(bar)==1 else None
        if not mark or mark<=0:return None
        funding+=sign*rate*mark/a
    cost=(20 if ':' in coin else 10.5)/10000*(1+b/a)
    return 100*(sign*(b/a-1)-cost-funding)
def forward(doc,db,state):
    now=doc['generated_ms'];signals=state.get('signals',[])
    signals=[s for s in signals if now-s['at']<=90*DAY]
    last={};last_event={}
    for s in signals:
        last[s['coin']]=max(last.get(s['coin'],0),s['at']);last_event[s['coin']]=max(last_event.get(s['coin'],0),s.get('event_ms',0))
    for m in doc['markets']:
        if m['candidate'] and now-last.get(m['coin'],0)>=5*HOUR and m['latest_support_ms']>last_event.get(m['coin'],0):
            signals.append(dict(coin=m['coin'],side=m['direction'],at=now,event_ms=m['latest_support_ms']))
    for s in signals:
        if 'result' not in s and now-s['at']<=34*DAY:
            v=evaluate(db,s,now)
            if v is not None:s['result']=v
    for m in doc['markets']:
        for side in ('long','short'):
            ss=[s for s in signals if s['coin']==m['coin'] and s['side']==side]
            # Chronological fixed split, established before outcomes. Incomplete
            # outcomes never silently disappear from validation.
            train=ss[:MIN_VALIDATION];test=ss[MIN_VALIDATION:]
            v=[s['result'] for s in test if 'result' in s]
            train_ok=len(train)==MIN_VALIDATION and all('result' in s for s in train) and statistics.mean(s['result'] for s in train)>0
            # Only show a validated result when every matured test outcome is present.
            mature=[s for s in test if now-s['at']>=5*HOUR]
            valid=train_ok and len(v)>=MIN_VALIDATION and all('result' in s for s in mature) and statistics.mean(v)>0
            m.setdefault('validation',{})[side]=dict(observed=len(ss),evaluated=sum('result'in s for s in ss),test_n=len(v),mature_missing=sum('result' not in s for s in mature),validated=valid,stats=stats(v) if valid else None)
    doc['markets'].sort(key=lambda m:(-int(bool(m['direction'] and m['validation'][m['direction']]['validated'])),-int(m['candidate']),-sum(m['qualified'].values()),-sum(m['counts'].values()),m['coin']))
    return dict(schema='charts.wallet-opportunity-observations.v1',signals=signals)

def warm_forward_cache(state_path,now=None):
    """Bounded acquisition of missing mature signal bars/funding through shared cache."""
    if not state_path.exists():return 0
    import wallet_research_cache as cache_store
    from wallet_delay_replay import raw_request
    now=now or int(time.time()*1000)
    doc=json.loads(state_path.read_text())
    if doc.get('schema')!='charts.wallet-opportunity-observations.v1':return 0
    store=cache_store.shared();calls=0;deadline=time.monotonic()+120
    def bounded(payload):
        nonlocal calls
        if calls>=4 or time.monotonic()>=deadline:raise ValueError('opportunity cache budget reached')
        calls+=1;return raw_request(payload)
    pending=[]
    for s in doc.get('signals',[]):
        if 'result' in s or not perp(s.get('coin')) or not finite(s.get('at')):continue
        a=((s['at']+300000+59999)//60000)*60000;b=a+4*HOUR
        if b+60000<=now and now-a<4900*60000 and evaluate(store.db,s,now) is None:
            pending.append((a,b,s['coin']))
    for a,b,coin in sorted(pending)[:2]:
        try:
            store.market('candle',coin+'|1m',a,b+60000,bounded,'1m')
            store.market('funding',coin,a+1,b+1,bounded)
        except Exception as e:
            print('opportunity evaluation cache pending',coin,type(e).__name__,flush=True)
        if calls>=4 or time.monotonic()>=deadline:break
    return calls

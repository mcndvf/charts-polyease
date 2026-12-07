"""Point-in-time public market research. Reads existing snapshots/cache only."""
import datetime, json, math, statistics, sqlite3, time
from collections import defaultdict, Counter

HOUR=3600000
DAY=24*HOUR
WINDOWS=(15*60000,HOUR,4*HOUR,DAY)
MIN_CYCLES=10
MIN_VALIDATION=20
POSITION_MAX_AGE=30*60000
FLOW_MAX_AGE=15*60000
RULE_VERSION="wallet-evidence-v2"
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
    def row(side,action,amount):return dict(coin=coin,time=t,side=side,action=action,notional=amount*px,order_id=str(r['oid']) if r.get('oid') is not None else None,fill_id=str(r['tid']) if r.get('tid') is not None else None)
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
def grouped_events(events):
    """Display only: group actual order IDs, never independent or unidentified orders.
    Preserve action splits for a reversal and do not change underlying flow totals."""
    groups={};ungrouped=[]
    for e in events:
        if e.get('order_id') is None:
            ungrouped.append({**e,'fills':1});continue
        increasing=e['action'] in ('open','add')
        key=(e['address'],e['coin'],e['order_id'],e['side'],increasing)
        if key not in groups:groups[key]={**e,'fills':0,'notional':0,'first_time':e['time'],'action_totals':{}}
        g=groups[key];g['fills']+=1;g['notional']+=e['notional'];g['time']=max(g['time'],e['time']);g['first_time']=min(g['first_time'],e['time'])
        g['action_totals'][e['action']]=g['action_totals'].get(e['action'],0)+e['notional']
        if e['action'] in ('open','close'):g['action']=e['action']
    return sorted([*groups.values(),*ungrouped],key=lambda x:(-x['time'],x['address'],x.get('order_id') or '',x['action']))
def consensus(counts):
    a,b=counts.get('long',0),counts.get('short',0);total=a+b
    return ('long' if a>b else 'short') if total>=2 and max(a,b)>=2 and max(a,b)*3>=total*2 else None
def cached_price(db,coin,now):
    """Only completed cached minute close; not executable bid/ask."""
    if db is None:return None
    end=now//60000*60000
    key=coin+'|1m'
    for t in range(end-60000,end-5*60000-1,-60000):
        if not covered(db,'candle',key,t,t+60000):continue
        r=records(db,'candle',key,t,t+60000)
        if len(r)!=1:continue
        close=num(r[0].get('c'))
        if close and close>0:return dict(price=close,at=t+60000,source='completed_1m_close')
    return None
def trend_at(db,coin,quote):
    if not quote:return None
    end=quote['at']-HOUR;key=coin+'|1m';t=end-60000
    if not covered(db,'candle',key,t,end):return None
    r=records(db,'candle',key,t,end)
    old=num(r[0].get('c')) if len(r)==1 else None
    if not old or old<=0 or old==quote['price']:return None
    return 'long' if quote['price']>old else 'short'
def opportunities(documents,db=None,now=None,books=None):
    now=now or int(time.time()*1000)
    profiles=documents['profiles']['wallets']; studies=documents['study']['wallets']; replays=documents['replication']['wallets']; observations=documents['observation']['wallets']
    board={r['address']:r for r in documents['snapshot']['wallets']}
    markets=defaultdict(lambda:dict(wallets=[],events=[]))
    fresh=partial=timely=0;position_times=[]
    flow_coverage=[0]*4;flow_valid=[set() for _ in WINDOWS]
    # Latest common cutoff across usable coverage endpoints. No moving per-address
    # windows. Old common windows remain descriptive, never short-cycle signals.
    ends={}
    if db is not None:
        for a in board:
            end=db.execute("SELECT max(hi) FROM coverage WHERE kind='fills' AND k=? AND hi<=?",(a,now)).fetchone()[0]
            if end is not None and 0<=now-end<=2*HOUR:ends[a]=end
    recent_ends=[end for end in ends.values() if now-end<=FLOW_MAX_AGE]
    cutoff=min(recent_ends or list(ends.values()),default=None)
    flow_timely=cutoff is not None and now-cutoff<=FLOW_MAX_AGE
    for a in sorted(board):
        p=profiles.get(a,{});sec=p.get('positions',{});at=stamp(sec.get('captured_at'));data=sec.get('data',{})
        if 0<=now-at<=2*HOUR and isinstance(data.get('positions'),list):
            fresh+=1;position_times.append(at);recent=now-at<=POSITION_MAX_AGE;timely+=int(recent)
            complete=data.get('coverage_complete') is True and 'main' in data.get('checked',[]) and data.get('failed')==[]
            if not complete:partial+=1
            seen=set()
            for r in data['positions']:
                coin=r.get('coin');size=r.get('size');notional=r.get('notional');entry=r.get('entry')
                if not perp(coin) or coin in seen or not finite(size) or size==0:continue
                seen.add(coin);side='long' if size>0 else 'short'
                mark=notional/abs(size) if finite(notional) and notional>0 else None
                gap=(mark/entry-1)*(1 if size>0 else -1)*100 if mark and finite(entry) and entry>0 else None
                h=specialty(studies.get(a,{}),replays.get(a,{}),coin,side,now,observations.get(a,{}).get('observed_from_ms'))
                markets[coin]['wallets'].append(dict(address=a,side=side,at=at,timely=recent,partial=not complete,notional=notional,entry=entry,mark=mark,price_gap_pct=gap,entry_advantage_pct=-gap if gap is not None else None,leverage=r.get('leverage'),history=h,roi=board[a].get('periods',{}).get('month',{}).get('roi'),dd=studies.get(a,{}).get('equity_drawdown')))
        if cutoff is not None and a in ends:
            valid=[covered(db,'fills',a,cutoff-w,cutoff) for w in WINDOWS]
            for i,v in enumerate(valid):
                if v:flow_coverage[i]+=1;flow_valid[i].add(a)
            if any(valid):
                for r in records(db,'fills',a,cutoff-DAY,cutoff):
                    for e in event(r):
                        e.update(address=a,as_of=cutoff,windows=[i for i,w in enumerate(WINDOWS) if valid[i] and e['time']>=cutoff-w])
                        if e['windows']:markets[e['coin']]['events'].append(e)
    rows=[]
    for coin,m in markets.items():
        wallets=m['wallets'];events=m['events'];counts=Counter(x['side'] for x in wallets)
        qualified=Counter(x['side'] for x in wallets if x['history']['qualified'] and not x['partial'])
        eligible=[x for x in wallets if x['timely'] and not x['partial']]
        live_counts=Counter(x['side'] for x in eligible)
        live_qualified=Counter(x['side'] for x in eligible if x['history']['qualified'])
        notionals={s:sum(x['notional'] for x in wallets if x['side']==s and finite(x['notional'])) for s in ('long','short')}
        qmap={(x['address'],x['side']):x for x in wallets if x['history']['qualified'] and not x['partial']}
        flow=[]
        for i,w in enumerate(WINDOWS):
            ev=[x for x in events if i in x['windows']]
            qe=[x for x in ev if (x['address'],x['side']) in qmap]
            def totals(items):return {s:{act:sum(x['notional'] for x in items if x['side']==s and x['action']==act) for act in ('open','add','reduce','close')} for s in ('long','short')}
            latest={}
            for e in ev:
                prev=latest.get(e['address'])
                if prev is None or (e['time'],e['action'] in ('close','reduce'))>(prev['time'],prev['action'] in ('close','reduce')):latest[e['address']]=e
            intersection={s:[] for s in ('long','short')}
            for (a,s),wallet in qmap.items():
                e=latest.get(a)
                if e and e['side']==s and e['action'] in ('open','add') and e['time']<=wallet['at']:
                    matched=[v for v in qe if v['address']==a and v['side']==s and v['action'] in ('open','add') and v['time']<=wallet['at']]
                    intersection[s].append(dict(address=a,at=e['time'],action=e['action'],notional=sum(v['notional'] for v in matched),timely=wallet['timely'],order_id=e.get('order_id')))
            flow.append(dict(coverage=flow_coverage[i],totals=totals(ev),qualified_totals=totals(qe),qualified_coverage={s:sum(a in flow_valid[i] for a,side in qmap if side==s) for s in ('long','short')},open_wallets={s:len({x['address'] for x in ev if x['side']==s and x['action']=='open'}) for s in ('long','short')},intersection=intersection,start=cutoff-w if cutoff is not None else None,end=cutoff,as_of_min=cutoff,as_of_max=cutoff))
        direction=consensus(qualified)
        live_direction=consensus(live_qualified)
        active=[x for x in flow[2]['intersection'].get(live_direction,[]) if x['timely']]
        latest=max((x['at'] for x in active),default=None)
        # The existing research candidate condition, with explicit source-age gates.
        candidate=bool(direction and live_direction==direction and active and flow_timely)
        quote=cached_price(db,coin,now) if eligible else None
        book=(books or {}).get(coin)
        if book and not (0<=now-book.get('at',0)<=5*60000):book=None
        # Price research condition: shared recent closed-bar proxy no worse than
        # supporting wallets' median entry. It is not an executable quote.
        price_ok=False
        if book and active:
            entries=[x['entry'] for x in eligible if x['address'] in {v['address'] for v in active} and x['side']==live_direction and finite(x['entry']) and x['entry']>0]
            if entries:
                reference=statistics.median(entries);px=book['ask'] if live_direction=='long' else book['bid'];book={**book,'reference_entry':reference,'entry_advantage_pct':(1-px/reference)*(1 if live_direction=='long' else -1)*100}
                price_ok=book['entry_advantage_pct']>=0
        rows.append(dict(coin=coin,counts=dict(counts),qualified=dict(qualified),live_counts=dict(live_counts),live_qualified=dict(live_qualified),notionals=notionals,direction=direction,live_direction=live_direction,candidate=candidate,price_condition=price_ok,quote=book,trend_reference=quote,trend=trend_at(db,coin,quote),latest_support_ms=latest,wallets=sorted(wallets,key=lambda x:(not x['history']['qualified'],x['side'],x['address'])),flow=flow,events=grouped_events(events)[:12]))
    return dict(schema='charts.wallet-opportunities.v1',rule_version=RULE_VERSION,generated_ms=now,universe=len(board),fresh=fresh,partial=partial,timely=timely,position_oldest_ms=min(position_times,default=None),position_newest_ms=max(position_times,default=None),position_median_ms=statistics.median(position_times) if position_times else None,flow_cutoff_ms=cutoff,flow_timely=flow_timely,flow_coverage=flow_coverage,markets=sorted(rows,key=lambda x:(-int(x['candidate']),-sum(x['qualified'].values()),-sum(x['counts'].values()),x['coin'])))
def evaluate_detail(db,signal,now):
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
    fee_bps,slip_bps=(9,10) if ':' in coin else (4.5,5)
    fee=(fee_bps+1)/10000*(1+b/a);slippage=slip_bps/10000*(1+b/a);cost=fee+slippage
    return dict(entry_ms=start,exit_ms=end,entry=a,exit=b,fee_pct=100*fee,slippage_pct=100*slippage,fee_slippage_pct=100*cost,funding_pct=100*funding,gross_pct=100*sign*(b/a-1),net_pct=100*(sign*(b/a-1)-cost-funding))
def evaluate(db,signal,now):
    result=evaluate_detail(db,signal,now)
    return result['net_pct'] if result is not None else None
GROUPS=('matched','trend','all_consensus','specialty','combined')
def sample_market(doc,slot):
    pool=sorted((m for m in doc['markets'] if m.get('live_counts') and (consensus(m['live_counts']) or m.get('live_direction')) and doc.get('flow_timely')),key=lambda x:x['coin'])
    preferred=[m for m in pool if m['coin'] in ('BTC','ETH','HYPE','SOL') or m.get('live_direction')]
    pool=preferred or pool
    return pool[slot%len(pool)] if pool else None
def evidence(m,doc):
    return dict(rule_version=RULE_VERSION,computed_ms=doc['generated_ms'],cutoff_ms=doc.get('flow_cutoff_ms'),flow_timely=doc.get('flow_timely'),counts=m.get('counts',{}),live_counts=m.get('live_counts',{}),qualified=m.get('qualified',{}),live_qualified=m.get('live_qualified',{}),notionals=m.get('notionals',{}),direction=m.get('direction'),live_direction=m.get('live_direction'),candidate=m.get('candidate'),latest_support_ms=m.get('latest_support_ms'),price_condition=m.get('price_condition'),quote=m.get('quote'),trend_reference=m.get('trend_reference'),trend=m.get('trend'),flow=m.get('flow',[]),wallets=m.get('wallets',[]),events=m.get('events',[]))
def add_trial(trials,coin,side,at,group,ev,matched_to=None):
    if side not in ('long','short'):return False
    if any(x['group']==group and x['coin']==coin and abs(x['at']-at)<5*HOUR for x in trials):return False
    trials.append(dict(coin=coin,side=side,at=at,group=group,evidence=ev,matched_to=matched_to))
    return True
def forward(doc,db,state):
    now=doc['generated_ms']
    # Keep previous observations intact and separate from changed rule version.
    signals=state.get('signals',[]);trials=state.get('trials',[]);controls=state.get('controls',[])
    last={};last_event={}
    for s in signals:
        if s.get('rule_version')!=RULE_VERSION:continue
        last[s['coin']]=max(last.get(s['coin'],0),s['at']);last_event[s['coin']]=max(last_event.get(s['coin'],0),s.get('event_ms',0))
    marketmap={m['coin']:m for m in doc['markets']}
    for m in doc['markets']:
        if m['candidate'] and now-last.get(m['coin'],0)>=5*HOUR and m['latest_support_ms']>last_event.get(m['coin'],0):
            ev=evidence(m,doc)
            signals.append(dict(coin=m['coin'],side=m['direction'],at=now,event_ms=m['latest_support_ms'],rule_version=RULE_VERSION,evidence=ev))
    # Fixed, bounded prospective cohort: one market per 5h clock slot,
    # deterministic rotation, selected before the result is known. Same market
    # and timestamp offered to all three directional baselines plus combined.
    # Matching control: same asset/side at next-day matched clock time, scheduled
    # in advance, not a duplicate of the treatment at the same instant.
    slot=now//(5*HOUR)
    sampled=state.get('last_sample_slot')
    if sampled!=slot:
        m=sample_market(doc,slot)
        if m and m.get('trend_reference'):
            ev=evidence(m,doc);coin=m['coin']
            a=consensus(m['live_counts']);q=m.get('live_direction')
            for group,side in [('trend',m.get('trend')),('all_consensus',a),('specialty',q)]:
                add_trial(trials,coin,side,now,group,ev)
            if m.get('candidate') and m.get('price_condition'):
                if add_trial(trials,coin,q,now,'combined',ev):
                    controls.append(dict(coin=coin,side=q,due=now+DAY,matched_to=now))
            sampled=slot
    # Record every combined candidate as well, not only the small baseline
    # cohort; mark cohort membership so unequal samples aren't ranked together.
    for m in doc['markets']:
        if not(m.get('candidate') and m.get('price_condition')):continue
        if any(x['group']=='combined' and x['coin']==m['coin'] and (x['at']>=now-5*HOUR or x['evidence'].get('latest_support_ms')==m['latest_support_ms']) for x in trials):continue
        ev=evidence(m,doc);ev['candidate_only']=True
        for group,side in [('trend',m.get('trend')),('all_consensus',consensus(m.get('live_counts',{}))),('specialty',m.get('live_direction'))]:
            add_trial(trials,m['coin'],side,now,group,ev)
        if add_trial(trials,m['coin'],m['direction'],now,'combined',ev):
            controls.append(dict(coin=m['coin'],side=m['direction'],due=now+DAY,matched_to=now))
    for c in controls:
        if c.get('status') or now<c['due']:continue
        if now>c['due']+15*60000:c['status']='missed';continue
        m=marketmap.get(c['coin'])
        if not m:continue
        c['status']='recorded' if add_trial(trials,c['coin'],c['side'],now,'matched',evidence(m,doc),c['matched_to']) else 'missed'
    # Evaluate identical coin/side/time only once and preserve full execution evidence.
    outcomes={}
    for s in [*signals,*trials]:
        if 'result' in s or now-s['at']>34*DAY:continue
        key=(s['coin'],s['side'],s['at'])
        if key not in outcomes:outcomes[key]=evaluate_detail(db,s,now)
        v=outcomes[key]
        if v is not None:s.update(result=v['net_pct'],execution=v)
    # Results are descriptive until a comparable independent cohort exists.
    # Do not infer incremental value from positive returns alone.
    for m in doc['markets']:
        for side in ('long','short'):
            ss=[s for s in signals if s['coin']==m['coin'] and s['side']==side and s.get('rule_version')==RULE_VERSION and now-s['at']<=90*DAY]
            test=ss[MIN_VALIDATION:];mature=[s for s in test if now-s['at']>=5*HOUR]
            v=[s['result'] for s in test if 'result' in s]
            m.setdefault('validation',{})[side]=dict(observed=len(ss),evaluated=sum('result'in s for s in ss),test_n=len(v),mature_missing=sum('result' not in s for s in mature),validated=False,stats=None)
    comparison={}
    for group in GROUPS:
        ss=[x for x in trials if x['group']==group and now-x['at']<=90*DAY]
        mature=[x for x in ss if now-x['at']>=5*HOUR]
        test=ss[MIN_VALIDATION:];test_mature=[x for x in test if now-x['at']>=5*HOUR]
        results=[x['result'] for x in test_mature if 'result' in x]
        comparison[group]=dict(observed=len(ss),evaluated=sum('result' in x for x in ss),mature_missing=sum('result' not in x for x in mature),holdout_n=len(results),holdout=stats(results) if len(results)>=MIN_VALIDATION and len(results)==len(test_mature) else None)
    comparison['matched']['missed_controls']=sum(c.get('status')=='missed' for c in controls)
    # Paired same-asset/side control differences, assigned before outcome.
    pair_map={(x['coin'],x['side'],x.get('matched_to')):x for x in trials if x['group']=='matched'}
    combined=[x for x in trials if x['group']=='combined' and now-x['at']<=90*DAY]
    pairs=[]
    for x in combined[MIN_VALIDATION:]:
        y=pair_map.get((x['coin'],x['side'],x['at']))
        if y and 'result' in x and 'result' in y:pairs.append(x['result']-y['result'])
    comparison['matched']['paired_holdout']=stats(pairs) if len(pairs)>=MIN_VALIDATION else None
    comparison['matched']['paired_n']=len(pairs)
    doc['comparison']=comparison
    doc['ranking_enabled']=False
    doc['markets'].sort(key=lambda m:(-int(m['candidate']),-sum(m['qualified'].values()),-sum(m['counts'].values()),m['coin']))
    return dict(schema='charts.wallet-opportunity-observations.v1',rule_version=RULE_VERSION,signals=signals,trials=trials,controls=controls,last_sample_slot=sampled)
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
    for s in [*doc.get('signals',[]),*doc.get('trials',[])]:
        if 'result' in s or not perp(s.get('coin')) or not finite(s.get('at')):continue
        a=((s['at']+300000+59999)//60000)*60000;b=a+4*HOUR
        if b+60000<=now and now-a<4900*60000 and evaluate(store.db,s,now) is None:
            pending.append((a,b,s['coin']))
    for a,b,coin in sorted(set(pending))[:2]:
        try:
            store.market('candle',coin+'|1m',a,b+60000,bounded,'1m')
            store.market('funding',coin,a+1,b+1,bounded)
        except Exception as e:
            print('opportunity evaluation cache pending',coin,type(e).__name__,flush=True)
        if calls>=4 or time.monotonic()>=deadline:break
    return calls


def collect_opportunity_inputs(live):
    """Acquire missing prospective inputs once in existing shared-budget worker.
    One candle gap request and one book request maximum per invocation; no
    request if no fresh usable market or same quote has just been captured."""
    import os,pathlib,tempfile
    import wallet_research_cache as cache_store
    from wallet_delay_replay import raw_request
    path=live/'compact'/'opportunities-current.json'
    if not path.exists():return 0
    doc=json.loads(path.read_text());now=int(time.time()*1000)
    if doc.get('rule_version')!=RULE_VERSION or now-doc['generated_ms']>10*60000 or not doc.get('flow_timely'):return 0
    state_path=live/'.raw'/'opportunity-observations.json'
    state=json.loads(state_path.read_text()) if state_path.exists() else {}
    slot=now//(5*HOUR);m=sample_market(doc,slot)
    candidates=sorted((x for x in doc['markets'] if x['candidate']),key=lambda x:x['coin'])
    target=candidates[slot%len(candidates)] if candidates else None
    book_path=live/'.raw'/'opportunity-books.json'
    books=json.loads(book_path.read_text()) if book_path.exists() else {}
    books={k:v for k,v in books.items() if 0<=now-v.get('at',0)<=10*60000}
    store=cache_store.shared();calls=0
    old_priority=os.environ.get('CHARTS_HL_PRIORITY')
    os.environ['CHARTS_HL_PRIORITY']='low'
    def bounded(payload):
        nonlocal calls
        if calls>=2:raise ValueError('opportunity input budget')
        calls+=1;return raw_request(payload)
    try:
        if m and state.get('last_sample_slot')!=slot:
            q=cached_price(store.db,m['coin'],now)
            if not q or trend_at(store.db,m['coin'],q) is None:
                end=now//60000*60000
                try:store.market('candle',m['coin']+'|1m',end-65*60000,end,bounded,'1m')
                except Exception as e:print('opportunity trend input pending',type(e).__name__,flush=True)
        if target and target['coin'] not in books:
            coin=target['coin']
            try:
                raw=bounded({'type':'l2Book','coin':coin})
                bid=num(raw['levels'][0][0]['px']);ask=num(raw['levels'][1][0]['px']);at=int(raw['time']);observed=int(time.time()*1000)
                if raw.get('coin')==coin and bid and ask and 0<bid<=ask and 0<=observed-at<=60000:
                    books[coin]=dict(bid=bid,ask=ask,at=at,observed_at=observed,source='l2Book_top')
            except Exception as e:print('opportunity book input pending',type(e).__name__,flush=True)
        if books:
            with tempfile.NamedTemporaryFile(dir=book_path.parent,delete=False,mode='w') as f:
                json.dump(books,f,separators=(',',':'));tmp=pathlib.Path(f.name)
            tmp.replace(book_path)
    finally:
        if old_priority is None:os.environ.pop('CHARTS_HL_PRIORITY',None)
        else:os.environ['CHARTS_HL_PRIORITY']=old_priority
    return calls

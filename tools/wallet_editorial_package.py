"""Offline editorial evidence and PNG rendering from the existing public research cache."""
import datetime as dt
import hashlib
import json
import math
import pathlib
import sqlite3
from wallet_weekly_report import finite, money, stamp

def open_cache(path):
    return sqlite3.connect(pathlib.Path(path).resolve().as_uri()+'?mode=ro',uri=True)

def cached_chart(db, trade):
    t, coin, price=trade['time'],trade['coin'],trade['price']
    for interval, step in [('1m',60000),('5m',300000),('15m',900000),('1h',3600000)]:
        center=t//step*step
        raw=db.execute("SELECT body FROM records WHERE kind='candle' AND k=? AND t>=? AND t<=? ORDER BY t",(coin+'|'+interval,center-36*step,center+12*step)).fetchall()
        bars={}
        for (body,) in raw:
            try:
                r=json.loads(body); x=int(r['t']); o,h,l,c=[float(r[k]) for k in ('o','h','l','c')]
                if r['s']==coin and r['i']==interval and x%step==0 and all(math.isfinite(v) and v>0 for v in (o,h,l,c)) and l<=min(o,c)<=max(o,c)<=h:
                    bars[x]=[x,o,h,l,c]
            except (ValueError,KeyError,TypeError): pass
        if center not in bars or not bars[center][3]<=price<=bars[center][2]:continue
        lo=hi=center
        while lo-step in bars:lo-=step
        while hi+step in bars:hi+=step
        if (hi-lo)//step<11:continue
        return dict(kind='candles',coin=coin,interval=interval,bars=[bars[x] for x in range(lo,hi+step,step)],marker=dict(time=t,price=price,direction=trade['direction']),source='Hyperliquid cached OHLC')
    return None

def cycle_position_path(db,address,cycle):
    # Reuse the study's same-timestamp ordering; reject discontinuities and any
    # sample that cannot be reconciled to the published closed-cycle totals.
    from wallet_trade_study import ordered
    rows=[]
    try:
        for (body,) in db.execute("SELECT body FROM records WHERE kind='fills' AND k=? AND t>=? AND t<=? ORDER BY t,id",(address,cycle['opened_at'],cycle['closed_at'])):
            r=json.loads(body)
            if r.get('coin')==cycle['coin']:rows.append(r)
        groups,bad=ordered(rows)
        if bad or cycle['coin'] not in groups:return None
        sign=1 if cycle['side']=='long' else -1
        points=[];entered=exited=0.;adds=reductions=0
        def close(a,b):return math.isclose(a,b,rel_tol=1e-8,abs_tol=1e-8)
        for f in groups[cycle['coin']]:
            before=float(f['startPosition']);size=float(f['sz'])
            after=before+(size if f['side']=='B' else -size)
            a,b=max(0.,sign*before),max(0.,sign*after)
            if close(a,b):continue
            if not points:
                if not close(a,0.):return None
                points.append([int(f['time']),a])
            elif not close(points[-1][1],a):return None
            delta=b-a
            if delta>0:entered+=delta;adds+=1
            else:exited-=delta;reductions+=1
            points.append([int(f['time']),b])
        if len(points)<2 or not close(points[-1][1],0.) or points[0][0]!=cycle['opened_at'] or points[-1][0]!=cycle['closed_at'] or not close(entered,cycle['entry_size']) or not close(exited,cycle['exit_size']) or adds+reductions!=cycle['legs']:return None
        return dict(peak_units=max(v for _,v in points),entry_legs=adds,exit_legs=reductions,points=points)
    except (ValueError,TypeError,KeyError):return None

def research_detail(address,study,replay,now,cache=None,loss=False):
    s=study.get('wallets',{}).get(address,{})
    r=replay.get('wallets',{}).get(address,{})
    m=s.get('metrics',{})
    if not s.get('complete') or not isinstance(s.get('end_ms'),int) or not isinstance(s.get('start_ms'),int) or not s['start_ms']<s['end_ms']<=now or now-s['end_ms']>3*86400000:return None
    if not isinstance(m.get('closed'),int) or m['closed']<1 or not all(finite(m.get(k)) for k in ('win_rate','net_before_funding','median_hold_ms')):return None
    trades=[x for x in s.get('trades',[]) if isinstance(x.get('coin'),str) and x.get('side') in ('long','short') and all(finite(x.get(k)) for k in ('opened_at','closed_at','avg_entry','avg_exit','entry_size','exit_size','net_before_funding','legs')) and s['start_ms']<=x['opened_at']<x['closed_at']<=s['end_ms'] and x['avg_entry']>0 and x['avg_exit']>0 and x['entry_size']>0 and x['exit_size']>0]
    if not trades:return None
    negative=[x for x in trades if x['net_before_funding']<0]
    example=min(negative,key=lambda x:x['net_before_funding']) if loss and negative else max(trades,key=lambda x:abs(x['net_before_funding']))
    matches=[x for x in r.get('cycles_detail',[]) if all(x.get(k)==example.get(k) for k in ('coin','side','opened_at','closed_at')) and x.get('resolution') in ('1m','5m','1h') and finite(x.get('30s')) and finite(x.get('5m'))]
    return dict(start_ms=s['start_ms'],end_ms=s['end_ms'],metrics=m,cycle=example,replay=matches[0] if len(matches)==1 else None,position_path=cycle_position_path(cache,address,example) if cache is not None else None)

def pnl_chart(row,profile):
    sample=row['week'];points=profile.get('portfolio',{}).get('data',{}).get(sample['series'],{}).get('pnl',[])
    values={int(t):v for t,v in points if finite(t) and finite(v) and sample['start_ms']<=t<=sample['end_ms']}
    if sample['start_ms'] not in values or sample['end_ms'] not in values:return None
    origin=values[sample['start_ms']]
    points=[[t,v-origin] for t,v in sorted(values.items())]
    if len(points)<2 or round(points[-1][1],2)!=sample['pnl_usd']:return None
    return dict(kind='pnl',points=points,source='Hyperliquid official PnL samples',sample=sample)

def strategy_copy(detail,sample,short):
    m,c,r=detail['metrics'],detail['cycle'],detail['replay']
    hours=m['median_hold_ms']/3600000
    desc=(f"How did {short} trade? Observed PnL change {money(sample['pnl_usd'])} ({stamp(sample['start_ms'])} to {stamp(sample['end_ms'])}). "
          f"Separate complete study window {stamp(detail['start_ms'])} to {stamp(detail['end_ms'])}: {m['closed']} closed cycles, {m['win_rate']:.0%} wins, median hold {hours:.1f}h. "
          f"Selected published cycle: {c['coin']} {c['side']}, average entry {c['avg_entry']:.6g}, exit {c['avg_exit']:.6g}; total entered/exited {c['entry_size']:.6g}/{c['exit_size']:.6g} units over {int(c['legs'])} legs; {money(c['net_before_funding'])} after trading fees, before funding.")
    path=detail.get('position_path')
    if path:desc+=f" Verified position path: flat → peak {path['peak_units']:.6g} units → flat; {path['entry_legs']} increasing and {path['exit_legs']} reducing fills."
    if r:desc+=f" Same cycle replay: 30s {r['30s']:+.2f}%, 5m {r['5m']:+.2f}% ({r['resolution']} candles; simulated, not follower returns)."
    else:desc+=" No matched verified delay replay for this cycle."
    desc+=" Historical observation, not a signal."
    short_copy=f"What did {short} actually trade? {m['closed']} closed cycles, {m['win_rate']:.0%} wins, median hold {hours:.1f}h. {c['coin']} {c['side']}: avg entry {c['avg_entry']:.5g} → exit {c['avg_exit']:.5g}. Study window in chart. Not a signal."
    return desc,short_copy

def render(item,out):
    from PIL import Image,ImageDraw,ImageFont
    chart=item['evidence'].get('chart')
    if not chart:return None
    out.mkdir(parents=True,exist_ok=True)
    dest=out/(item['content']+'.png')
    im=Image.new('RGB',(1200,630),'#111827');d=ImageDraw.Draw(im)
    def font(n,bold=False):
        try:return ImageFont.truetype('DejaVuSans'+('-Bold' if bold else '')+'.ttf',n)
        except OSError:return ImageFont.load_default(size=n)
    def text(x,y,s,n=22,col='#d1d5db',bold=False):d.text((x,y),str(s),font=font(n,bold),fill=col)
    def ell(s,n=100):return s if len(s)<=n else s[:n-1]+'…'
    text(36,20,'CHATS  /  Hyperliquid wallet research',26,'#f8fafc',True)
    text(36,58,item.get('address') or 'Public wallet universe',19)
    x0,x1,y0,y1=100,1150,160,465
    if chart['kind']=='candles':
        bars=chart['bars'];mark=chart['marker'];vs=[v for b in bars for v in b[1:]]+[mark['price']]
        lo,hi=min(vs),max(vs);pad=max((hi-lo)*.08,abs(hi)*.00005);lo-=pad;hi+=pad
        text(36,100,f"{chart['coin']} · {chart['interval']} OHLC · {mark['direction']} @ {mark['price']:.7g}",26,'#f8fafc',True)
        ys=lambda v:y1-(v-lo)/(hi-lo)*(y1-y0)
        xs=lambda i:x0+(i+.5)*(x1-x0)/len(bars)
        for i in range(5):
            y=y0+(y1-y0)*i/4;d.line((x0,y,x1,y),fill='#334155');text(8,int(y)-10,f'{hi-(hi-lo)*i/4:.6g}',13)
        for i,(t,o,h,l,c) in enumerate(bars):
            x=xs(i);color='#34d399' if c>=o else '#fb7185';w=max(2,(x1-x0)/len(bars)*.28)
            d.line((x,ys(h),x,ys(l)),fill=color,width=2);a,b=sorted([ys(o),ys(c)]);d.rectangle((x-w,a,x+w,max(a+2,b)),fill=color)
        step=bars[1][0]-bars[0][0];i=next(i for i,b in enumerate(bars) if b[0]<=mark['time']<b[0]+step);x,y=xs(i),ys(mark['price'])
        d.ellipse((x-10,y-10,x+10,y+10),fill='#facc15',outline='#fff',width=2)
        text(36,490,'Yellow dot = actual recorded fill · '+stamp(mark['time']),22,'#facc15')
        text(36,530,stamp(bars[0][0])+'  —  '+stamp(bars[-1][0]),18)
    elif chart['kind']=='pnl':
        pts=chart['points'];sample=chart['sample'];lo=min(p[1] for p in pts);hi=max(p[1] for p in pts);pad=max((hi-lo)*.08,1);lo-=pad;hi+=pad
        text(36,100,'Sampled PnL change  '+money(sample['pnl_usd']),28,'#34d399' if sample['pnl_usd']>=0 else '#fb7185',True)
        for i in range(5):
            y=y0+(y1-y0)*i/4;d.line((x0,y,x1,y),fill='#334155');text(8,int(y)-10,f'{(hi-(hi-lo)*i/4)/1000:.1f}k',13)
        coords=[(x0+(t-pts[0][0])/(pts[-1][0]-pts[0][0])*(x1-x0),y1-(v-lo)/(hi-lo)*(y1-y0)) for t,v in pts];d.line(coords,fill='#38bdf8',width=4)
        text(36,484,stamp(sample['start_ms'])+'  —  '+stamp(sample['end_ms']),18)
        detail=item['evidence'].get('strategy')
        if detail:
            c,m=detail['cycle'],detail['metrics']
            text(36,515,ell(f"Study: {m['closed']} cycles · {m['win_rate']:.0%} wins · {c['coin']} {c['side']} {c['avg_entry']:.6g} → {c['avg_exit']:.6g}",100),20)
            path=detail.get('position_path')
            text(36,544,stamp(detail['start_ms'])+'  —  '+stamp(detail['end_ms']),17)
            if path:text(36,566,f"Position: flat → peak {path['peak_units']:.6g} units → flat · {path['entry_legs']} increases / {path['exit_legs']} reductions",15)
    else: return None
    text(36,594,'Source: '+chart['source']+'   |   Historical data, not a signal',17)
    text(950,594,'chats.polyease.app',17,'#93c5fd',True)
    tmp=dest.with_suffix('.tmp');im.save(tmp,format='PNG');tmp.replace(dest)
    return dict(path=str(dest.relative_to(out.parent)),sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),width=1200,height=630,kind=chart['kind'])

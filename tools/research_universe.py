#!/usr/bin/env python3
"""Published research universe: the shadow wallets plus a research tier below the shadow bar.

The research tier keeps the checks that protect followers and relaxes only the
shadow-validation floors (leader score, replay return, 30-day realized, shadow
pass, 12-month history). Reads the local candidate pool read-only and publishes
addresses only: no internal scores, entity relationships or trading settings.

  python3 tools/research_universe.py --out tools/reference/research-universe.json
"""
import argparse, collections, datetime, json, pathlib, sqlite3
RULES={'version':'research-tier-v1','limit_entities':100,
 'keep':['official 30d realized and mark-to-market >= 10,000 USD','no hedging or non-copyable trades','entity 12-month PnL > 0','entity profitable excluding the last 3 months','best month <= 50% of 12-month profit','entity equity >= 20,000 USD'],
 'relaxed':['history >= 6 months (shadow: 12)','profitable months >= 7/12 (shadow: 8)','active months >= 9/12 (shadow: 10)','no leader-score, replay-return, 30d-realized or shadow-pass floor'],
 'selection':'one wallet per entity (highest 12-month wallet PnL), top entities by the pool screening score; shadow wallets always included'}
def eligible(d):
    e=d.get('entity') or {};rs=' '.join(d.get('reasons') or []);m=e.get('months') or []
    best=e.get('best_share')
    return (d.get('profit_gate')=='pass' and not any(k in rs for k in ('对冲','不可复制')) and (e.get('pnl_12m') or 0)>0
        and len(m)>=6 and sum(m[:-3])>0 and best is not None and best<=.5 and (e.get('equity') or 0)>=20000
        and (e.get('history_months') or 0)>=6 and (e.get('positive_months') or 0)>=7 and (e.get('active_months') or 0)>=9)
def select(rows,shadow,limit,board=None):
    ents=collections.defaultdict(list)
    for a,d in rows:
        # Only wallets present on the current official leaderboard can be published.
        if board is not None and a.lower() not in board:continue
        if eligible(d):e=d.get('entity') or {};ents[(e.get('entity') or a).lower()].append((a.lower(),d))
    picks=[]
    for ent,ws in ents.items():
        # Main wallet: the member with the highest 12-month wallet PnL among eligible members.
        pnl=lambda x:((x[1].get('entity') or {}).get('wallet_pnl_12m') or {}).get(x[0][:10],0) or 0
        a,d=max(ws,key=lambda x:(pnl(x),x[1].get('score') or 0))
        picks.append((d.get('score') or 0,(d.get('entity') or {}).get('pnl_12m') or 0,a,ent))
    picks.sort(reverse=True)
    chosen=[a for *_,a,ent in picks if not any(s in shadow for s in [a])][:limit]
    return sorted(set(shadow)|set(chosen)),len(ents)
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--db',type=pathlib.Path,default=pathlib.Path.home()/'hyperliquid_bot/runtime/hyperliquid/candidate_pool.sqlite');ap.add_argument('--out',type=pathlib.Path,required=True);ap.add_argument('--limit',type=int,default=RULES['limit_entities']);ap.add_argument('--board',type=pathlib.Path,help='official leaderboard JSON; research-tier wallets must appear on it')
    a=ap.parse_args()
    with sqlite3.connect(a.db.resolve().as_uri()+'?mode=ro',uri=True) as db:
        t=db.execute('SELECT MAX(t) FROM wallets').fetchone()[0]
        shadow={x.lower() for (x,) in db.execute('SELECT address FROM shadow')}
        rows=[(x,json.loads(r)) for x,r in db.execute('SELECT address,result FROM wallets WHERE t=?',(t,))]
    board=None
    if a.board:board={r['ethAddress'].lower() for r in json.loads(a.board.read_text())['leaderboardRows']}
    universe,entities=select(rows,shadow,a.limit,board)
    doc={'schema':'charts.research-universe.v1','generated_at':datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),'rules':RULES,'counts':{'shadow':len(shadow),'research_tier_entities':entities,'published':len(universe)},'wallets':[{'address':x} for x in universe]}
    a.out.write_text(json.dumps(doc,ensure_ascii=False,indent=1)+'\n')
    print('published',len(universe),'wallets (shadow',len(shadow),'+ research tier from',entities,'eligible entities)')
if __name__=='__main__':main()

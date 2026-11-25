#!/usr/bin/env python3
"""Export observed wallet pool state using a read-only SQLite transaction.
No historical availability claim: source rows can be repaired in place.
"""
import argparse,datetime,hashlib,json,math,pathlib,sqlite3,time
DEFAULT=pathlib.Path.home()/"hyperliquid_bot/runtime/hyperliquid/candidate_pool.sqlite"
ELIGIBLE=("待影子验证","正式候选")
def encode(x):return json.dumps(x,sort_keys=True,separators=(",",":"),ensure_ascii=False,allow_nan=False)
def snapshot(path):
    with sqlite3.connect(path.resolve().as_uri()+"?mode=ro",uri=True,timeout=5) as db:
        db.execute("PRAGMA query_only=ON");db.execute("BEGIN")
        t=db.execute("SELECT MAX(t) FROM runs").fetchone()[0]
        if not isinstance(t,int) or t<=0:raise ValueError("No candidate run")
        capture_ms=time.time_ns()//1000000
        rows=db.execute("SELECT address,result FROM wallets WHERE t=? ORDER BY address",(t,)).fetchall()
        if not rows:raise ValueError("Empty candidate run")
        count={};members=[]
        for address,raw in rows:
            r=json.loads(raw);state=r.get("state")
            if not isinstance(state,str):raise ValueError("Missing candidate state")
            count[state]=count.get(state,0)+1
            if state not in ELIGIBLE:continue
            # A stable pseudonym is not anonymization; keep export local.
            wallet=hashlib.sha256(("wallet-research-v1:"+address.lower()).encode()).hexdigest()
            score=r.get("score")
            if not isinstance(score,(int,float)) or isinstance(score,bool) or not math.isfinite(score):score=None
            members.append({"wallet_id":wallet,"state":state,"score":score})
        db.rollback()
    payload={"schema":"charts.wallet_pool.v1","source":"Hyperliquid candidate_pool SQLite read-only transaction","source_run_ms":t,"captured_at_ms":capture_ms,"available_from_ms":capture_ms,"historical_availability_verified":False,"source_rows_mutable":True,"eligible_states":list(ELIGIBLE),"counts":count,"total":len(rows),"members":members}
    raw=encode(payload)
    return {"payload_json":raw,"sha256":hashlib.sha256(raw.encode()).hexdigest()}
def main():
    p=argparse.ArgumentParser();p.add_argument("--db",type=pathlib.Path,default=DEFAULT);p.add_argument("--out",required=True,type=pathlib.Path);a=p.parse_args()
    with a.out.open("x",encoding="utf8") as f:json.dump(snapshot(a.db),f,ensure_ascii=False,indent=2)
    print(a.out)
if __name__=="__main__":main()


#!/usr/bin/env python3
"""Read-only observed positions for frozen eligible pool members, not historical reconstruction."""
import argparse,hashlib,json,math,pathlib,sqlite3,time
from wallet_snapshot import DEFAULT,ELIGIBLE,encode
def capture(path):
    with sqlite3.connect(path.resolve().as_uri()+"?mode=ro",uri=True,timeout=5) as db:
        db.execute("PRAGMA query_only=ON");db.execute("BEGIN")
        run=db.execute("SELECT MAX(t) FROM runs").fetchone()[0]
        if not isinstance(run,int):raise ValueError("No run")
        rows=db.execute("SELECT w.address,w.result,e.t,e.role,e.positions FROM wallets w LEFT JOIN entity_scan e ON w.address=e.address WHERE w.t=? ORDER BY w.address",(run,)).fetchall()
        now=time.time_ns()//1000000
        members=[]
        for address,result,scan,role,raw in rows:
            state=json.loads(result).get("state")
            if state not in ELIGIBLE:continue
            pos=[];status="unknown"
            if raw is not None and isinstance(scan,int) and scan<=now and role!="vault":
                d=json.loads(raw)
                if not isinstance(d,dict):raise ValueError("Invalid position shape")
                for coin,qty in sorted(d.items()):
                    if not isinstance(coin,str) or not coin or isinstance(qty,bool) or not isinstance(qty,(int,float)) or not math.isfinite(qty) or qty==0:raise ValueError("Invalid position")
                    pos.append({"coin":coin,"signed_size":qty})
                status="observed_nonempty" if pos else "empty_unverified"
            members.append({"wallet_id":hashlib.sha256(("wallet-research-v1:"+address.lower()).encode()).hexdigest(),"state":state,"scan_ms":scan if isinstance(scan,int) and scan<=now else None,"status":status,"positions":pos})
        db.rollback()
    p={"schema":"charts.wallet_positions.v1","source":"candidate_pool entity_scan; clearinghouseState main venue, own wallet only","source_run_ms":run,"captured_at_ms":now,"available_from_ms":now,"historical_availability_verified":False,"members":members}
    raw=encode(p);return {"payload_json":raw,"sha256":hashlib.sha256(raw.encode()).hexdigest()}
def main():
    p=argparse.ArgumentParser();p.add_argument("--db",type=pathlib.Path,default=DEFAULT);p.add_argument("--out",required=True,type=pathlib.Path);a=p.parse_args()
    b=capture(a.db)
    with a.out.open("x",encoding="utf8") as f:json.dump(b,f,ensure_ascii=False)
    m=json.loads(b["payload_json"])["members"]
    print("members",len(m),"nonempty",sum(x["status"]=="observed_nonempty" for x in m),"empty unverified",sum(x["status"]=="empty_unverified" for x in m),"unknown",sum(x["status"]=="unknown" for x in m))
if __name__=="__main__":main()


#!/usr/bin/env python3
"""Freeze explicitly recorded Alpha-only observations, never recalculate scores."""
import argparse,datetime as dt,hashlib,json,math,pathlib,os
MAX_BYTES=32*1024*1024
def snapshot(source):
    with source.open("rb") as f:
        size=os.fstat(f.fileno()).st_size
        if size>MAX_BYTES: raise ValueError("Source exceeds 32 MiB; provide a bounded observation file")
        raw=f.read(size)
        if len(raw)!=size: raise ValueError("Source changed during read")
    # A trailing incomplete record can occur while the logger appends.
    complete=raw[:raw.rfind(b"\n")+1] if raw and not raw.endswith(b"\n") else raw
    captured=dt.datetime.now(dt.timezone.utc)
    rows=[];invalid=0;missing=0;seen=set()
    for line in complete.splitlines():
        if not line.strip():continue
        try:
            r=json.loads(line);score=r.get("true_alpha_score");ts=dt.datetime.fromisoformat(r["ts"].replace("Z","+00:00"))
            if ts.tzinfo is None or ts>captured:raise ValueError("timestamp")
            if score is None:missing+=1;continue
            if isinstance(score,bool) or not isinstance(score,(int,float)) or not math.isfinite(score) or not 0<=score<=100:raise ValueError("score")
            chain=r["chain"]
            if not isinstance(chain,str) or not 1<=len(chain)<=32 or not all(c.isascii() and (c.isalnum() or c in "_-") for c in chain):raise ValueError("chain")
            flags={k:r.get(k) for k in ("trap_flag","exit_trap_flag")}
            if any(v is not None and not isinstance(v,bool) for v in flags.values()):raise ValueError("flag")
            rid=hashlib.sha256(line).hexdigest()
            if rid in seen:continue
            seen.add(rid)
            rows.append({"id":rid,"observed_at":ts.isoformat(),"chain":chain,"true_alpha_score":score,**flags})
        except (ValueError,KeyError,AttributeError,TypeError):invalid+=1
    rows.sort(key=lambda r:(r["observed_at"],r["id"]))
    if len(rows)>5000:raise ValueError("More than 5000 valid observations; provide bounded source")
    payload={"schema":"charts.alpha.observations.v1","source":"Onchain-Agent pipeline observations","captured_at":captured.isoformat(),"historical_availability_verified":False,"score_field":"true_alpha_score","model_version":None,"source_sha256":hashlib.sha256(complete).hexdigest(),"trailing_bytes_excluded":len(raw)-len(complete),"invalid_records":invalid,"missing_score_records":missing,"rows":rows}
    body=json.dumps(payload,sort_keys=True,separators=(",",":"),ensure_ascii=False,allow_nan=False)
    return {"payload_json":body,"sha256":hashlib.sha256(body.encode()).hexdigest()}
def main():
    p=argparse.ArgumentParser();p.add_argument("--source",type=pathlib.Path,required=True);p.add_argument("--out",type=pathlib.Path,required=True);a=p.parse_args()
    result=snapshot(a.source)
    with a.out.open("x",encoding="utf-8") as f:json.dump(result,f,ensure_ascii=False,allow_nan=False)
    os.chmod(a.out,0o600)
    print("Frozen Alpha observation file:",a.out)
if __name__=="__main__":main()

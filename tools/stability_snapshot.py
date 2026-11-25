#!/usr/bin/env python3
"""Read-only, local snapshot export and optional local Ollama query planning."""
import argparse, datetime as dt, hashlib, json, pathlib, urllib.request, math, os
ASSETS=("BTC","ETH","SOL")
SOURCE=os.environ.get("CHARTS_STABILITY_URL","http://127.0.0.1:8765").rstrip("/")
OLLAMA=os.environ.get("CHARTS_OLLAMA_URL","http://127.0.0.1:11434").rstrip("/")
FIELDS=("created_at","time_ms","bias","phase","regime_state","weighted_score","stability_confidence","data_quality","directional_edge_score","crowding_score","execution_suitability")
NUMERIC=("weighted_score","stability_confidence","directional_edge_score","crowding_score","execution_suitability")
def canonical(value):
    return json.dumps(value,sort_keys=True,separators=(",",":"),ensure_ascii=False,allow_nan=False).encode()
def fetch_json(url,body=None):
    request=urllib.request.Request(url,data=canonical(body) if body is not None else None,headers={"Content-Type":"application/json"} if body is not None else {})
    with urllib.request.urlopen(request,timeout=60 if body is not None else 10) as resp:
        return json.load(resp)
def sanitize(asset,rows):
    if asset not in ASSETS or not isinstance(rows,list): raise ValueError("Invalid asset or rows")
    out=[];seen=set()
    for r in rows:
        t=r.get("time_ms")
        if not isinstance(t,int) or isinstance(t,bool) or t<=0 or t in seen: raise ValueError("Invalid or duplicate time")
        created=r.get("created_at")
        if not isinstance(created,str): raise ValueError("Missing source creation time")
        parsed=dt.datetime.fromisoformat(created.replace("Z","+00:00"))
        if parsed.tzinfo is None or abs(parsed.timestamp()*1000-t)>1000: raise ValueError("Inconsistent source timestamps")
        item={"asset":asset}
        for k in FIELDS:
            v=r.get(k)
            if k in NUMERIC and v is not None and (isinstance(v,bool) or not isinstance(v,(float,int)) or not math.isfinite(v)): raise ValueError("Invalid numeric value")
            if k not in NUMERIC and k!="time_ms" and v is not None and not isinstance(v,str): raise ValueError("Invalid field")
            item[k]=v
        seen.add(t);out.append(item)
    return sorted(out,key=lambda r:r["time_ms"])
def snapshot(asset,hours,limit):
    rows=sanitize(asset,fetch_json(f"{SOURCE}/stability/history/{asset}?hours={hours}&limit={limit}"))
    payload={"schema":"charts.stability.v1","source":"Stability Engine history GET","retrieved_at":dt.datetime.now(dt.timezone.utc).isoformat(),"asset":asset,"hours":hours,"limit":limit,"model_version":None,"historical_availability_verified":False,"rows":rows}
    raw=canonical(payload)
    return {"payload_json":raw.decode(),"sha256":hashlib.sha256(raw).hexdigest()}
def validate_plan(plan):
    if not isinstance(plan,dict) or set(plan)!={"asset","field","operator","value"}: raise ValueError("Unsupported query shape")
    if plan["asset"] not in ASSETS or plan["field"] not in NUMERIC or plan["operator"] not in (">=",">","<=","<","=="): raise ValueError("Unsupported query")
    v=plan["value"]
    if not isinstance(v,(float,int)) or isinstance(v,bool) or not math.isfinite(v): raise ValueError("Invalid threshold")
    return plan
def plan_query(question,model):
    # Only query text and schema are sent to the local model. No trading or wallet data.
    if len(question)>1000: raise ValueError("Question too long")
    prompt="Translate the user question into exactly one JSON object with asset (BTC,ETH,SOL), field ("+",".join(NUMERIC)+"), operator (>=,>,<=,<,==), value (number). If unsupported, return {}. No advice, no code. Do not infer a threshold when missing."
    result=fetch_json(OLLAMA+"/api/chat",{"model":model,"stream":False,"think":False,"format":"json","messages":[{"role":"system","content":prompt},{"role":"user","content":question}],"options":{"temperature":0,"num_predict":300}})
    return validate_plan(json.loads(result["message"]["content"]))
def run():
    p=argparse.ArgumentParser();sub=p.add_subparsers(dest="cmd",required=True)
    s=sub.add_parser("snapshot");s.add_argument("--asset",choices=ASSETS,required=True);s.add_argument("--hours",type=int,default=48);s.add_argument("--limit",type=int,default=100);s.add_argument("--out",type=pathlib.Path,required=True)
    q=sub.add_parser("plan");q.add_argument("question");q.add_argument("--model",default="qwen3:1.7b");q.add_argument("--out",type=pathlib.Path,required=True)
    a=p.parse_args()
    if a.cmd=="snapshot":
        if not 1<=a.hours<=720 or not 1<=a.limit<=500: p.error("Invalid range")
        result=snapshot(a.asset,a.hours,a.limit)
    else: result=plan_query(a.question,a.model)
    # Never overwrite frozen snapshots or query plans.
    with a.out.open("x",encoding="utf-8") as f: json.dump(result,f,ensure_ascii=False,indent=2,allow_nan=False)
    print(a.out)
if __name__=="__main__":run()


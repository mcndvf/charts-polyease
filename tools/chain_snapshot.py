#!/usr/bin/env python3
"""Local read-only observed source snapshot. No trading, no public export."""
import argparse,datetime as dt,hashlib,json,math,os,pathlib,urllib.request
ASSETS=("BTC","ETH","SOL")
COMPONENTS={"btc_exchange_whale":("exchange_whale_ratio","whale_to_exchange_btc"),"stablecoin_liquidity":("cex_reserves_usd","dry_powder_zscore"),"hyperliquid_smart_money":("net_usd","long_usd","short_usd","net_position_change"),"smart_money_spot":("netflow_usd",)}
def ms(t):
    if not isinstance(t,str): return None
    d=dt.datetime.fromisoformat(t.replace("Z","+00:00"))
    if d.tzinfo is None: raise ValueError("Missing timezone")
    return int(d.timestamp()*1000)
def read_source(base,asset):
    with urllib.request.urlopen(base.rstrip("/")+"/stability/signals/"+asset,timeout=10) as f: d=json.load(f)
    return d,int(dt.datetime.now(dt.timezone.utc).timestamp()*1000)
def capture(base,asset):
    d,captured=read_source(base,asset)
    return chain_payload(d,asset,captured)
def chain_payload(d,asset,captured):
    if d.get("asset")!=asset:raise ValueError("Asset mismatch")
    generated=ms(d.get("created_at"))
    if generated is None or generated>captured:raise ValueError("Invalid source generation time")
    w=(d.get("whale_context_json") or {}).get("components") or {}
    rows=[]
    for name,fields in COMPONENTS.items():
        c=w.get(name) or {}
        source_time=ms(c.get("data_as_of"))
        valid=c.get("status")=="ok" and source_time is not None and source_time<=captured
        values=c.get("values") or {}
        for key in fields:
            v=values.get(key)
            numeric=isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)
            rows.append({"component":name,"field":key,"value":v if valid and numeric else None,"status":"observed" if valid and numeric else "unavailable","source_status":str(c.get("status","missing")),"provider":str(c.get("provider") or "unknown"),"window":c.get("window"),"source_as_of_ms":source_time})
    return {"schema":"charts.chain_observation.v1","asset":asset,"captured_at_ms":captured,"source_generated_ms":generated,"available_from_ms":captured,"historical_availability_verified":False,"rows":rows}
def write_bundle(path,data):
    raw=json.dumps(data,ensure_ascii=False,separators=(",",":"),sort_keys=True,allow_nan=False)
    with path.open("x",encoding="utf8") as f:json.dump({"payload_json":raw,"sha256":hashlib.sha256(raw.encode()).hexdigest()},f,ensure_ascii=False)
def main():
    p=argparse.ArgumentParser();p.add_argument("--asset",choices=ASSETS,required=True);p.add_argument("--out",type=pathlib.Path,required=True);p.add_argument("--stability-out",type=pathlib.Path);a=p.parse_args()
    d,captured=read_source(os.environ.get("CHARTS_STABILITY_URL","http://127.0.0.1:8765"),a.asset)
    data=chain_payload(d,a.asset,captured)
    write_bundle(a.out,data)
    if a.stability_out:
        try:
            from stability_v3_snapshot import snapshot
            write_bundle(a.stability_out,snapshot(d,a.asset,captured))
        except (ValueError, OSError) as exc:
            print("Optional Stability snapshot unavailable:",str(exc))
    print(a.asset,"observed",sum(r["status"]=="observed" for r in data["rows"]),"missing",sum(r["status"]!="observed" for r in data["rows"]))
if __name__=="__main__":main()


#!/usr/bin/env python3
"""Read existing Stability observations; local export, no upstream collection."""
import argparse, datetime as dt, hashlib, json, math, os, pathlib, urllib.request
from chain_snapshot import ms
FIELDS = {
    "funding_rate": ("Binance USD-M funding", "fraction", ("funding_rate",)),
    "funding_zscore": ("Binance USD-M funding versus 30 settled periods", "zscore", ("funding_rate","funding_zscore")),
    "oi_change_24h_pct": ("Binance USD-M OI 24h change", "percentage-points", ("oi_change_24h_pct",)),
    "ls_ratio": ("Binance USD-M global long/short accounts", "ratio", ("long_short_ratio",)),
    "ls_velocity": ("Binance USD-M global long/short ratio change", "source-native", ("ls_ratio_velocity",)),
    "taker_buy_pct": ("Binance USD-M taker buy volume share", "percentage-points", ("taker_buy_pct",)),
    "spot_futures_basis": ("Binance futures mark versus spot", "percentage-points", ("spot_futures_basis_pct",)),
    "volume_zscore_30d": ("Binance daily volume z-score", "zscore", ("volume_zscore_30d",)),
    "fear_greed": ("Alternative.me Fear & Greed", "index", ("fear_greed_value",)),
    "btc_dominance_pct": ("CoinGecko BTC dominance", "percentage-points", ("btc_dominance_pct",)),
}
def snapshot(data, asset, captured):
    generated = ms(data.get("created_at"))
    if data.get("asset") != asset or generated is None or generated > captured:
        raise ValueError("Invalid source identity/time")
    signals = data.get("signals_json") or {}
    missing = signals.get("missing_fields")
    if not isinstance(missing,list):
        raise ValueError("Missing source field availability")
    rows = []
    for field,(source,unit,deps) in FIELDS.items():
        v = signals.get(field)
        ok = data.get("data_quality") in ("full","partial") and not set(deps).intersection(missing) and isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)
        rows.append({"field":field,"value":v if ok else None,"unit":unit,"source":source,"status":"observed" if ok else "unavailable"})
    return {"schema":"charts.stability_context.v1","asset":asset,"source_generated_ms":generated,"captured_at_ms":captured,"available_from_ms":captured,"timestamp_precision":"snapshot-only","rows":rows}
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--asset",choices=("BTC","ETH","SOL"),required=True)
    p.add_argument("--out",type=pathlib.Path,required=True)
    a=p.parse_args()
    base=os.environ.get("CHARTS_STABILITY_URL","http://127.0.0.1:8765")
    with urllib.request.urlopen(base.rstrip("/")+"/stability/signals/"+a.asset,timeout=10) as f: data=json.load(f)
    item=snapshot(data,a.asset,int(dt.datetime.now(dt.timezone.utc).timestamp()*1000))
    raw=json.dumps(item,ensure_ascii=False,sort_keys=True,separators=(",",":"),allow_nan=False)
    with a.out.open("x",encoding="utf8") as f:json.dump({"payload_json":raw,"sha256":hashlib.sha256(raw.encode()).hexdigest()},f)
    print(a.asset,"observed",sum(r["status"]=="observed" for r in item["rows"]),"of",len(item["rows"]),"source age minutes",round((item["captured_at_ms"]-item["source_generated_ms"])/60000,1))
if __name__=="__main__":main()

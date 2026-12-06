#!/usr/bin/env python3
"""Root/operator offline origin-log summary. Never emit IP, UA, queries, or market identifiers."""
import argparse
import collections
import datetime as dt
import json
import re
from pathlib import Path

FAMILY = [
    ("agent_user_claimed", r"ChatGPT-User|Claude-User|Perplexity-User"),
    ("search_bot_claimed", r"OAI-SearchBot|Claude-SearchBot|PerplexityBot|ExaSearchBot|Googlebot|GoogleOther|bingbot"),
    ("training_bot_claimed", r"GPTBot|ClaudeBot|CCBot"),
    ("other_bot_claimed", r"Bytespider|meta-externalagent|Amazonbot|Applebot|DuckAssistBot|bot|crawler|spider"),
    ("internal_test_claimed", r"^PolyEaseGrowthCheck/"),
]
LOG = re.compile(r'^([\d.]+) (\d+) \S+ \S+ \d+ "(\S+) ([^"]*)" "(.*)"$')
API = re.compile(r'^([\d.]+) (\d+) (/api/v1/markets/(?:search|snapshot)) (website_hint|agent_user_claimed|search_bot_claimed|training_bot_claimed|internal_test_claimed|unknown_api)$')
DAY = 86400
WINDOWS = (1, 7, 30)

def iso(v):
    return dt.datetime.fromtimestamp(v, dt.timezone.utc).isoformat()

def summarize(path, now, api=False):
    windows = {d: {"current": collections.Counter(), "previous": collections.Counter(), "features": set()} for d in WINDOWS}
    day_end=int(now//DAY)*DAY
    daily={day_end-2*DAY:collections.Counter(),day_end-DAY:collections.Counter()}
    first = last = None
    if not path.exists():
        return {"status": "UNAVAILABLE", "firstAt": None, "lastAt": None, "windows": {}}
    with path.open(errors="replace") as handle:
        for line in handle:
            m = (API if api else LOG).match(line.rstrip("\n"))
            if not m:
                continue
            t, status = float(m[1]), m[2]
            if t >= now:
                continue
            first = t if first is None else min(first,t)
            last = t if last is None else max(last,t)
            if t < now - 60*DAY:
                continue
            if api:
                kind, url, method = m[4], m[3], "GET"
            else:
                method,url,ua = m[3],m[4],m[5]
                kind = next((name for name,pattern in FAMILY if re.search(pattern,ua,re.I)), "unclassified")
            # Reuse the existing log scan; no extra I/O for UTC calendar days.
            day=int(t//DAY)*DAY
            if day in daily:
                c=daily[day]; c["requests"]+=1
                if status.startswith("5"): c["5xx"]+=1
                if status=="200":
                    c[kind+"_200"]+=1
                    if not api and "/features/" in url and kind in ("agent_user_claimed","search_bot_claimed","training_bot_claimed","other_bot_claimed"): c["feature_bot_200"]+=1
                    if not api and url=="/llms.txt": c["llms_200"]+=1
                    if not api and method=="GET" and url in ("/api/v1/markets/search","/api/v1/markets/snapshot"): c["public_api_200"]+=1
            for days,w in windows.items():
                period = "current" if t >= now-days*DAY else "previous" if t >= now-2*days*DAY else None
                if period is None: continue
                counts = w[period]
                counts["requests"] += 1
                counts[kind] += 1
                if status.startswith("5"): counts["5xx"] += 1
                if status == "200":
                    counts[kind+"_200"] += 1
                    if not api and "/features/" in url and kind in ("agent_user_claimed","search_bot_claimed","training_bot_claimed","other_bot_claimed"):
                        counts["feature_bot_200"] += 1
                        if period == "current": w["features"].add(url)
                    if not api and url == "/llms.txt": counts["llms_200"] += 1
                    if not api and method == "GET" and url in ("/api/v1/markets/search","/api/v1/markets/snapshot"): counts["public_api_200"] += 1
    return {"status":"OBSERVED" if first is not None else "UNAVAILABLE","firstAt":iso(first) if first is not None else None,"lastAt":iso(last) if last is not None else None,
            "daily":[{"date":iso(day)[:10],"coveredStart":first is not None and first<=day,"observedThroughDay":last is not None and last>=day+DAY,"counts":dict(c)} for day,c in daily.items()],
            "windows":{str(d):{"from":iso(now-d*DAY),"to":iso(now),"observedSpanCoversStart":first is not None and first<=now-d*DAY,"previousSpanCoversStart":first is not None and first<=now-2*d*DAY,"current":dict(w["current"]),"previous":dict(w["previous"]),"featureUrls":len(w["features"])} for d,w in windows.items()}}

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--origin-log",type=Path,default=Path("/var/log/nginx/polyease-perf.log"))
    p.add_argument("--api-log",type=Path,default=Path("/var/log/nginx/polyease-agent-api.log"))
    p.add_argument("--now",type=float,default=None)
    a=p.parse_args()
    now=a.now if a.now is not None else dt.datetime.now(dt.timezone.utc).timestamp()
    print(json.dumps({"schema":"polyease.seo.origin.v1","site":"https://polyease.app/","retrievedAt":iso(now),"origin":summarize(a.origin_log,now),"api":summarize(a.api_log,now,api=True),"limitations":["origin_not_edge","UA_and_fetch_site_claims_not_verified","observed_span_not_continuity_proof","test_claims_not_authenticated"]},separators=(",",":")))
if __name__=="__main__":
    main()

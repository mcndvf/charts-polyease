#!/usr/bin/env python3
"""Refresh local, source-identified Binance market artwork (requires Pillow).
Public website metadata endpoints are not guaranteed stable. No runtime API dependency.
"""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/assets/asset-icons'
SPOT = 'https://www.binance.com/bapi/asset/v2/public/asset/asset/get-all-asset'
FUTURES = 'https://www.binance.com/bapi/apex/v1/public/apex/marketing/futures/asset/logo'
SPOT_MARKETS = 'https://data-api.binance.vision/api/v3/exchangeInfo'
FUTURES_MARKETS = 'https://fapi.binance.com/fapi/v1/exchangeInfo'
HOSTS = {'bin.bnbstatic.com', 'public.bnbstatic.com', 'ex.bnbstatic.com'}

def fetch(url, limit):
    with urlopen(Request(url, headers={'User-Agent':'Mozilla/5.0','Accept':'*/*','lang':'en'}), timeout=15) as r:
        data = r.read(limit+1)
        if len(data)>limit:
            raise ValueError('response too large')
        return data, r.headers.get_content_type(), r.geturl()

def getjson(url):
    return json.loads(fetch(url, 40_000_000)[0])

def official(url):
    if not isinstance(url, str): return False
    p = urlparse(url)
    return p.scheme == 'https' and p.netloc in HOSTS and p.path.startswith(('/image/','/images/'))

def unique_map(rows, code, image):
    result, ambiguous = {}, set()
    for row in rows:
        key, url = row.get(code), row.get(image)
        if not isinstance(key,str) or not key or not official(url): continue
        if key in result and result[key] != url: ambiguous.add(key)
        result[key] = url
    return {k:v for k,v in result.items() if k not in ambiguous}

def download(url):
    try:
        raw, mime, final = fetch(url, 2_000_000)
        if not official(final) or not mime.startswith('image/'): raise ValueError('invalid image source')
        with Image.open(BytesIO(raw)) as im:
            if im.width*im.height > 4_000_000: raise ValueError('oversize image')
            im.load()
            im = im.convert('RGBA')
            im.thumbnail((96,96), Image.Resampling.LANCZOS)
            data = BytesIO()
            im.save(data, format='WEBP', lossless=True)
        raw = data.getvalue()
        name = 'bn-' + sha256(raw).hexdigest()[:24] + '.webp'
        dest = OUT / name
        if not dest.exists(): dest.write_bytes(raw)
        return url, name, None
    except Exception as e:
        return url, None, str(e)

def main():
    with ThreadPoolExecutor(max_workers=4) as pool:
        assets, futures, spot_markets, futures_markets = pool.map(getjson, (SPOT,FUTURES,SPOT_MARKETS,FUTURES_MARKETS))
    if assets.get('code')!='000000' or futures.get('code')!='000000': raise ValueError('metadata rejected')
    spot = unique_map([r for r in assets['data'] if not r.get('delisted')], 'assetCode', 'logoUrl')
    perp = unique_map(futures['data'], 'asset','logo')
    expected, unmatched = {}, []
    for kind, market in [('SPOT',spot_markets),('USDM',futures_markets)]:
        for r in market['symbols']:
            if r.get('status')!='TRADING' or (kind=='SPOT' and r.get('isSpotTradingAllowed') is False) or (kind=='USDM' and r.get('contractType')!='PERPETUAL'): continue
            symbol, base = r['symbol'], r['baseAsset']
            if not (2<=len(symbol)<=30 and symbol.isalnum()): continue
            coin = f'BINANCE:{kind}:{symbol}'
            url = spot.get(base) if kind=='SPOT' else perp.get(base) or spot.get(base)
            if url: expected[coin] = {'base':base,'url':url,'metadata':SPOT if kind=='SPOT' or base not in perp else FUTURES}
            else: unmatched.append(coin)
    if len(expected)<100: raise ValueError('unexpectedly small mapping')
    urls = sorted({x['url'] for x in expected.values()})
    print('markets',len(expected)+len(unmatched),'matched',len(expected),'unique URLs',len(urls),flush=True)
    with ThreadPoolExecutor(max_workers=12) as pool:
        results = list(pool.map(download, urls))
    downloaded = {u:n for u,n,e in results if n}
    failures = {u:e for u,n,e in results if e}
    if len(downloaded)<len(urls)*.8: raise ValueError('too many download failures; preserve previous registry')
    icons = {coin:downloaded[row['url']] for coin,row in sorted(expected.items()) if row['url'] in downloaded}
    manifest = {'date':datetime.now(timezone.utc).date().isoformat(),'sources':[SPOT,FUTURES,SPOT_MARKETS,FUTURES_MARKETS],
                'markets':{coin:{**expected[coin],'file':file} for coin,file in icons.items()},
                'unmatched':sorted(unmatched),'downloadFailures':failures,
                'note':'Public website artwork, not a grant of commercial reuse rights. Unknown identities use neutral initials.'}
    (OUT/'BINANCE-SOURCES.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    (ROOT/'public/asset-icon-binance.mjs').write_text('// Generated by tools/sync-binance-icons.py; see assets/asset-icons/BINANCE-SOURCES.json.\nexport const binanceIcons=Object.freeze('+json.dumps(icons,ensure_ascii=False,separators=(',',':'))+')\n')
    print('verified markets',len(icons),'unique files',len(set(icons.values())),'missing',len(expected)+len(unmatched)-len(icons),'failed downloads',len(failures),flush=True)

if __name__=='__main__': main()

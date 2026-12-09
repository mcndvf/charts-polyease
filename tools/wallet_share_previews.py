"""Refresh public wallet share OG metadata using existing published data only."""
import argparse
import hashlib
import html
import importlib.util
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('wallet_seo', ROOT/'tools/build-wallet-research-seo.py')
seo = importlib.util.module_from_spec(spec)
spec.loader.exec_module(seo)

def atomic(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists() and path.read_bytes() == content:
        return
    tmp = path.with_suffix(path.suffix+'.tmp')
    tmp.write_bytes(content)
    tmp.replace(path)

def meta(markup, key, value):
    # All templates are the existing locale-specific generated wallet pages.
    escaped = html.escape(value, quote=True)
    pattern = r'(<meta (?:property|name)="' + re.escape(key) + r'" content=")[^"]*(">)'
    result, count = re.subn(pattern, lambda m:m.group(1)+escaped+m.group(2), markup, count=1)
    if count != 1:
        raise ValueError('Missing share metadata: '+key)
    return result

def refresh(live, static, out):
    board_raw = (live/'snapshot.json').read_bytes()
    profiles_raw = (live/'profiles.json').read_bytes()
    board = json.loads(board_raw)
    profiles = json.loads(profiles_raw)['wallets']
    stamp = board['captured_at']
    # Reuse the images and pages if neither published source nor renderer changed.
    digest = hashlib.sha256(board_raw+profiles_raw+pathlib.Path(__file__).read_bytes()
                            +(ROOT/'tools/build-wallet-research-seo.py').read_bytes()).hexdigest()
    marker = out/'share-previews'/'revision.txt'
    if marker.exists() and marker.read_text() == digest:
        return 0
    count = 0
    for wallet in board['wallets']:
        address = wallet['address']
        if not re.fullmatch(r'0x[a-f0-9]{40}',address):
            continue
        paths = [(lang,static/lang/'wallet-research'/address/'index.html') for lang in seo.COPY]
        paths = [(lang,p) for lang,p in paths if p.exists()]
        if not paths:
            continue
        summary = seo.preview_summary(wallet,stamp)
        image = seo.wallet_preview(address,wallet,profiles.get(address,{}),stamp,out/'share-previews',
                                   '/wallet-research/live/share-previews') if summary else None
        for lang, source in paths:
            markup = source.read_text(encoding='utf-8')
            # The visible static fallback retains its own explicitly dated content;
            # interactive recipients are handed off to the current selected view.
            title, desc, action, detail, label = seo.COPY[lang]
            description = (f'{label} {summary["captured"]} · 30d PnL {summary["pnl"]} · ROI {summary["roi"]}. {desc}'
                           if summary else desc)
            for key,value in [('og:image',image or seo.ORIGIN+'/seo/social.png'),
                              ('twitter:image',image or seo.ORIGIN+'/seo/social.png'),
                              ('og:description',description)]:
                markup = meta(markup,key,value)
            atomic(out/'share-pages'/lang/'wallet-research'/address/'index.html',markup.encode('utf-8'))
        count += 1
    atomic(marker,digest.encode())
    return count

if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--live',type=pathlib.Path,required=True)
    p.add_argument('--static',type=pathlib.Path,required=True)
    p.add_argument('--out',type=pathlib.Path,required=True)
    a=p.parse_args()
    print('Wallet share previews refreshed:',refresh(a.live,a.static,a.out))

#!/usr/bin/env python3
"""Publish immutable, address-scoped public wallet data without upstream calls."""
import argparse, hashlib, json, pathlib, re, tempfile, os, time
from collections import Counter
from wallet_opportunities import opportunities, forward, cache_open, RULE_VERSION
from wallet_comparison import choose_comparison

NAMES=('snapshot','profiles','delay','study','replication','delay-windows','observation')
ADDRESS=re.compile(r'0x[0-9a-f]{40}')
def encode(data):
    return (json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':'))+'\n').encode()
def atomic(path,data):
    if path.exists() and path.read_bytes()==data:return
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        f.write(data);tmp=pathlib.Path(f.name)
    os.chmod(tmp,0o644)
    tmp.replace(path)
def summary(name,doc):
    if name not in ('profiles','study','replication'):return doc
    # Keep every field used by ranking/sorting/current-position filtering;
    # drop detail-only curves and fills, completed trades and cycle evidence.
    out={**doc,'wallets':{}}
    for a,r in doc['wallets'].items():
        if name=='profiles':
            p={**r}
            if 'portfolio' in r:
                part=r['portfolio'];p['portfolio']={**part,'data':{k:{x:y for x,y in v.items() if x!='equity'} for k,v in part.get('data',{}).items()}}
            if 'fills' in r:
                part=r['fills'];p['fills']={**part,'data':{k:v for k,v in part.get('data',{}).items() if k!='recent'}}
        else:p={k:v for k,v in r.items() if k not in (('trades','monthly') if name=='study' else ('cycles_detail',))}
        if name=='replication':
            p['resolution_counts']=dict(Counter(c.get('resolution') or 'unknown' for c in r.get('cycles_detail',[])))
        out['wallets'][a]=p
    return out
def split(name,doc,address):
    if name=='snapshot':
        return {**{k:v for k,v in doc.items() if k!='comparison'},'wallets':[r for r in doc['wallets'] if r['address']==address]}
    key='results' if name=='delay' else 'wallets'
    return {**doc,key:{address:doc[key][address]} if address in doc[key] else {},**({'pending':[a for a in doc['pending'] if a==address]} if 'pending' in doc else {})}
def market_positions(doc):
    """Long/short wallet counts and notionals per market for the market map (about 1% of the full file)."""
    rows={}
    for m in doc['markets']:
        c=m.get('counts') or {};v=m.get('notionals') or {}
        row=[c.get('long',0),c.get('short',0),round(v.get('long',0) or 0),round(v.get('short',0) or 0)]
        if row[0]+row[1]:rows[m['coin']]=row
    return {'schema':'charts.wallet-markets.v1','generated_ms':doc['generated_ms'],'position_median_ms':doc.get('position_median_ms'),'universe':doc['universe'],'markets':rows}
def publish(live,static,out):
    out.mkdir(parents=True,exist_ok=True)
    documents={}
    for n in NAMES:
        source=(static if n=='observation' else live)/(n+'.json')
        if not source.exists():source=static/(n+'.json')
        documents[n]=json.loads(source.read_text())
    addresses=sorted({r['address'] for r in documents['snapshot']['wallets'] if ADDRESS.fullmatch(r['address'])})
    if not addresses:raise ValueError('no public wallet addresses')
    def blob(doc):
        body=encode(doc);digest=hashlib.sha256(body).hexdigest()
        path=out/'blobs'/(digest+'.json')
        atomic(path,body)
        # A previously published blob may be old but still active. Keep its
        # grace period measured from last publication, not original creation.
        if time.time()-path.stat().st_mtime>3600:os.utime(path,None)
        return digest
    manifest={'schema':'charts.wallet-slices.v1','summary':{},'wallets':{}}
    comparison_path=live/'.raw'/'comparison-state.json'
    comparison_state=json.loads(comparison_path.read_text()) if comparison_path.exists() else {}
    static_board=json.loads((static/'snapshot.json').read_text())
    ranked,comparison_state=choose_comparison(documents['snapshot'],documents['profiles']['wallets'],static_board,comparison_state)
    for n,doc in documents.items():
        manifest['summary'][n]=blob({**doc,'comparison':ranked} if n=='snapshot' else summary(n,doc))
    atomic(comparison_path,encode(comparison_state))
    # All market analytics are built once per publication, with no upstream calls.
    # A five-minute publication cadence bounds CPU and immutable blob growth.
    market_path=out/'opportunities-current.json'
    state=None;state_path=live/'.raw'/'opportunity-observations.json';new_market=False
    if market_path.exists() and time.time()-market_path.stat().st_mtime<300 and json.loads(market_path.read_text()).get('rule_version')==RULE_VERSION:
        market_doc=json.loads(market_path.read_text())
    else:
        db=cache_open(live/'.raw'/'research.sqlite3')
        new_market=True
        try:
            book_path=live/'.raw'/'opportunity-books.json'
            books=json.loads(book_path.read_text()) if book_path.exists() else {}
            market_doc=opportunities(documents,db,books=books)
            if db is not None:
                state=json.loads(state_path.read_text()) if state_path.exists() else {}
                state=forward(market_doc,db,state)

        finally:
            if db is not None:db.close()
    manifest['summary']['opportunities']=blob(market_doc)
    manifest['summary']['wallet-markets']=blob(market_positions(market_doc))
    for a in addresses:
        manifest['wallets'][a]={n:blob(split(n,doc,a)) for n,doc in documents.items()}
    # Readers get a complete generation; blobs are immutable and shared
    # by digest across successive manifests and page navigations.
    atomic(out/'manifest.json',encode(manifest))
    if new_market:
        if state is not None:atomic(state_path,encode(state))
        atomic(market_path,encode(market_doc))
    retained=set(manifest['summary'].values())|{d for row in manifest['wallets'].values() for d in row.values()}
    cutoff=time.time()-172800
    for path in (out/'blobs').glob('*.json'):
        if path.stem not in retained and path.stat().st_mtime<cutoff:path.unlink()
    return manifest

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--live',type=pathlib.Path,required=True);p.add_argument('--static',type=pathlib.Path,required=True);p.add_argument('--out',type=pathlib.Path,required=True)
    a=p.parse_args();m=publish(a.live,a.static,a.out);print('public wallet slices:',len(m['wallets']))

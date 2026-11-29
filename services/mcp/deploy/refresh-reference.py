"""Refresh only verified, already-public ECB data through the existing local gateway."""
import csv, datetime, hashlib, io, json, os, pathlib, tempfile, time, urllib.request
DEST=pathlib.Path('/opt/charts-public-mcp/reference')
CURRENCIES=('USD','CAD','GBP','JPY','CHF','AUD','CNY')
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):
        return None
opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def refresh(currency):
    with opener.open('http://127.0.0.1:8797/gateway/ecb/'+currency,timeout=20) as response:
        raw=response.read(2*1024*1024+1)
        assert len(raw)<=2*1024*1024 and response.headers['X-Source']=='ECB statistics'
        digest=hashlib.sha256(raw).hexdigest()
        assert digest==response.headers['X-Data-SHA256']
        retrieved=int(datetime.datetime.fromisoformat(response.headers['X-Retrieved-At'].replace('Z','+00:00')).timestamp()*1000)
        assert 0<=int(time.time()*1000)-retrieved<=3*3600000
    decoded=raw.decode('utf-8')
    rows=list(csv.DictReader(io.StringIO(decoded.lstrip('\ufeff'))))
    assert 0<len(rows)<=250
    assert all(r['KEY']=='EXR.D.'+currency+'.EUR.SP00.A' and r['CURRENCY']==currency and r['CURRENCY_DENOM']=='EUR' and r['OBS_CONF']=='F' and r['SOURCE_AGENCY']=='4F0' and r['EXR_TYPE']=='SP00' and r['EXR_SUFFIX']=='A' and 'ECB reference exchange rate' in r['TITLE'] for r in rows)
    data={'source':'ECB statistics','retrievedAt':retrieved,'sha256':digest,'raw':decoded}
    fd,tmp=tempfile.mkstemp(dir=DEST,prefix='.'+currency)
    try:
        with os.fdopen(fd,'w') as f:
            json.dump(data,f,ensure_ascii=False)
            f.flush()
            os.fsync(f.fileno())
        os.chmod(tmp,0o444)
        os.replace(tmp,DEST/(currency+'.json'))
    finally:
        if os.path.exists(tmp): os.unlink(tmp)
errors=[]
for currency in CURRENCIES:
    try:
        refresh(currency)
        print(currency+' verified',flush=True)
    except Exception:
        errors.append(currency)
        print(currency+' unavailable; keeping last verified snapshot',flush=True)
if errors: raise SystemExit(1)

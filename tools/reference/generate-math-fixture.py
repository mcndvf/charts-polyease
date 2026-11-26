import gzip,json,numpy as np,pandas as pd,pandas_ta_classic as ta
d=json.load(gzip.open('test/fixtures/talib-c-reference.json.gz','rt')); rows=d['rows']
o,h,l,c,v=[pd.Series([r[k] for r in rows],dtype=float) for k in ['open','high','low','close','volume']]
r={}
def set1(n,x):r[n]={'p0':x}
def setn(n,x,ks):r[n]=dict(zip(ks,[x.iloc[:,i] for i in range(len(ks))]))
set1('HWMA',ta.hwma(c,na=.2,nb=.1,nc=.1))
a=ta.rvgi(o,h,l,c,length=14,swma_length=4);r['RVGI']={'rvgi':a.iloc[:,1],'signal':a.iloc[:,2],'histogram':a.iloc[:,0]}
a=ta.pvo(v,fast=12,slow=26,signal=9);r['PVO']={'pvo':a.iloc[:,0],'signal':a.iloc[:,2],'histogram':a.iloc[:,1]}
set1('PDIST',ta.pdist(o,h,l,c,drift=1))
set1('PVR',ta.pvr(c,v))
setn('TD_SEQ',ta.td_seq(c),['up','down'])
a=ta.aberration(h,l,c,length=5,atr_length=15);r['ABERR']={'middle':a.iloc[:,0],'upper':a.iloc[:,1],'lower':a.iloc[:,2]}
set1('MIDPOINT',ta.midpoint(c,length=14,talib=False))
set1('ZSCORE',ta.zscore(c,length=14,ddof=0))
set1('FWMA',ta.fwma(c,length=10))
set1('PWMA',c.rolling(10).apply(lambda x: np.average(x,weights=np.arange(1,11)**2),raw=True))
set1('BLMA',c.rolling(10).apply(lambda x: np.average(x,weights=np.blackman(10)),raw=True))
set1('HANMA',c.rolling(10).apply(lambda x: np.average(x,weights=np.hanning(10)),raw=True))
set1('GEOMEAN',np.exp(np.log(c).rolling(14).mean()))
set1('HARMEAN',1/(1/c).rolling(14).mean())
set1('IQR',c.rolling(20).quantile(.75)-c.rolling(20).quantile(.25))
set1('GKV',np.sqrt((.5*np.log(h/l)**2-(2*np.log(2)-1)*np.log(c/o)**2).rolling(20).mean().clip(lower=0)))
set1('HLV',np.sqrt((np.log(h/l)**2/(4*np.log(2))).rolling(20).mean()))
set1('HV',np.log(c/c.shift()).rolling(20).std(ddof=0))
set1('UI',np.sqrt((100*(c/c.rolling(14).max()-1)).pow(2).rolling(14).mean()))
set1('VOV',c.rolling(20).std(ddof=0).rolling(10).std(ddof=0))
set1('VROC',v.pct_change(12)*100)
set1('DRAWDOWN',100*(c/c.rolling(50).max()-1))
set1('VOLUME_ZSCORE',(v-v.rolling(20).mean())/v.rolling(20).std(ddof=0))
set1('CLOSE_LOCATION',(2*c-h-l)/(h-l))
set1('BODY_RATIO',100*(c-o).abs()/(h-l))
set1('TRIMMEAN',c.rolling(20).apply(lambda x:np.mean(np.sort(x)[2:-2]),raw=True))
set1('WINSOR',c.rolling(20).apply(lambda x:np.mean(np.clip(x,np.sort(x)[2],np.sort(x)[-3])),raw=True))
set1('DWMA',c.rolling(10).apply(lambda x: np.average(x,weights=np.arange(1,11)),raw=True).rolling(10).apply(lambda x: np.average(x,weights=np.arange(1,11)),raw=True))
set1('ACF',c.rolling(31).apply(lambda x: np.corrcoef(x[1:],x[:-1])[0,1],raw=True))
expected={n:[{k:float(s.iloc[i]) for k,s in vals.items() if np.isfinite(s.iloc[i])} for i in range(len(c))] for n,vals in r.items()}
json.dump({'source':'pandas-ta-classic 0.9.0 and independent pandas/NumPy formulas','rows':rows,'expected':expected},gzip.open('test/fixtures/math-reference.json.gz','wt'),separators=(',',':'))
print('reference cases',len(expected))

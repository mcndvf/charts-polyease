"""Private persistent shared research cache. Only verified intervals count as coverage."""
import contextlib, fcntl, hashlib, json, os, pathlib, sqlite3, time

DAY=86400000
MINUTE=60000
INTERVALS={'1m':MINUTE,'5m':5*MINUTE,'15m':15*MINUTE}

def root():
    p=pathlib.Path(os.environ.get('CHARTS_RESEARCH_CACHE', '/var/lib/charts-wallet-research/.raw'))
    p.mkdir(mode=0o700,parents=True,exist_ok=True)
    return p

def enabled():
    return bool(os.environ.get('CHARTS_RESEARCH_CACHE')) or os.access('/var/lib/charts-wallet-research',os.W_OK)

class Store:
    def __init__(self,path=None,clock=time.time):
        self.path=pathlib.Path(path) if path else root()
        self.path.mkdir(mode=0o700,parents=True,exist_ok=True)
        self.clock=clock
        self.db=sqlite3.connect(self.path/'research.sqlite3',timeout=60)
        self.db.execute('PRAGMA journal_mode=WAL')
        self.db.executescript("""
        CREATE TABLE IF NOT EXISTS records(kind TEXT,k TEXT,t INTEGER,id TEXT,body TEXT,PRIMARY KEY(kind,k,t,id));
        CREATE TABLE IF NOT EXISTS coverage(kind TEXT,k TEXT,lo INTEGER,hi INTEGER,PRIMARY KEY(kind,k,lo));
        CREATE TABLE IF NOT EXISTS portfolio(k TEXT PRIMARY KEY,at INTEGER,body TEXT);
        CREATE TABLE IF NOT EXISTS boundaries(k TEXT,boundary INTEGER,t INTEGER,equity REAL,pnl REAL,PRIMARY KEY(k,boundary));
        CREATE TABLE IF NOT EXISTS attempts(kind TEXT,k TEXT,lo INTEGER,hi INTEGER,at INTEGER,PRIMARY KEY(kind,k,lo,hi));
        CREATE TABLE IF NOT EXISTS metrics(day TEXT,kind TEXT,requests INTEGER,items INTEGER,weight INTEGER,hits INTEGER,limited INTEGER,PRIMARY KEY(day,kind));
        """)
    def now(self):return int(self.clock()*1000)
    @contextlib.contextmanager
    def lock(self,key):
        name=hashlib.sha256(key.encode()).hexdigest()
        # Fixed shards bound inode use; no DB transaction held during network I/O.
        with (self.path/('lock-'+name[:2])).open('a') as f:
            fcntl.flock(f,fcntl.LOCK_EX)
            try:yield
            finally:fcntl.flock(f,fcntl.LOCK_UN)
    def metric(self,kind,requests=0,items=0,weight=0,hits=0,limited=0):
        day=time.strftime('%Y-%m-%d',time.gmtime(self.clock()))
        with self.db:
            self.db.execute("""INSERT INTO metrics VALUES(?,?,?,?,?,?,?) ON CONFLICT(day,kind) DO UPDATE SET
              requests=requests+excluded.requests,items=items+excluded.items,weight=weight+excluded.weight,
              hits=hits+excluded.hits,limited=limited+excluded.limited""",(day,kind,requests,items,weight,hits,limited))
    def rows(self,kind,k,lo,hi):
        return [json.loads(r[0]) for r in self.db.execute('SELECT body FROM records WHERE kind=? AND k=? AND t>=? AND t<? ORDER BY t,id',(kind,k,lo,hi))]
    def save(self,kind,k,rows,lo=None,hi=None):
        records=[]
        for r in rows:
            t=int(r['time'] if kind!='candle' else r['t'])
            id_=json.dumps([r['coin'],str(r['tid'])]) if kind=='fills' else ''
            records.append((kind,k,t,id_,json.dumps(r,separators=(',',':'))))
        with self.db:
            self.db.executemany('INSERT OR REPLACE INTO records VALUES(?,?,?,?,?)',records)
            if lo is not None and hi>lo:
                spans=list(self.db.execute('SELECT lo,hi FROM coverage WHERE kind=? AND k=? AND hi>=? AND lo<=?',(kind,k,lo,hi)))
                if spans:
                    lo=min(lo,min(x[0] for x in spans));hi=max(hi,max(x[1] for x in spans))
                self.db.execute('DELETE FROM coverage WHERE kind=? AND k=? AND hi>=? AND lo<=?',(kind,k,lo,hi))
                self.db.execute('INSERT INTO coverage VALUES(?,?,?,?)',(kind,k,lo,hi))
    def gaps(self,kind,k,lo,hi):
        cursor=lo;out=[]
        for a,b in self.db.execute('SELECT lo,hi FROM coverage WHERE kind=? AND k=? AND hi>? AND lo<? ORDER BY lo',(kind,k,lo,hi)):
            if a>cursor:out.append((cursor,min(a,hi)))
            cursor=max(cursor,b)
        if cursor<hi:out.append((cursor,hi))
        return out
    def portfolio(self,user,request,max_age=900):
        with self.lock('portfolio:'+user):
            r=self.db.execute('SELECT at,body FROM portfolio WHERE k=?',(user,)).fetchone()
            if r and self.now()-r[0]<=max_age*1000:
                self.metric('portfolio',hits=1);return json.loads(r[1])
            data=request({'type':'portfolio','user':user})
            if not isinstance(data,list):raise ValueError('invalid portfolio')
            with self.db:self.db.execute('INSERT OR REPLACE INTO portfolio VALUES(?,?,?)',(user,self.now(),json.dumps(data)))
            return data
    def recent_attempt(self,kind,k,lo,hi,ttl):
        r=self.db.execute('SELECT at FROM attempts WHERE kind=? AND k=? AND lo<=? AND hi>=? ORDER BY at DESC LIMIT 1',(kind,k,lo,hi)).fetchone()
        return bool(r and self.now()-r[0]<ttl*1000)
    def attempted(self,kind,k,lo,hi):
        with self.db:self.db.execute('INSERT OR REPLACE INTO attempts VALUES(?,?,?,?,?)',(kind,k,lo,hi,self.now()))
    def fills(self,user,lo,hi,request,partial=False):
        """Fetch gaps through the current horizon; never certify a truncated interval."""
        with self.lock('fills:'+user):
            if not self.gaps('fills',user,lo,hi):
                self.metric('userFillsByTime',hits=1);return self.rows('fills',user,lo,hi),True
            horizon=max(hi,self.now())
            if hi>self.now()+1000:raise ValueError('future fill interval')
            # Work newest-first. Certify recent tail before older gaps; split
            # initial catch-up so a high-volume old gap cannot lose today's data.
            gaps=[]
            for a,b in self.gaps('fills',user,lo,horizon):
                cuts=[a]+[t for t in (horizon-DAY,horizon-3600000) if a<t<b]+[b]
                gaps.extend(zip(cuts,cuts[1:]))
            for a,b in reversed(gaps):
                if self.recent_attempt('fills',user,a,b,21600):continue
                newer=self.db.execute("SELECT COUNT(*) FROM records WHERE kind='fills' AND k=? AND t>=?",(user,b)).fetchone()[0]
                if newer>=10000 or self.gaps('fills',user,b,horizon):
                    self.attempted('fills',user,a,b);continue
                # Overlap the verified left edge by two seconds to catch ties.
                start=max(0,a-2000) if not self.gaps('fills',user,max(0,a-2000),a) else a
                cursor=start;seen={};complete=True
                while cursor<b:
                    page=request({'type':'userFillsByTime','user':user,'startTime':cursor,'endTime':b-1,'aggregateByTime':False})
                    if not isinstance(page,list):raise ValueError('invalid fills')
                    if any(not cursor<=int(r['time'])<b for r in page):raise ValueError('fill interval mismatch')
                    for r in page:seen[(r['coin'],str(r['tid']))]=r
                    self.save('fills',user,page)
                    if len(seen)+newer>=10000:complete=False;break
                    if len(page)<2000:break
                    if any(int(x['time'])>int(y['time']) for x,y in zip(page,page[1:])):
                        complete=False;break
                    boundary=max(int(r['time']) for r in page)
                    if boundary<cursor:complete=False;break
                    edge=request({'type':'userFillsByTime','user':user,'startTime':boundary,'endTime':boundary,'aggregateByTime':False})
                    if not isinstance(edge,list):raise ValueError('invalid fill boundary')
                    for r in edge:seen[(r['coin'],str(r['tid']))]=r
                    self.save('fills',user,edge)
                    if len(edge)>=2000 or len(seen)+newer>=10000:complete=False;break
                    cursor=boundary+1
                if complete:
                    self.save('fills',user,[],a,b)
                else:
                    self.attempted('fills',user,a,b)
            covered=not self.gaps('fills',user,lo,hi)
            return self.rows('fills',user,lo,hi),covered
    def market(self,kind,k,lo,hi,request,interval=None):
        with self.lock(kind+':'+k):
            gaps=self.gaps(kind,k,lo,hi)
            if not gaps:
                self.metric('candleSnapshot' if kind=='candle' else 'fundingHistory',hits=1)
            if kind=='candle':
                size=INTERVALS[interval]
                # A new request costs 20 weight; coalesce gaps only if the
                # extra cached bars cost less than one additional request.
                merged=[]
                for a,b in gaps:
                    if merged and a-merged[-1][1]<1200*size and b-merged[-1][0]<=4000*size:
                        merged[-1][1]=b
                    else:merged.append([a,b])
                gaps=merged
            for a,b in gaps:
                if kind=='candle':
                    size=INTERVALS[interval]
                    a=a-a%size
                    b=min(b,self.now()//size*size)
                    # Requests beyond upstream retention cannot recover old bars.
                    a=max(a,(self.now()//size-4998)*size)
                    if a>=b:continue
                    chunks=range(a,b,4000*size)
                    for x in chunks:
                        y=min(b,x+4000*size)
                        if self.recent_attempt(kind,k,x,y,900):continue
                        raw=request({'type':'candleSnapshot','req':{'coin':k.rsplit('|',1)[0],'interval':interval,'startTime':x,'endTime':y-1}})
                        if not isinstance(raw,list):raise ValueError('invalid candles')
                        rows=[r for r in raw if x<=int(r['t'])<y and int(r['t'])%size==0 and int(r['T'])==int(r['t'])+size-1 and int(r['T'])<y]
                        self.save(kind,k,rows)
                        # Missing bars are not fabricated; cache only actual closed bars.
                        stamps=sorted({int(r['t']) for r in rows})
                        if stamps:
                            s=e=stamps[0]
                            for t in stamps[1:]:
                                if t==e+size:e=t
                                else:self.save(kind,k,[],s,e+size);s=e=t
                            self.save(kind,k,[],s,e+size)
                        self.attempted(kind,k,x,y)
                else:
                    if self.recent_attempt(kind,k,a,b,900):continue
                    raw=request({'type':'fundingHistory','coin':k,'startTime':a,'endTime':b-1})
                    if not isinstance(raw,list) or len(raw)>=500:raise ValueError('funding history incomplete')
                    self.save(kind,k,[r for r in raw if a<=int(r['time'])<b],a,b)
            if kind=='funding' and self.gaps(kind,k,lo,hi):raise ValueError('funding coverage incomplete')
            return self.rows(kind,k,lo,hi)
    def boundary(self,user,boundary,point=None):
        with self.db:
            if point is not None:self.db.execute('INSERT OR IGNORE INTO boundaries VALUES(?,?,?,?,?)',(user,boundary,*point))
        return self.db.execute('SELECT t,equity,pnl FROM boundaries WHERE k=? AND boundary=?',(user,boundary)).fetchone()
    def prune(self):
        cutoff=self.now()-35*DAY
        with self.db:
            self.db.execute('DELETE FROM records WHERE t<?',(cutoff,))
            self.db.execute('DELETE FROM coverage WHERE hi<=?',(cutoff,))
            self.db.execute('UPDATE coverage SET lo=? WHERE lo<?',(cutoff,cutoff))
            self.db.execute('DELETE FROM boundaries WHERE boundary<?',(cutoff,))
            self.db.execute('DELETE FROM attempts WHERE at<?',(self.now()-DAY,))
            self.db.execute('DELETE FROM metrics WHERE day<?',(time.strftime('%Y-%m-%d',time.gmtime(cutoff/1000)),))
_store=None
def shared():
    global _store
    if _store is None:_store=Store()
    return _store

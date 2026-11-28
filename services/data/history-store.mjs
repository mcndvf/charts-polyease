import {DatabaseSync} from 'node:sqlite'
export function createHistoryStore(database,{maxRows=10000000,now=Date.now}={}){
 const db=new DatabaseSync(database)
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS closed_history(series TEXT NOT NULL,t INTEGER NOT NULL,raw TEXT NOT NULL,stored INTEGER NOT NULL,PRIMARY KEY(series,t)) WITHOUT ROWID; CREATE INDEX IF NOT EXISTS closed_history_stored ON closed_history(stored)')
 const read=db.prepare('SELECT raw FROM closed_history WHERE series=? AND t BETWEEN ? AND ? ORDER BY t'),put=db.prepare('INSERT INTO closed_history VALUES(?,?,?,?) ON CONFLICT(series,t) DO UPDATE SET raw=excluded.raw,stored=excluded.stored')
 const size=db.prepare('SELECT count(*) AS n FROM closed_history'),prune=db.prepare('DELETE FROM closed_history WHERE (series,t) IN (SELECT series,t FROM closed_history ORDER BY stored LIMIT ?)')
 return {read:(key,a,b)=>read.all(key,a,b).map(x=>JSON.parse(x.raw)),put(key,rows){db.exec('BEGIN IMMEDIATE');try{const at=now();for(const r of rows)put.run(key,Number(r.t),JSON.stringify(r),at);const excess=size.get().n-maxRows;if(excess>0)prune.run(excess);db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}},count:()=>size.get().n,close:()=>db.close()}
}

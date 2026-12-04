import {attachFollowOrders} from './follow-orders.mjs'
import {attachFollowNotifications} from './follow-notifications.mjs'
import {attachAcquisition} from './acquisition.mjs'
import {attachIndicatorUsage} from './indicator-usage.mjs'
import {attachHlRateLimits} from './hl-rate-limit.mjs'
import {attachGrowth} from './growth.mjs'
import { closeSync, openSync } from 'node:fs'
import { attachV3Alerts } from '../v3/alerts.mjs'
import { attachReferenceAlerts } from './reference-alerts.mjs'
import { createHash } from 'node:crypto'
import { workspaceJSON } from '../../public/workspace.mjs'
import {migrationReport} from './migration-report.mjs'
import { DatabaseSync } from 'node:sqlite'

export function openStore(path,{allowProvisional=false,allowPine=false}={}) {
  if (path !== ':memory:') closeSync(openSync(path, 'a', 0o600))
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, salt BLOB NOT NULL, password BLOB NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS wallet_identities (
      address TEXT PRIMARY KEY, account_id INTEGER NOT NULL UNIQUE REFERENCES accounts(id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS google_identities (
      subject TEXT PRIMARY KEY, account_id INTEGER NOT NULL UNIQUE REFERENCES accounts(id), email TEXT
    ) STRICT;
    CREATE TABLE IF NOT EXISTS wallet_challenges (
      nonce TEXT PRIMARY KEY, address TEXT NOT NULL, message TEXT NOT NULL, expires INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS wallet_challenge_expiry ON wallet_challenges(expires);
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
    CREATE TABLE IF NOT EXISTS workspaces (
      account_id INTEGER PRIMARY KEY REFERENCES accounts(id), revision INTEGER NOT NULL, json TEXT NOT NULL
    ) STRICT;
  `)
  // Legacy account creation dates cannot be reconstructed from current sessions.
  if (!db.prepare('PRAGMA table_info(accounts)').all().some(c => c.name === 'created_at')) db.exec('ALTER TABLE accounts ADD COLUMN created_at INTEGER')
  db.exec(`CREATE TABLE IF NOT EXISTS growth_handoffs (account_id INTEGER NOT NULL REFERENCES accounts(id), day TEXT NOT NULL, first_at INTEGER NOT NULL, nonce TEXT NOT NULL UNIQUE, PRIMARY KEY(account_id,day)) STRICT;`)
  if(!db.prepare('PRAGMA table_info(wallet_challenges)').all().some(c=>c.name==='link_binding'))db.exec('ALTER TABLE wallet_challenges ADD COLUMN link_binding TEXT')
  if(!db.prepare('PRAGMA table_info(sessions)').all().some(c=>c.name==='auth_method'))db.exec('ALTER TABLE sessions ADD COLUMN auth_method TEXT')
  const growth=attachGrowth(db),indicatorUsage=attachIndicatorUsage(db),hlRateLimits=attachHlRateLimits(db),acquisition=attachAcquisition(db)
  const recordHandoff=db.prepare('INSERT INTO growth_handoffs VALUES (?,?,?,?) ON CONFLICT DO NOTHING')
  const getHandoff=db.prepare('SELECT first_at,nonce FROM growth_handoffs WHERE account_id=? AND day=?')
  const insertAccount = db.prepare('INSERT INTO accounts (username, salt, password, created_at) VALUES (?, ?, ?, ?) ON CONFLICT DO NOTHING')
  const getAccount = db.prepare('SELECT id, salt, password FROM accounts WHERE username = ?')
  const insertSession = db.prepare('INSERT INTO sessions(token,account_id,expires,auth_method) VALUES (?, ?, ?, ?)')
  const expireSessions = db.prepare('DELETE FROM sessions WHERE expires <= ?')
  const deleteSession = db.prepare('DELETE FROM sessions WHERE token = ?')
  const getSession = db.prepare(`
    SELECT sessions.auth_method, accounts.id, accounts.username, wallet_identities.address AS address, google_identities.subject AS google_subject, google_identities.email AS google_email FROM sessions
    JOIN accounts ON accounts.id = sessions.account_id LEFT JOIN wallet_identities ON wallet_identities.account_id=accounts.id LEFT JOIN google_identities ON google_identities.account_id=accounts.id WHERE token = ? AND expires > ?
  `)
  const getWorkspace = db.prepare('SELECT revision, json FROM workspaces WHERE account_id = ?')
  const createWorkspace = db.prepare('INSERT INTO workspaces VALUES (?, 1, ?) ON CONFLICT DO NOTHING')
  const updateWorkspace = db.prepare('UPDATE workspaces SET revision = revision + 1, json = ? WHERE account_id = ? AND revision = ?')

  const getGoogle=db.prepare('SELECT account_id FROM google_identities WHERE subject=?')
  const insertGoogle=db.prepare('INSERT INTO google_identities VALUES (?,?,?)')
  const updateGoogle=db.prepare('UPDATE google_identities SET email=? WHERE subject=?')
  const walletAccount=db.prepare('SELECT account_id FROM wallet_identities WHERE address=?')
  const insertWallet=db.prepare('INSERT INTO wallet_identities VALUES (?,?)')
  const issueChallenge=db.prepare('INSERT INTO wallet_challenges(nonce,address,message,expires,link_binding) VALUES (?,?,?,?,?)')
  const pruneChallenges=db.prepare('DELETE FROM wallet_challenges WHERE expires<=?')
  const consumeChallenge=db.prepare('DELETE FROM wallet_challenges WHERE nonce=? RETURNING address,message,expires,link_binding')
  const challengeCount=db.prepare('SELECT count(*) AS n FROM wallet_challenges')
  const referenceAlerts=attachReferenceAlerts(db)
  const v3Alerts=attachV3Alerts(db,{allowProvisional,allowPine})
  const followNotifications=attachFollowNotifications(db),followOrders=attachFollowOrders(db)
  db.exec(`CREATE TABLE IF NOT EXISTS workspace_migrations (
    owner INTEGER NOT NULL REFERENCES accounts(id), id TEXT NOT NULL, revision INTEGER NOT NULL,
    digest TEXT NOT NULL, created INTEGER NOT NULL, backup TEXT NOT NULL, result TEXT NOT NULL,
    PRIMARY KEY(owner,id)
  ) STRICT; CREATE INDEX IF NOT EXISTS workspace_migrations_latest ON workspace_migrations(owner,revision DESC);`)
  db.exec(`CREATE TABLE IF NOT EXISTS workspace_migration_reports (owner INTEGER NOT NULL,id TEXT NOT NULL,plan TEXT NOT NULL,restoration TEXT,PRIMARY KEY(owner,id),FOREIGN KEY(owner,id) REFERENCES workspace_migrations(owner,id)) STRICT;`)
  const migrationReportRow=db.prepare('SELECT plan,restoration FROM workspace_migration_reports WHERE owner=? AND id=?')
  const reportFor=(owner,row)=>{const r=migrationReportRow.get(owner,row.id);return migrationReport(JSON.parse(row.result),r?JSON.parse(r.plan):null,r?.restoration?JSON.parse(r.restoration):null,row.created)}
  const latestMigration=db.prepare('SELECT id,revision,result,created FROM workspace_migrations WHERE owner=? ORDER BY revision DESC LIMIT 1')
  const priorMigration=db.prepare('SELECT digest,result FROM workspace_migrations WHERE owner=? AND id=?')

  return {
    recordHandoff: (account, at, nonce) => {const day=new Date(at).toISOString().slice(0,10);recordHandoff.run(account,day,at,nonce);return getHandoff.get(account,day)},
    growth,indicatorUsage,hlRateLimits,acquisition,
    referenceAlerts,
    v3Alerts,followNotifications,followOrders,
    migration(account){
      const row=getWorkspace.get(account)
      const last=latestMigration.get(account);return {revision:row?.revision??0,workspace:row?JSON.parse(row.json):null,migration:last?{id:last.id,revision:last.revision,rules:JSON.parse(last.result).rules,lists:JSON.parse(last.result).lists??[],report:reportFor(account,last)}:null}
    },
    finishMigrationReport(account,body){
      const last=latestMigration.get(account),current=getWorkspace.get(account)
      if(!last||last.id!==body.id||last.revision!==body.revision||current?.revision!==body.revision)throw Error('revision_conflict')
      const report=migrationReportRow.get(account,body.id)
      if(!report)throw Error('migration_report_unavailable')
      const value=JSON.stringify(body.failures)
      if(report.restoration!==null&&report.restoration!==value)throw Error('migration_report_conflict')
      if(report.restoration===null)db.prepare('UPDATE workspace_migration_reports SET restoration=? WHERE owner=? AND id=? AND restoration IS NULL').run(value,account,body.id)
      return reportFor(account,last)
    },
    replaceMigration(account,body,now,options){
      const digest=createHash('sha256').update(JSON.stringify(body)).digest('hex')
      db.exec('BEGIN IMMEDIATE')
      try{
        const prior=priorMigration.get(account,body.id)
        if(prior){if(prior.digest!==digest)throw Error('migration_id_conflict');db.exec('COMMIT');return JSON.parse(prior.result)}
        const row=getWorkspace.get(account),revision=row?.revision??0
        if(revision!==body.revision){db.exec('ROLLBACK');return {currentRevision:revision}}
        const old=row?JSON.parse(row.json):null
        // The trading journal is not an analysis setting; retain it and all historical evidence.
        const next={...body.workspace,...(old?.tradeJournal?{tradeJournal:old.tradeJournal}:{})}
        const json=workspaceJSON(next)
        const oldRules=v3Alerts.list(account).rules,oldLists=v3Alerts.lists(account),oldReference=referenceAlerts.list(account).rules
        const backup=JSON.stringify({workspace:old,rules:oldRules,lists:oldLists,referenceRules:oldReference})
        // Archive and retire the old rules. Old trigger evidence/notes/versions remain readable.
        for(const r of oldRules){v3Alerts.setEnabled(account,r.id,false,now);v3Alerts.telegram.cancelRule(r.id,true);db.prepare('DELETE FROM v3_external_rules WHERE owner=? AND rule_id=?').run(account,r.id);db.prepare("UPDATE v3_external_queue SET status='CANCELED' WHERE owner=? AND rule_id=? AND status='PENDING'").run(account,r.id)}
        db.prepare('DELETE FROM v3_rules WHERE owner=?').run(account)
        db.prepare('DELETE FROM v3_lists WHERE owner=?').run(account)
        for(const r of oldReference)referenceAlerts.cancel(account,r.id)
        const rules=[]
        for(const alert of body.alerts){
          const coins=alert.coins??[alert.coin];const r=v3Alerts.add(account,{rule:{evaluationMode:'confirmed',expression:alert.expression},coins,policy:alert.policy},now)
          if(body.enableAlerts){
            if(!options.monitoringAvailable)throw Error('crypto_monitoring_disabled')
            if(options.spotUnavailable&&coins.some(options.isSpotMarket))throw Error('spot_monitoring_source_unavailable')
            v3Alerts.setEnabled(account,r.id,true,now);r.enabled=1
          }
          rules.push({id:r.id,...(coins.length===1?{coin:coins[0]}:{coins}),enabled:!!r.enabled})
        }
        const lists=(body.scanners??[]).map(a=>({...v3Alerts.saveList(account,{revision:0,name:a.name,expression:a.expression,universe:{mode:'explicit',coins:a.coins}},now),name:a.name,coins:a.coins}))
        const saved=revision===0?createWorkspace.run(account,json):updateWorkspace.run(json,account,revision)
        if(saved.changes!==1)throw Error('revision_conflict')
        const result={id:body.id,revision:revision+1,workspace:next,rules,...(body.scanners?{lists}:{})}
        db.prepare('INSERT INTO workspace_migrations VALUES(?,?,?,?,?,?,?)').run(account,body.id,result.revision,digest,now,backup,JSON.stringify(result))
        if(body.report)db.prepare('INSERT INTO workspace_migration_reports(owner,id,plan,restoration) VALUES(?,?,?,NULL)').run(account,body.id,JSON.stringify(body.report))
        db.exec('COMMIT');return result
      }catch(e){db.exec('ROLLBACK');throw e}
    },
    close: () => db.close(),
    register: (username, salt, password) => {
      const result = insertAccount.run(username, salt, password, Date.now())
      return result.changes === 1 ? Number(result.lastInsertRowid) : null
    },
    account: username => getAccount.get(username),
    hasGoogle: account=>!!db.prepare('SELECT 1 FROM google_identities WHERE account_id=?').get(account),
    walletAccount(address,salt,disabledPassword){
      // Namespace is outside the legacy username grammar. The wallet mapping is unique
      // and never linked based on a claimed address or an existing username.
      db.exec('BEGIN IMMEDIATE')
      try{
        let id=walletAccount.get(address)?.account_id
        if(id===undefined){const r=insertAccount.run('wallet:'+address,salt,disabledPassword,Date.now());id=Number(r.lastInsertRowid);insertWallet.run(address,id)}
        db.exec('COMMIT');return Number(id)
      }catch(e){db.exec('ROLLBACK');throw e}
    },
    googleAccount(subject,username,email,salt,disabledPassword){
      db.exec('BEGIN IMMEDIATE')
      try{let id=getGoogle.get(subject)?.account_id; if(id===undefined){const r=insertAccount.run(username,salt,disabledPassword,Date.now());if(r.changes!==1)throw Error('google_account_conflict');id=Number(r.lastInsertRowid);insertGoogle.run(subject,id,email)}else updateGoogle.run(email,subject);db.exec('COMMIT');return Number(id)}catch(e){db.exec('ROLLBACK');throw e}
    },
    linkWallet(account,address,at){
      db.exec('BEGIN IMMEDIATE')
      try{const linked=walletAccount.get(address)?.account_id, current=db.prepare('SELECT address FROM wallet_identities WHERE account_id=?').get(account)?.address
        if((linked!==undefined&&linked!==account)||(current&&current!==address)){db.exec('ROLLBACK');return false}
        if(!current){insertWallet.run(address,account);growth.linked.run(account,at)}
        db.exec('COMMIT');return true
      }catch(e){db.exec('ROLLBACK');throw e}
    },
    issueWalletChallenge(nonce,address,message,expires,now,linkBinding=null){
      pruneChallenges.run(now)
      if(challengeCount.get().n>=4096)return false
      issueChallenge.run(nonce,address,message,expires,linkBinding);return true
    },
    consumeWalletChallenge(nonce){return consumeChallenge.get(nonce)},
    startSession: (token, account, now, ttl, method=null) => {
      expireSessions.run(now)
      insertSession.run(token, account, now + ttl, method)
    },
    session: (token, now) => getSession.get(token, now),
    endSession: token => deleteSession.run(token),
    workspace: account => {
      const row = getWorkspace.get(account)
      return row ? { revision: row.revision, workspace: JSON.parse(row.json) } : { revision: 0, workspace: null }
    },
    save: (account, revision, json) => {
      const result = revision === 0 ? createWorkspace.run(account, json) : updateWorkspace.run(json, account, revision)
      return result.changes === 1
        ? { revision: revision + 1 }
        : { currentRevision: getWorkspace.get(account)?.revision ?? 0 }
    },
  }
}

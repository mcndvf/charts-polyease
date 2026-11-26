import {attachIndicatorUsage} from './indicator-usage.mjs'
import {attachGrowth} from './growth.mjs'
import { closeSync, openSync } from 'node:fs'
import { attachV3Alerts } from '../v3/alerts.mjs'
import { attachReferenceAlerts } from './reference-alerts.mjs'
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
  const growth=attachGrowth(db),indicatorUsage=attachIndicatorUsage(db)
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
  return {
    recordHandoff: (account, at, nonce) => {const day=new Date(at).toISOString().slice(0,10);recordHandoff.run(account,day,at,nonce);return getHandoff.get(account,day)},
    growth,indicatorUsage,
    referenceAlerts,
    v3Alerts:attachV3Alerts(db,{allowProvisional,allowPine}),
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

import { closeSync, openSync } from 'node:fs'
import { attachReferenceAlerts } from './reference-alerts.mjs'
import { DatabaseSync } from 'node:sqlite'

export function openStore(path) {
  if (path !== ':memory:') closeSync(openSync(path, 'a', 0o600))
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS accounts (
      id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE, salt BLOB NOT NULL, password BLOB NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id), expires INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
    CREATE TABLE IF NOT EXISTS workspaces (
      account_id INTEGER PRIMARY KEY REFERENCES accounts(id), revision INTEGER NOT NULL, json TEXT NOT NULL
    ) STRICT;
  `)
  const insertAccount = db.prepare('INSERT INTO accounts (username, salt, password) VALUES (?, ?, ?) ON CONFLICT DO NOTHING')
  const getAccount = db.prepare('SELECT id, salt, password FROM accounts WHERE username = ?')
  const insertSession = db.prepare('INSERT INTO sessions VALUES (?, ?, ?)')
  const expireSessions = db.prepare('DELETE FROM sessions WHERE expires <= ?')
  const deleteSession = db.prepare('DELETE FROM sessions WHERE token = ?')
  const getSession = db.prepare(`
    SELECT accounts.id, accounts.username FROM sessions
    JOIN accounts ON accounts.id = sessions.account_id WHERE token = ? AND expires > ?
  `)
  const getWorkspace = db.prepare('SELECT revision, json FROM workspaces WHERE account_id = ?')
  const createWorkspace = db.prepare('INSERT INTO workspaces VALUES (?, 1, ?) ON CONFLICT DO NOTHING')
  const updateWorkspace = db.prepare('UPDATE workspaces SET revision = revision + 1, json = ? WHERE account_id = ? AND revision = ?')

  const referenceAlerts=attachReferenceAlerts(db)
  return {
    referenceAlerts,
    close: () => db.close(),
    register: (username, salt, password) => {
      const result = insertAccount.run(username, salt, password)
      return result.changes === 1 ? Number(result.lastInsertRowid) : null
    },
    account: username => getAccount.get(username),
    startSession: (token, account, now, ttl) => {
      expireSessions.run(now)
      insertSession.run(token, account, now + ttl)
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

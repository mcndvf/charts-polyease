// Minimal first-party conversion measurements. No IP, fingerprint, signature, wallet address or email in the event table.
export const browserEvents=new Set(['visit','exposure','click','connected','activated','referral_checked','referral_candidate','referral_claim','wallet_visit','hub_open','hub_tab_overview','hub_tab_trades','hub_tab_review','hub_preview','hub_error','trade_review','journal_save','journal_restore','exec_confirm_open','exec_ok','exec_fail','deeplink_open'])
export const accountEvents=new Set(['activated','referral_checked','referral_candidate','referral_claim','wallet_visit'])
export function growthContext(x){return x&&Object.keys(x).length===2&&/^[a-f0-9]{32}$/.test(x.visitor??'')&&['mobile','desktop'].includes(x.device)?x:null}
export function attachGrowth(db){
 db.exec(`CREATE TABLE IF NOT EXISTS growth_wallet_events(day TEXT NOT NULL,visitor TEXT NOT NULL,device TEXT NOT NULL,event TEXT NOT NULL,account_id INTEGER,account_key INTEGER NOT NULL,first_at INTEGER NOT NULL,PRIMARY KEY(day,visitor,device,event,account_key)) STRICT; CREATE INDEX IF NOT EXISTS growth_wallet_time ON growth_wallet_events(first_at); CREATE TABLE IF NOT EXISTS growth_wallet_links(account_id INTEGER PRIMARY KEY,linked_at INTEGER NOT NULL) STRICT;`)
 const add=db.prepare(`INSERT INTO growth_wallet_events VALUES (?,?,?,?,?,?,?) ON CONFLICT(day,visitor,device,event,account_key) DO UPDATE SET account_id=coalesce(growth_wallet_events.account_id,excluded.account_id)`)
 const prune=db.prepare('DELETE FROM growth_wallet_events WHERE first_at<?');let nextPrune=0
 return {record(context,event,account,at){if(!context)return; if(at>=nextPrune){prune.run(at-90*86400000);nextPrune=at+86400000}add.run(new Date(at).toISOString().slice(0,10),context.visitor,context.device,event,account??null,(accountEvents.has(event)||event==='wallet_login'||event==='google_wallet_link')?account??0:0,at)},linked:db.prepare('INSERT INTO growth_wallet_links VALUES (?,?) ON CONFLICT DO NOTHING')}
}

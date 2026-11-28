// Fixed event vocabulary; never record source, symbols, names or alert expressions.
import {enqueue} from '../usage-transport.mjs'
export function migrationUsage(id,event,{error='none',once=false}={}){
 enqueue({kind:'migration',id,event,trigger:'manual',error,mode:'none',version:'none'},once)
}

// Only categorical errors leave the browser. Never send exception text or identifiers.
export function migrationFailure(error,fallback='runtime'){
 if(['mapping_confirmation_required','unsupported_name','unsupported_period'].includes(error?.category))return error.category
 const code=error?.message
 if(error?.status===401||code==='sign_in_required')return 'sign_in_required'
 if(error?.status===403||code==='session_changed')return 'session_changed'
 if(error?.status===429||code==='rate_limited')return 'rate_limited'
 if(code==='revision_conflict'||code==='migration_id_conflict')return 'revision_conflict'
 if(code==='workspace_too_large'||error?.status===413)return 'workspace_capacity'
 if(code==='storage_failed'||error?.name==='QuotaExceededError'||error?.name==='SecurityError')return 'storage_failed'
 if(code==='crypto_monitoring_disabled'||code==='spot_monitoring_source_unavailable'||code==='private_pine_alert_unavailable')return 'monitoring_unavailable'
 if(typeof code==='string'&&/^(invalid_migration|invalid_workspace|invalid_migration_alert|invalid_migration_package|invalid_watchlist|watchlist_too_large|invalid_migration_layout|invalid_migration_pane)$/.test(code))return 'invalid_config'
 if(error?.name==='TimeoutError'||error?.name==='AbortError')return 'timeout'
 if(error instanceof TypeError||error?.status>=500)return 'network'
 return fallback
}

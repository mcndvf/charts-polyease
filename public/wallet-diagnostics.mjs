// Bounded, first-party funnel events only. Never include wallet addresses, signatures, URIs or exception text.
export const walletDiagnosticStages=['provider','sdk','pairing','accounts','challenge','signature','verify']
export const walletDiagnosticOutcomes=['start','ok','rejected','timeout','unavailable','rate_limited','network','invalid','error']
export const walletDiagnosticEvents=walletDiagnosticStages.flatMap(stage=>walletDiagnosticOutcomes.map(outcome=>'wallet_diag_'+stage+'_'+outcome))
export function walletDiagnosticReason(error){
 if(error?.code===4001||error?.message==='cancelled')return 'rejected'
 if(['TimeoutError','AbortError'].includes(error?.name))return 'timeout'
 if(error?.status===429)return 'rate_limited'
 if(error instanceof TypeError||error?.status>=500)return 'network'
 if(error?.message==='wallet_unavailable')return 'unavailable'
 if(['invalid_wallet','wallet_account_changed','wallet_auth_failed','wallet_already_linked','session_changed'].includes(error?.message)||[400,401,403,409].includes(error?.status))return 'invalid'
 return 'error'
}
export function walletLoginTrace(record){
 let current=null
 const emit=outcome=>{if(current)try{record('wallet_diag_'+current+'_'+outcome)}catch{}}
 return {
  stage(next){if(!walletDiagnosticStages.includes(next)||current===next)return;emit('ok');current=next;emit('start')},
  complete(){emit('ok');current=null},
  fail(error){emit(walletDiagnosticReason(error));current=null}
 }
}

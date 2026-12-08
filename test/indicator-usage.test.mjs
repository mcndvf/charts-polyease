import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {attachIndicatorUsage,validUsage} from '../services/accounts/indicator-usage.mjs'
import {pineKind,usageError} from '../public/indicator-usage.mjs'
test('aggregate events, isolate tests and automatic refresh, prune after 90 days',()=>{
 const db=new DatabaseSync(':memory:'),store=attachIndicatorUsage(db),now=Date.UTC(2026,10,26)
 const event={kind:'pine_custom',id:'b'.repeat(32),event:'success',trigger:'manual',error:'none',mode:'indicator',version:'6',count:2}
 const body={visitor:'a'.repeat(32),device:'mobile',locale:'ja',test:false,events:[event]}
 assert.ok(validUsage(body));store.record(body,null,now);store.record(body,3,now+1)
 store.record({...body,test:true},null,now+2)
 store.record({...body,events:[{...event,trigger:'auto'}]},null,now+3)
 const rows=db.prepare('select count,account_id,trigger,is_test from indicator_usage_daily order by is_test,trigger').all()
 assert.equal(rows.length,3);assert.equal(rows[1].count,4);assert.equal(rows[1].account_id,3)
 store.record(body,null,now+91*86400000);assert.equal(db.prepare('select count(*) n from indicator_usage_daily').get().n,1)
 db.close()
})
test('classify examples and errors without transmitting private text',()=>{
 assert.equal(pineKind('//@version=6\nindicator("Workspace SMA")\nplot(ta.sma(close, 20))'),'pine_example')
 assert.equal(pineKind('//@version=6\nindicator("Private")\nplot(close*2)'),'pine_custom')
 assert.equal(usageError('secret function unsupported'),'unsupported')
 assert.equal(usageError('private details','timed out'),'timeout')
})

test('explicit grid failures retain the cause category without collecting raw messages',()=>{
 assert.equal(usageError('Explicit tickSize required for Resin symbol price grid'),'missing_metadata')
 assert.equal(usageError('Explicit tickSize required for Resin historical strategies'),'missing_metadata')
 assert.equal(usageError('Resin candidate requires a reciprocal-integer tick grid'),'missing_metadata')
 assert.equal(usageError('Resin candidate: symbol grid builtins are not enabled'),'unsupported')
 assert.equal(usageError('Unsupported Resin price grid in observed or external contexts'),'unsupported')
 assert.equal(usageError('unclassified unexpected runtime exception'),'runtime')
})
test('migration usage accepts only fixed vocabulary and never private identifiers or source',()=>{
 const event={kind:'migration',id:'pine',event:'failure',trigger:'manual',error:'missing_history',mode:'none',version:'none',count:1}
 const body={visitor:'a'.repeat(32),device:'desktop',locale:'en',test:false,events:[event]}
 assert.ok(validUsage(body))
 assert.equal(validUsage({...body,events:[{...event,id:'private script'}]}),false)
 assert.equal(validUsage({...body,events:[{...event,source:'secret'}]}),false)
 assert.equal(validUsage({...body,events:[{...event,error:'raw private error'}]}),false)
 assert.equal(validUsage({...body,events:[{...event,event:'success'}]}),false)
})

test('migration outcome telemetry distinguishes full, partial, failure and cancellation without user contents',()=>{
 const event={kind:'migration',id:'outcome_full',event:'success',trigger:'manual',error:'none',mode:'none',version:'none',count:1}
 const body={visitor:'a'.repeat(32),device:'desktop',locale:'en',test:false,events:[event]}
 for(const [id,e,error] of [['outcome_full','success','none'],['outcome_partial','success','none'],['outcome_failed','failure','missing_market'],['outcome_cancelled','save','none']])assert.ok(validUsage({...body,events:[{...event,id,event:e,error}]}))
 assert.equal(validUsage({...body,events:[{...event,id:'outcome_partial',event:'failure',error:'runtime'}]}),false)
 assert.equal(validUsage({...body,events:[{...event,id:'outcome_failed',error:'none'}]}),false)
})

test('workspace migration telemetry admits categorical stage events, rejects private details and correctly classifies exceptions',async()=>{
 const {migrationFailure}=await import('../public/migrate/usage.mjs')
 const base={kind:'migration',id:'submit',event:'failure',trigger:'manual',error:'revision_conflict',mode:'none',version:'none',count:1}
 const body={visitor:'a'.repeat(32),device:'desktop',locale:'en',test:false,events:[]}
 for(const [id,event,error] of [['entry','open','none'],['login_gate','open','none'],['login_ready','success','none'],['input_manual','import','none'],['input_package','import','none'],['input_file','failure','invalid_file'],['market_check','failure','unsupported_market'],['preview','attempt','none'],['preview','success','none'],['confirm_partial','open','none'],['submit','failure','revision_conflict'],['cloud_ack','success','none'],['apply','success','none'],['render_pine','failure','render_missing'],['restore_full','success','none'],['restore_partial','success','none'],['restore_failed','failure','storage_failed'],['reopen','success','none']])assert.ok(validUsage({...body,events:[{...base,id,event,error}]}),id)
 assert.equal(validUsage({...body,events:[{...base,error:'private data'}]}),false)
 assert.equal(validUsage({...body,events:[{...base,source:'private data'}]}),false)
 for(const [error,category] of [[Object.assign(Error('private details'),{status:429}),'rate_limited'],[Error('revision_conflict'),'revision_conflict'],[Object.assign(Error('private details'),{name:'QuotaExceededError'}),'storage_failed'],[Error('private script and wallet'),'runtime']])assert.equal(migrationFailure(error),category)
})


test('migration recovery classifications are accepted without private inputs',()=>{
 const base={kind:'migration',id:'preview',event:'failure',trigger:'manual',mode:'none',version:'none',count:1}
 const body={visitor:'a'.repeat(32),device:'desktop',locale:'en',test:false}
 for(const error of ['invalid_symbol','ambiguous_market','catalog_unavailable','provider_setup_required','unsupported_market','missing_market'])assert.ok(validUsage({...body,events:[{...base,error}]}),error)
})

test('Pine failure diagnostics retain fixed reasons, receipt times and counts, not private error text',async()=>{
 const {failureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const db=new DatabaseSync(':memory:'),store=attachIndicatorUsage(db),now=Date.UTC(2026,10,28)
 const event={kind:'pine_custom',id:'b'.repeat(32),event:'failure',trigger:'manual',error:'missing_metadata',mode:'resin-history',version:'6',count:2,diagnostic:failureDiagnostic('Explicit tickSize required for private wallet secret',{stage:'run',surface:'workspace'})}
 const body={visitor:'a'.repeat(32),device:'mobile',locale:'zh-Hans',test:false,events:[event]}
 assert.deepEqual(event.diagnostic,{reason:'tick_size_required',stage:'run',surface:'workspace'})
 assert.equal(validUsage(body),true)
 for(const diagnostic of [{...event.diagnostic,raw:'private'},{...event.diagnostic,reason:'private secret'},{...event.diagnostic,stage:'private'}])assert.equal(validUsage({...body,events:[{...event,diagnostic}]}),false)
 assert.equal(validUsage({...body,events:[{...event,event:'success',error:'none'}]}),false)
 assert.equal(validUsage({...body,events:[{...event,kind:'migration',id:'pine',mode:'none',version:'none'}]}),false)
 store.record(body,null,now);store.record({...body,test:true},3,now+1)
 const rows=db.prepare('select at,is_test,reason,stage,surface,count from pine_failure_diagnostics order by at').all()
 assert.equal(rows.length,2);assert.equal(rows[0].at,now);assert.equal(rows[0].count,2);assert.equal(rows[1].is_test,1)
 assert.equal(JSON.stringify(rows).includes('private'),false)
 assert.equal(failureDiagnostic('arbitrary private script string',{stage:'run',surface:'lab'}).reason,'unclassified')
 assert.equal(failureDiagnostic('private',{stage:'load',execution:'timed out'}).reason,'worker_load_timeout')
 assert.equal(failureDiagnostic('invalid or discontinuous OHLCV',{stage:'data'}).reason,'history_gap')
 const {diagnostic,...legacy}=event;assert.ok(validUsage({...body,events:[legacy]}))
 store.record({...body,events:[legacy]},null,now+91*86400000)
 assert.equal(db.prepare('select count(*) n from pine_failure_diagnostics').get().n,0)
 db.close()
})

test('Pine preflight failures carry fixed reasons and character errors count as syntax',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const {pineSourceProblem,pineErrorKind}=await import('../public/pine/ux.mjs')
 const cases=[['plot(close)','no_declaration'],['study("x")\nplot(close)','legacy_study'],['//@version=4\nindicator("x")','legacy_version'],['indicator("x")\nplot(close)','missing_version'],['//@version=5\nlibrary("x")','library'],['//@version=5\nstrategy("x")','strategy_mode'],['//@version=5\nindicator("x")\nplot(close)\nExpand (12 lines)','folded_copy']]
 for(const [source,reason] of cases){
  const p=pineSourceProblem(source,'indicator')
  assert.equal(p.reason,reason,source)
  const d=failureDiagnostic(p.message,{stage:'preflight',surface:'workspace',category:p.kind,preflight:p.reason})
  assert.deepEqual(d,{reason:'preflight_'+reason,stage:'preflight',surface:'workspace'});assert.ok(validFailureDiagnostic(d))
 }
 assert.equal(pineSourceProblem('//@version=5\nindicator("x")','strategy').reason,'indicator_mode')
 assert.equal(failureDiagnostic('x',{stage:'preflight',preflight:'private text'}).reason,'preflight_other')
 assert.equal(failureDiagnostic('Missing verified market context: X',{stage:'preflight'}).reason,'context_market_missing')
 assert.equal(pineErrorKind('Unexpected character: “ at 4:11'),'syntax')
 assert.equal(failureDiagnostic('Unexpected character: “ at 4:11',{stage:'run'}).reason,'syntax_unexpected_character')
})

test('engine messages map to catalog codes; Resin parser messages are syntax and never unclassified',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const {engineMessages}=await import('../public/pine/engine-messages.mjs')
 const {pineErrorKind}=await import('../public/pine/ux.mjs')
 const code=Object.entries(engineMessages).find(([,t])=>t==='Historical alert event limit')?.[0]
 assert.ok(code);assert.deepEqual(failureDiagnostic('Historical alert event limit',{stage:'run',surface:'lab'}),{reason:code,stage:'run',surface:'lab'})
 const prefix=Object.entries(engineMessages).find(([,t])=>t==='Missing exact lower context:…')?.[0]
 assert.equal(failureDiagnostic('Missing exact lower context: PRIVATE:MARKET 5',{stage:'run'}).reason,prefix)
 assert.ok(validFailureDiagnostic({reason:code,stage:'run',surface:'lab'}))
 assert.equal(validFailureDiagnostic({reason:'e_00000000',stage:'run',surface:'lab'}),false)
 for(const [m,kind,reason] of [["expected an indented block under this header, got IF 'x' (L9:2)",'syntax','syntax_indentation'],["unexpected ASSIGN '=' after the end of a statement (L3:1)",'syntax','syntax_unexpected_assignment'],["unknown argument name for 'input()': 'options' (L7:50)",'syntax','syntax_unknown_argument'],['Literal argument required','unsupported','standard_literal_required'],['Unsupported strategy declaration','unsupported','standard_declaration'],['Pine v5 or v6 required','version','version_header'],["'ta.x' call is only supported at script top-level statement position",'unsupported','resin_semantics_unsupported']]){
  assert.equal(pineErrorKind(m),kind,m);assert.equal(failureDiagnostic(m,{stage:'run'}).reason,reason,m)
 }
})


test('Pine token diagnostics distinguish fixed parser shapes and preserve legacy codes without raw source',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const db=new DatabaseSync(':memory:'),store=attachIndicatorUsage(db),now=Date.UTC(2026,11,1)
 const cases=[
  ['unexpected token NEWLINE (\\n) (L5:9)','syntax_unexpected_newline'],
  ['unexpected token ANNOTATION (//@variable PRIVATE) (L5:1)','syntax_unexpected_annotation'],
  ['expected RPAREN to close call arguments, got ASSIGN (=) (L4:14)','syntax_keyword_argument'],
  ['expected RPAREN to close parenthesized expression, got EOF () (L4:1)','syntax_unclosed_parenthesis'],
  ["unexpected ASSIGN '=' after the end of a statement (L3:1)",'syntax_unexpected_assignment'],
  ['unexpected token RPAREN ()) (L3:12)','syntax_unexpected_token'],
  ['expected RBRACKET to close index expression, got RPAREN ()) (L3:13)','syntax_unexpected_token'],
 ]
 const base={kind:'pine_custom',id:'b'.repeat(32),event:'failure',trigger:'manual',error:'syntax',mode:'resin-history',version:'5',count:1}
 for(const [i,[message,reason]] of cases.entries()){
  const diagnostic=failureDiagnostic(message,{stage:'run',surface:'workspace'})
  assert.deepEqual(diagnostic,{reason,stage:'run',surface:'workspace'})
  const body={visitor:'a'.repeat(32),device:'desktop',locale:'tr',test:true,events:[{...base,diagnostic}]}
  assert.ok(validFailureDiagnostic(diagnostic));assert.ok(validUsage(body))
  assert.equal(validUsage({...body,events:[{...base,diagnostic:{...diagnostic,raw:message}}]}),false)
  store.record(body,null,now+i)
 }
 assert.deepEqual(db.prepare('SELECT reason FROM pine_failure_diagnostics ORDER BY at').all().map(x=>x.reason),cases.map(x=>x[1]))
 assert.ok(validFailureDiagnostic({reason:'syntax_unexpected_token',stage:'run',surface:'workspace'}))
 db.close()
})

test('usage transport serializes batches, honors shared 429 cooldown and retries only explicit rejection',async()=>{
 const {createUsageSender}=await import('../public/usage-transport.mjs')
 let clock=1000,status=429,calls=[],tasks=[],stored=null
 const storage={getItem:()=>stored,setItem:(_,v)=>{stored=v}}
 const send=createUsageSender({storage,now:()=>clock,schedule:(fn,ms)=>{const task={fn,ms};tasks.push(task);return task},cancel:()=>{},fetcher:async(_,o)=>{calls.push(JSON.parse(o.body));if(status==='network')throw Error('ambiguous');return new Response('{}',{status,headers:{'Retry-After':'5'}})}})
 const settle=()=>new Promise(r=>setImmediate(r))
 send.enqueue({events:[{count:7}]});send.enqueue({events:[{count:3}]});await settle()
 assert.equal(calls.length,1);assert.equal(send.pending,2);assert.equal(tasks[0].ms,5000)
 send.enqueue({events:[{count:1}]});await settle();assert.equal(calls.length,1)
 const reload=createUsageSender({storage,now:()=>clock,schedule:(fn,ms)=>{tasks.push({fn,ms});return fn},fetcher:async()=>{throw Error('should not send during cooldown')}})
 reload.enqueue({events:[{count:4}]});assert.equal(reload.pending,1)
 clock+=5000;status=200;tasks.shift().fn();await settle()
 assert.deepEqual(calls.map(x=>x.events[0].count),[7,7]);assert.equal(send.pending,2)
 while(send.pending){const i=tasks.findIndex(x=>x.ms===0);assert.ok(i>=0);tasks.splice(i,1)[0].fn();await settle()}
 assert.deepEqual(calls.map(x=>x.events[0].count),[7,7,3,1])
 status='network';send.enqueue({events:[{count:9}]});await settle();assert.equal(send.pending,0)
})

test('unexpected string tokens including multiline errors retain a fixed reason without exposing the literal',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 for(const raw of ["unexpected STRING 'PRIVATE\nTEXT' after the end of a statement (L3:5)",'expected RPAREN to close call arguments, got STRING (PRIVATE) (L3:21)','unexpected token STRING (PRIVATE) (L3:5)']){
  const d=failureDiagnostic(raw,{stage:'run',surface:'workspace'})
  assert.deepEqual(d,{reason:'syntax_unexpected_string',stage:'run',surface:'workspace'});assert.ok(validFailureDiagnostic(d))
 }
})

test('Pine data transport failures get fixed diagnostic codes without raw messages',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 for(const [message,reason] of [
  ['HTTP 429','history_rate_limited'],
  ['Financial data HTTP 503','history_http_unavailable'],
  ['HTTP 403','history_http_rejected'],
  ['Failed to fetch','history_network_failure'],
  ['invalid_info_response','history_response_invalid'],
  ['Pine history session changed','history_session_changed']
 ]){
  const diagnostic=failureDiagnostic(Error(message),{stage:'data'})
  assert.deepEqual(diagnostic,{reason,stage:'data',surface:'workspace'})
  assert.ok(validFailureDiagnostic(diagnostic))
  assert.equal(usageError(Error(message),undefined,'data'),'data')
 }
 assert.equal(failureDiagnostic('HTTP 429',{stage:'run'}).reason,'unclassified')
 assert.equal(failureDiagnostic('private unknown error',{stage:'data'}).reason,'unclassified')
 assert.equal(failureDiagnostic('The operation timed out',{stage:'data'}).reason,'history_data_timeout')
})

test('assignment diagnostics distinguish declaration, reassignment and compound operators',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const {pineErrorHelp}=await import('../public/pine/ux.mjs')
 for(const [message,reason] of [
  ["unexpected ASSIGN '=' after the end of a statement (L4:1)",'syntax_unexpected_assignment'],
  ["unexpected WALRUS ':=' after the end of a statement (L4:1)",'syntax_unexpected_reassignment'],
  ["unexpected PLUS_ASSIGN '+=' after the end of a statement (L4:1)",'syntax_unexpected_compound_assignment']
 ]){
  const diagnostic=failureDiagnostic(message,{stage:'run'})
  assert.equal(diagnostic.reason,reason);assert.ok(validFailureDiagnostic(diagnostic))
  assert.equal(usageError(message,undefined,'run'),'syntax')
  assert.match(pineErrorHelp(message),/array\.set\(\)/)
 }
})

test('script-requested runtime halts cannot be reclassified by arbitrary user message contents',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 const {pineErrorHelp}=await import('../public/pine/ux.mjs')
 for(const message of ['wrong timeframe','unsupported syntax','missing library source','dataset size limit','timeout','unexpected token ASSIGN']){
  const raw='PineScript runtime error: '+message
  const d=failureDiagnostic(raw,{stage:'run'})
  assert.deepEqual(d,{reason:'runtime_script_error',stage:'run',surface:'workspace'})
  assert.ok(validFailureDiagnostic(d))
  assert.equal(usageError(raw,undefined,'run'),'runtime')
  assert.match(pineErrorHelp(raw),/runtime\.error\(\)/)
 }
 const tuple='tuple destructure arity mismatch: 2 targets, function returns 3 (L4:1)'
 assert.equal(failureDiagnostic(tuple,{stage:'run'}).reason,'syntax_tuple_arity')
 assert.equal(usageError(tuple,undefined,'run'),'syntax')
})

test('Pine worker dataset reasons remain distinct and generic keyword error is not a financial dependency diagnostic',async()=>{
 const {failureDiagnostic,validFailureDiagnostic}=await import('../public/pine/failure-diagnostics.mjs')
 for(const [error,reason] of [['Unsupported Pine dataset timeframe','dataset_worker_timeframe'],['Pine dataset has no candle rows','dataset_rows_missing'],['Pine dataset row count exceeds limit','dataset_row_count']]){
  const d=failureDiagnostic(error,{stage:'data'})
  assert.deepEqual(d,{reason,stage:'data',surface:'workspace'})
  assert.ok(validFailureDiagnostic(d))
 }
 assert.equal(failureDiagnostic("keyword arguments ('condition=...') are only supported in 'request.financial(...)' calls",{stage:'run'}).reason,'resin_keyword_arguments')
})

test('all telemetry endpoints share paced cross-tab admission and a single 429 deadline; pagehide cannot drain the queue',async()=>{
 const {createTelemetryGate,createUsageSender}=await import('../public/usage-transport.mjs');let clock=1000,stored=new Map(),serial=Promise.resolve(),tasks=[],calls=[],status=429
 const storage={getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},locks={request:(k,fn)=>{const job=serial.then(fn);serial=job.catch(()=>{});return job}}
 const settle=()=>new Promise(r=>setImmediate(r)),opts={storage,locks,now:()=>clock,gapMs:2000},a=createTelemetryGate(opts),b=createTelemetryGate(opts)
 const sender=(path,gate)=>createUsageSender({storage,gate,path,key:path,now:()=>clock,schedule:(fn,ms)=>{const t={fn,at:clock+ms};tasks.push(t);return t},cancel:t=>{tasks=tasks.filter(x=>x!==t)},fetcher:async(url,o)=>{calls.push({url,at:clock,binding:o.headers['X-Charts-Session']});return new Response('{}',{status,headers:{'Retry-After':'10'}})}})
 const x=sender('/account/api/indicator-usage',a),y=sender('/account/api/growth-event',b)
 x.enqueue({events:[1]});y.enqueue({events:[2]},{headers:{'X-Charts-Session':'bound'}});y.enqueue({events:[3]});await settle();assert.equal(calls.length,1);assert.equal(b.deadline(),11000)
 y.pagehide();await settle();assert.equal(calls.length,1);assert.equal(y.pending,2)
 status=200;clock=11000;const ready=tasks.filter(t=>t.at<=clock);tasks=tasks.filter(t=>t.at>clock);ready.forEach(t=>t.fn());y.pagehide();await settle();assert.equal(calls.length,2)
 clock=13000;const due=tasks.filter(t=>t.at<=clock);tasks=tasks.filter(t=>t.at>clock);due.forEach(t=>t.fn());y.pagehide();await settle();assert.equal(calls.length,3);assert.ok(calls[1].at-calls[0].at>=10000);assert.ok(calls[2].at-calls[1].at>=2000)
 assert.ok(calls.some(c=>c.url==='/account/api/growth-event'&&c.binding==='bound'))
})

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

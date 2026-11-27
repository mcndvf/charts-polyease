import test from 'node:test'
import assert from 'node:assert/strict'
import {telegramRuleMessage} from '../services/v3/telegram-message.mjs'
import {LOCALES} from '../public/i18n/locales.mjs'
const id='00000000-0000-4000-8000-000000000001',t=1795799999999
const price={op:'gte',left:{kind:'close',period:'1m'},right:{kind:'constant',value:.09}}
const leaf={op:'gte',left:{value:.097438},right:{value:.09},hit:true}
const event=(expression=price,evidence=leaf,mode='confirmed')=>({rule:{expression},evaluation:{hit:true,evaluationMode:mode,time:t,evidence}})
test('all 17 locales carry the observed price, threshold, period and frozen event link',()=>{
 const messages=LOCALES.map(l=>telegramRuleMessage(event(),l,id,'INIT'))
 assert.equal(new Set(messages.map(m=>m.title)).size,17)
 assert.equal(new Set(messages.map(m=>m.body)).size,17)
 for(const m of messages){assert.match(m.title,/INIT/);assert.match(m.body,/0[.,]097438/);assert.match(m.body,/0[.,]09/);assert.match(m.body,/1m/);assert.ok(m.body.endsWith(m.url));assert.ok(m.title.length+m.body.length<3900)}
 assert.match(messages[0].title,/Perpetual/);assert.match(messages[0].body,/Close ≥ 0.09/)
 assert.match(telegramRuleMessage(event(),'zh-Hans',id,'INIT').body,/实际: 0.097438/)
})
test('funding percent and compound condition evidence',()=>{
 const funding={op:'lt',left:{kind:'funding',maxAge:300000},right:{kind:'constant',value:0}}
 const f={op:'lt',left:{value:-.0001},right:{value:0},hit:true}
 const m=telegramRuleMessage(event(funding,f),'en',id,'BTC')
 assert.match(m.body,/Funding rate < 0%/);assert.match(m.body,/-0.01%/);assert.doesNotMatch(m.body,/Closed candle/)
 const c=telegramRuleMessage(event({op:'or',children:[price,funding]},{op:'or',children:[{...leaf,hit:false},f],hit:true}),'en',id,'BTC')
 assert.match(c.body,/Any · ✓ Matched/);assert.match(c.body,/Not matched/);assert.match(c.body,/Funding rate/)
})
test('Pine title and period, provisional observation, bounded message',()=>{
 const p=telegramRuleMessage(event({op:'pineAlert',title:'My signal',period:'5m',source:'fixture script'},{hit:true}),'en',id,'BTC');assert.match(p.body,/Pine · My signal · 5m/);assert.doesNotMatch(p.body,/fixture script/)
 assert.match(telegramRuleMessage(event(price,leaf,'provisional'),'en',id,'BTC').body,/Forming candle/)
 const complex=telegramRuleMessage(event({op:'and',children:Array.from({length:30},()=>({...price,left:{kind:'indicator',name:'EMA',params:[50],period:'1m',field:'p0'},right:{kind:'constant',value:100,unit:'X'.repeat(100)}}))},{hit:true,children:Array(30).fill(leaf)}),'de',id,'BTC')
 assert.ok(complex.body.length<3400);assert.ok(complex.body.endsWith(complex.url))
})

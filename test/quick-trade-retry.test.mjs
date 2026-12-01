import test from 'node:test'
import assert from 'node:assert/strict'
import {capacityRetryDelay} from '../public/quick-trade.mjs'

test('capacity reads honor HTTP 429 Retry-After without a rapid repeat',()=>{
 const now=1_000_000
 assert.equal(capacityRetryDelay({status:429,retryAfter:'60'},now),60_000)
 assert.equal(capacityRetryDelay({status:429,retryAfter:new Date(now+90_000).toUTCString()},now),90_000)
 assert.equal(capacityRetryDelay({status:429},now),60_000)
 assert.equal(capacityRetryDelay({status:429,retryAfter:null},now),60_000)
 assert.equal(capacityRetryDelay({status:429,retryAfter:''},now),60_000)
 assert.equal(capacityRetryDelay({status:503,retryAfter:'60'},now),0)
})

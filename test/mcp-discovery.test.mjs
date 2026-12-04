import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
test('well-known MCP server cards mirror the registry server.json',()=>{
 const server=JSON.parse(read('services/mcp/server.json'))
 for(const p of ['public/.well-known/mcp.json','public/.well-known/mcp/server-card.json']){
  const card=JSON.parse(read(p))
  for(const k of ['name','version','remotes','title'])assert.deepEqual(card[k],server[k],p+' '+k)
 }
 assert.match(read('public/llms.txt'),/\.well-known\/mcp\.json/)
})

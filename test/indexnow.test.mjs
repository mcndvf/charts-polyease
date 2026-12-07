import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {sitemapEntries,pending,keyFile} from '../tools/indexnow.mjs'

test('IndexNow submits only own sitemap URLs that are new or changed',()=>{
 const xml='<urlset><url><loc>https://chats.polyease.app/</loc><lastmod>2026-12-07</lastmod></url><url><loc>https://chats.polyease.app/en/</loc></url><url><loc>https://other.example/</loc></url></urlset>'
 const e=sitemapEntries(xml)
 assert.deepEqual(e.map(x=>x.loc),['https://chats.polyease.app/','https://chats.polyease.app/en/'])
 assert.equal(pending(e,{}).length,2)
 assert.deepEqual(pending(e,{'https://chats.polyease.app/':'2026-12-07','https://chats.polyease.app/en/':'listed'}),[])
 assert.equal(pending(e,{'https://chats.polyease.app/':'2026-12-01','https://chats.polyease.app/en/':'listed'}).length,1)
 assert.equal(pending(e,{'https://chats.polyease.app/':'2026-12-07','https://chats.polyease.app/en/':'listed'},true).length,2)
})

test('the published IndexNow key file matches its name and the live sitemap parses',async()=>{
 const key=await keyFile()
 assert.match(key,/^[0-9a-f]{32}$/)
 const entries=sitemapEntries(await readFile(new URL('../public/sitemap.xml',import.meta.url),'utf8'))
 assert.ok(entries.length>20)
 assert.ok(entries.every(e=>!/\/(account|gateway|api)\//.test(e.loc)))
})

import {LOCALES,LEGACY_LOCALES} from '../public/i18n/locales.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,access} from 'node:fs/promises'
import {startAccounts} from '../services/accounts/server.mjs'

const retired=['alpha/index.html','research/index.html','chain/index.html','chain/joint.html','wallets/index.html','wallet-positions/index.html','archive/index.html']
const scripts=['alpha/app.mjs','research/app.mjs','chain/app.mjs','chain/joint-ui.mjs','wallets/app.mjs','wallet-positions/app.mjs','archive/app.mjs']
test('Mac mini dependent pages are outside the public web root and absent from navigation',async()=>{
 const home=await readFile(new URL('../public/index.html',import.meta.url),'utf8')
 for(const file of [...retired,...scripts]){
  await assert.rejects(access(new URL('../public/'+file,import.meta.url)),{code:'ENOENT'})
  await access(new URL('../local-only/pages/'+file,import.meta.url))
 }
 for(const name of ['alpha','research','chain','wallets','wallet-positions','archive'])assert.ok(!new RegExp('<a\\s[^>]*href="/'+name+'/').test(home))
 for(const file of ['pro/index.html','markets/index.html','fundamentals/index.html','portfolio/index.html','ai/index.html','local-trade-history.mjs','archive/engine.mjs'])await access(new URL('../public/'+file,import.meta.url))
 assert.ok(home.includes('id="connect"')&&home.includes('id="connection-dialog"'))
 assert.ok(!home.includes('id="account-link"'))
})
test('account service cannot serve retired pages or their archived source, and preserves public workspace service',async t=>{
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 t.after(()=>new Promise(r=>server.close(r)))
 for(const file of [...retired,...scripts]){
  assert.equal((await fetch(origin+'/'+file)).status,404)
  assert.equal((await fetch(origin+'/local-only/pages/'+file)).status,404)
 }
 for(const url of ['/alpha/','/research/','/chain/','/wallets/','/wallet-positions/','/archive/'])assert.equal((await fetch(origin+url)).status,404)
 for(const url of ['/','/account/','/account/wallet.mjs','/account/api/wallet-config','/archive/engine.mjs'])assert.equal((await fetch(origin+url)).status,200)
})

test('browser-served wallet module resolves every public locale dependency',async t=>{
 const {server,origin}=await startAccounts({port:0,database:':memory:',production:false})
 t.after(()=>new Promise(r=>server.close(r)))
 const walletURL=origin+'/account/wallet.mjs'
 const wallet=await(await fetch(walletURL)).text()
 const dependency=wallet.match(/from ['"]([^'"]*i18n\/runtime\.mjs)['"]/)[1]
 const runtimeURL=new URL(dependency,walletURL)
 assert.equal(runtimeURL.pathname,'/i18n/runtime.mjs')
 for(const url of [runtimeURL,new URL('./catalog.mjs',runtimeURL),new URL('./locales.mjs',runtimeURL),...LOCALES.filter(l=>!LEGACY_LOCALES.includes(l)).map(l=>new URL('./locales/'+l+'.mjs',runtimeURL))]){
  const response=await fetch(url);assert.equal(response.status,200,url.href);assert.match(response.headers.get('content-type'),/javascript/)
 }
 for(const l of LOCALES)assert.equal((await fetch(origin+'/?app-lang='+l)).status,200,l)
 assert.equal((await fetch(origin+'/public/i18n/runtime.mjs')).status,404)
})

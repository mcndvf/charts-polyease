import test from 'node:test'
import assert from 'node:assert/strict'
import {parseWalletInput,positionsFromStates,marketsFromFills,lookupWallet} from '../public/wallet-lookup.mjs'
import {shouldShowIntro} from '../public/first-visit.mjs'
import {firstVisitText,firstVisitKeys,FIRST_VISIT_LOCALES} from '../public/first-visit-copy.mjs'
import {LOCALES} from '../public/i18n/locales.mjs'

const A='0x'+'ab'.repeat(20)
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}}

test('wallet input accepts a bare address or one inside an explorer URL',()=>{
 assert.equal(parseWalletInput(' '+A.toUpperCase().replace('0X','0x')+' '),A)
 assert.equal(parseWalletInput('https://app.hyperliquid.xyz/explorer/address/'+A),A)
 assert.equal(parseWalletInput('0x1234'),null)
 assert.equal(parseWalletInput(A+'ff'),null)
})

test('positions across main and HIP-3 venues open position research, largest first',async()=>{
 const calls=[]
 const read=async body=>{calls.push(body)
  if(body.type==='perpDexs')return [null,{name:'xyz'}]
  if(body.type==='clearinghouseState'&&!body.dex)return {assetPositions:[{position:{coin:'BTC',szi:'0.5',positionValue:'50000'}},{position:{coin:'ETH',szi:'-2',positionValue:'7000'}}]}
  if(body.type==='clearinghouseState'&&body.dex==='xyz')return {assetPositions:[{position:{coin:'xyz:TSLA',szi:'10',positionValue:'90000'}}]}
  throw Error('unexpected')}
 const r=await lookupWallet(A,read)
 assert.equal(r.kind,'positions');assert.deepEqual(r.markets,['xyz:TSLA','BTC','ETH'])
 assert.equal(r.link,'/?research_wallet='+A+'&research_positions=xyz%3ATSLA%2CBTC%2CETH')
 assert.ok(calls.every(c=>c.type!=='userFillsByTime'))
})

test('without positions the recent perp fills decide the markets; spot is ignored',async()=>{
 const read=async body=>body.type==='perpDexs'?[null]:body.type==='clearinghouseState'?{assetPositions:[]}:[{coin:'SOL',px:'100',sz:'5'},{coin:'@107',px:'1',sz:'9999'},{coin:'BTC',px:'90000',sz:'0.01'},{coin:'SOL',px:'100',sz:'5'}]
 const r=await lookupWallet(A,read,Date.parse('2026-12-04T00:00:00Z'))
 assert.equal(r.kind,'fills');assert.deepEqual(r.markets,['SOL','BTC'])
 const empty=await lookupWallet(A,async b=>b.type==='perpDexs'?[null]:b.type==='clearinghouseState'?{assetPositions:[]}:[])
 assert.deepEqual(empty,{kind:'empty',markets:[],link:null})
 await assert.rejects(lookupWallet(A,async()=>{throw Error('down')}),/unavailable/)
 await assert.rejects(lookupWallet('0x12',async()=>[]),/invalid_address/)
})

test('helpers ignore malformed rows',()=>{
 assert.deepEqual(positionsFromStates([null,{assetPositions:[{},{position:{coin:5}}]}]),[])
 assert.deepEqual(marketsFromFills([{coin:'BTC',px:'x',sz:'1'},{coin:'PURR/USDC',px:'1',sz:'1'}]),[])
})

test('intro shows on the first day only, never over a deep link, and stays closed',()=>{
 const s=mem(),day=Date.parse('2026-12-04T09:00:00Z')
 assert.equal(shouldShowIntro(s,'',day),true)
 assert.equal(shouldShowIntro(s,'?coin=ETH',day),false)
 assert.equal(shouldShowIntro(s,'?research_wallet='+A,day),false)
 assert.equal(shouldShowIntro(s,'',day+86400000),false)
 const t=mem();shouldShowIntro(t,'',day);t.setItem('charts.intro.v1','dismissed')
 assert.equal(shouldShowIntro(t,'',day),false)
})

test('first-visit copy covers every site locale',()=>{
 assert.deepEqual([...FIRST_VISIT_LOCALES].sort(),[...LOCALES].sort())
 for(const l of LOCALES)for(const k of firstVisitKeys)assert.ok(firstVisitText(k,l).trim(),l+' '+k)
 assert.equal(firstVisitText('go','xx'),'View')
})

test('signed-out follow returns to the same research page after Google sign-in',async()=>{
 const {signInURL}=await import('../public/wallet-research/follow-intent.mjs')
 assert.equal(signInURL('/wallet-research/'),'/account/api/google-start?return=%2Fwallet-research%2F')
})

test('one-tap Telegram link opens only a bot start URL from the account API',async()=>{
 const {openTelegramLink}=await import('../public/wallet-research/follow-intent.mjs')
 const win={closed:false,location:{href:''},close(){this.closed=true}}
 const ok=async(url,init)=>{assert.equal(init.headers['X-Charts-Session'],'bind');return Response.json({url:'https://t.me/PolyEaseBot?start=charts_'+'a'.repeat(32)})}
 const url=await openTelegramLink('bind',{fetcher:ok,open:()=>win,go:()=>assert.fail()})
 assert.equal(win.location.href,url)
 const bad=async()=>Response.json({url:'https://evil.example/'})
 const w2={closed:false,location:{href:''},close(){this.closed=true}}
 await assert.rejects(openTelegramLink('bind',{fetcher:bad,open:()=>w2}),/telegram_link_invalid/);assert.equal(w2.closed,true)
})

test('browsers that visited before the first-visit key existed are not treated as new',async()=>{
 const {firstVisitDay}=await import('../public/first-visit-day.mjs')
 const s=mem(),now=Date.parse('2026-12-04T09:00:00Z')
 s.setItem('charts.acquisition.first.v1',JSON.stringify({visitor:'a'.repeat(32),at:Date.parse('2026-11-29T06:00:00Z')}))
 assert.equal(firstVisitDay(s,now),'2026-11-29')
 assert.equal(shouldShowIntro(s,'',now),false)
 const fresh=mem();assert.equal(firstVisitDay(fresh,now),'2026-12-04')
})

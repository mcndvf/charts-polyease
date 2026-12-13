import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {normalizePerpState,positionOverviewMetrics} from '../public/hl-account.mjs'
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
const strip=source.slice(source.indexOf('function paintPositionStrip('),source.indexOf('// Manual position-tag placement'))
const badge=source.slice(source.indexOf('function paintPositionBadge('),source.indexOf('// Display exchange trigger levels'))
const el=()=>({textContent:'',style:{setProperty(){}},dataset:{},childNodes:[],append(...nodes){this.childNodes.push(...nodes)},replaceChildren(){this.childNodes=[]},classList:{toggle(){},remove(){},add(){}}})
function render({positions=[],price,coin='ZETA',spot=false,balances=[]}){
 const fields=Array.from({length:4},()=>({lastChild:el()})),nodes=new Map(['.pt-side','.pt-size','.pt-value','.pt-manage','.pt-pnl b','.pt-pnl small'].map(k=>[k,el()]))
 const m={positionStrip:{...el(),children:fields,firstChild:fields[0],lastChild:fields[3],isConnected:true},positionBadge:{...el(),querySelector:k=>nodes.get(k)},chart:{getDom:()=>null}}
 const pane={coin,chart:{}},ctx={m,charts:[m],state:{panes:[pane]},getFeed:()=>({rows:[{close:price}]}),accountFeed:{active:true,positions:c=>positions.filter(p=>p.coin===c),accounts:()=>[{spot:balances}]},marketEntry:()=>({source:spot?'spot':'hyperliquid',ticker:coin,pair:coin+'/USDC'}),positionOverviewMetrics,positionAmount:new Intl.NumberFormat('en-US',{maximumSignificantDigits:8}),positionMoney:new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),palette:()=>({up:'up',down:'down',risk:'risk',reward:'reward',muted:'muted'}),uiText:s=>s,document:{createElement:el},previewAddr:null,walletLayoutOwner:null,startupLinkPane:null,sessionAddress:'wallet',isPerpTradeCoin:()=>!spot}
 vm.runInNewContext(strip+badge+'\npaintPositionStrip(m);paintPositionBadge(m)',ctx)
 return {price:fields[0].lastChild.textContent,stripValue:fields[2].lastChild.textContent,stripPnl:fields[3].lastChild.textContent,badgeValue:nodes.get('.pt-value').textContent,badgePnl:nodes.get('.pt-pnl b').textContent}
}
const pos=(coin,szi,entryPx,positionValue,unrealizedPnl)=>normalizePerpState({address:'wallet',name:null},{assetPositions:[{position:{coin,szi,entryPx,positionValue,unrealizedPnl}}]}).positions[0]
const expect=(result,pnl,value)=>{assert.equal(result.stripPnl,pnl);assert.equal(result.badgePnl,pnl);assert.equal(result.stripValue,value);assert.equal(result.badgeValue,value)}
test('ZETA and STRK chart displays match exchange snapshot rather than candle close',()=>{
 const z=pos('ZETA','-5052.8','0.05493','299.63104','-22.07'),s=pos('STRK','-21598.8','0.06078','1058.3412','254.52')
 const r=render({positions:[z],price:0.05613});expect(r,'−$22.07','$299.63');assert.equal(r.price,'0.05613')
 expect(render({positions:[s],price:0.04904,coin:'STRK'}),'+$254.52','$1,058.34')
 expect(render({positions:[z],price:0.07}),'−$22.07','$299.63')
})
test('multiple accounts sum official values and missing metrics remain unavailable',()=>{
 const a=pos('ZETA','-2','4','10','-2'),b=pos('ZETA','3','4','15','3')
 expect(render({positions:[a,b],price:100}),'+$1.00','$25.00')
 expect(render({positions:[a,{...b,unrealizedPnl:null,positionValue:null}],price:100}),'—','—')
 expect(render({positions:[{...b,unrealizedPnl:0}],price:100}),'$0.00','$15.00')
})
test('spot continues to use chart price and entry notional',()=>{
 expect(render({spot:true,coin:'HYPE',price:12,balances:[{coin:'HYPE',total:2,entryNtl:20}]}),'+$4.00','$24.00')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LOCALES,loadLocale,translate,translateEnglish,localizedPageDestination} from '../public/i18n/runtime.mjs'
import {firstVisitText} from '../public/first-visit-copy.mjs'
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8')
test('localized document switching keeps the document and supports every asset language',()=>{
 for(const lang of LOCALES){assert.equal(localizedPageDestination('/en/help/',lang),'/'+lang+'/help/');assert.equal(localizedPageDestination('/ja/wallet-research/',lang),'/'+lang+'/wallet-research/');assert.equal(localizedPageDestination('/en/assets/btc/',lang),['en','zh-Hans'].includes(lang)?'/'+lang+'/assets/btc/':'/en/assets/btc/?app-lang='+encodeURIComponent(lang))}
 assert.equal(localizedPageDestination('/ai/','ja'),null)
})
test('reported untranslated controls and authored descriptions are localized',async()=>{
 const keys=['查看全部持仓','与图表同时显示','看看交易者最近买卖了什么，哪些标的值得继续研究。','最新标的统计暂不可用，请查看收益排行或稍后重试。','平滑价格，看趋势方向。','选择模板后查看条件；使用模板不会自动保存或启动监控。','打开指标中心']
 for(const l of LOCALES){await loadLocale(l);for(const k of keys){const v=translate(k,l);assert.ok(v.trim(),l+' '+k);if(l!=='zh-Hans')assert.notEqual(v,k,l+' '+k);if(!['en','zh-Hans','zh-Hant'].includes(l))assert.notEqual(v,translate(k,'en'),l+' '+k)}if(l!=='zh-Hans')assert.notEqual(firstVisitText('lookup',l),'查看任意钱包');if(!['en','zh-Hans','zh-Hant'].includes(l))assert.notEqual(translateEnglish('Smooth prices to see the trend.',l),'Smooth prices to see the trend.')}
 assert.ok(!read('wallet-research/page.mjs').includes("firstVisitText('查看任意钱包'"));assert.ok(!read('index.html').includes('<h2 lang="en">Free pro charts'))
})
test('all guide dictionaries cover the new research and asset explanations',async()=>{
 for(const l of LOCALES.filter(l=>l!=='en')){const d=(await import('../public/seo/guide-locales/'+l+'.mjs')).default;for(const k of ['Research real wallet trades','Open public Hyperliquid wallet research','Open contract chart','Research this contract in the chart'])assert.ok(d[k]&&d[k]!==k,l+' '+k)}
})

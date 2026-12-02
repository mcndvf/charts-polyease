import test from 'node:test'
import assert from 'node:assert/strict'
import {LOCALES,loadLocale,translate} from '../public/i18n/runtime.mjs'
import {FINANCIAL_SYMBOLS} from '../public/financial-symbols.mjs'
import {describeMarket,searchMarkets} from '../public/market-catalog.mjs'
import {marketDisplayName,marketDescriptionText,financialVenue,marketCategoryLabel} from '../public/market-display-locale.mjs'
test('all 17 locale dictionaries have financial filter labels and all 14 financial instrument display names',async()=>{
 const labels=new Set()
 for(const lang of LOCALES){
  await loadLocale(lang)
  const a=translate('金融数据',lang),b=marketCategoryLabel('economic',lang)
  assert.ok(a&&b&&a!==b,lang)
  labels.add(a)
  for(const s of FINANCIAL_SYMBOLS){
   const e=describeMarket(s.id),name=marketDisplayName(e,lang),subtitle=marketDescriptionText(e,financialVenue(s.id,lang),lang)
   assert.ok(name&&name!==s.ticker,lang+' '+s.id)
   assert.ok(subtitle.includes(name),lang+' '+s.id)
   assert.ok(subtitle.includes(marketCategoryLabel(s.category,lang)),lang+' '+s.id)
   if(lang==='en')assert.doesNotMatch(subtitle,/\p{Script=Han}/u)
   if(!['zh-Hans','zh-Hant','ja'].includes(lang))assert.doesNotMatch(subtitle,/\p{Script=Han}/u)
   if(lang!=='en')assert.notEqual(name,marketDisplayName(e,'en'),lang+' '+s.id)
   for(const alias of e.names.slice(1))if(alias!==name&&!name.includes(alias))assert.ok(!subtitle.includes(alias)||alias===marketCategoryLabel(s.category,lang),lang+' '+s.id+' '+alias)
  }
 }
 assert.equal(labels.size,17)
})
test('foreign search aliases remain searchable but never concatenate into display',async()=>{
 const entries=['CBOE:VIX','CBOE:VIX9D','xyz:NVDA','xyz:GOLD'].map(c=>describeMarket(c))
 for(const query of ['恐慌指数','恐慌指數','九天波动率指数','英伟达','黄金'])assert.ok(searchMarkets(entries,{query}).length,query)
 for(const lang of LOCALES){
  await loadLocale(lang)
  const n=marketDescriptionText({coin:'unknown',ticker:'XYZ',names:['中文名称','English alias','日本語','français'],category:'stock'},'XYZ',lang)
  assert.equal(n,'XYZ · '+marketCategoryLabel('stock',lang))
 }
 assert.equal(marketDisplayName(describeMarket('CBOE:VIX'),'en'),'CBOE Volatility Index')
 assert.equal(marketDisplayName(describeMarket('CBOE:VIX'),'zh-Hant'),'CBOE 波動率指數')
 assert.match(financialVenue('CBOE:VVIX','en'),/Indices/)
 assert.match(financialVenue('ECB:EURUSD','en'),/Forex/)
})
test('financial chart headers, sidebar headings and guide links use current locale',async()=>{
 const keys=['我的机会','标的详情','涨跌幅','TradingView 替代方案','功能对比','Hyperliquid 图表','迁移指南','功能总览','MCP 指南','产品与使用指南']
 for(const lang of LOCALES){await loadLocale(lang);for(const key of keys){const value=translate(key,lang);assert.ok(value);if(!['zh-Hans','zh-Hant','ja'].includes(lang))assert.doesNotMatch(value,/\p{Script=Han}/u);if(!['zh-Hans','zh-Hant'].includes(lang))assert.notEqual(value,key,lang+' '+key)}}
})

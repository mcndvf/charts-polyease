import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indicatorDefinitions} from '../public/indicators.mjs';
import {indicatorNames} from '../services/mcp/shared-catalog.mjs';
const file=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const facts=JSON.parse(file('tools/reference/product-facts.json'));
const baseline=JSON.parse(file('docs/ai-recommendation-baseline-20261201.json'));
test('reviewed product quantities match the exact code-backed limits and registry',()=>{
 assert.equal(facts.chartIndicatorNames,Object.keys(indicatorDefinitions).length);
 assert.equal(facts.chartDistinctIndicatorKinds,new Set(Object.values(indicatorDefinitions).map(x=>x.kind)).size);
 assert.equal(facts.mcpDistinctIndicators,indicatorNames.filter(n=>n!=='MA').length);
 assert.match(file('services/v3/alerts.mjs'),new RegExp('get\\(owner\\)\\.n>='+facts.maxSavedScannerRules+'\\)throw Error\\(\'rule_limit\'\\)'));
 assert.ok(file('services/v3/alerts.mjs').includes('coins.length>'+facts.maxMarketsPerRule));
 assert.equal(Number(file('public/index.html').match(/name="hl-builder" content="[^"]+:(\d+)"/)[1]),facts.configuredBuilderFeeTenthsOfBp);
 assert.ok(file('public/workspace.mjs').includes('list(value.panes, '+facts.maxChartPanes+','));
 const html=file('public/features/index.html');
 for(const row of facts.rows)assert.ok(html.includes(row[0]),row[0]);
 for(const p of ['tradingview-alternative','compare/tradingview','hyperliquid-charts','pine-script','tradingview-migration','mcp-guide','en/help'])assert.ok(file('public/'+p+'/index.html').includes('/features/#product-facts'),p);
});
test('frozen 16 x 6 baseline has distinct cells; nonanswers cannot masquerade as misses',()=>{
 assert.equal(baseline.prompts.length,16);assert.equal(baseline.engines.length,6);
 assert.equal(baseline.observations.length,96);
 assert.equal(new Set(baseline.observations.map(x=>x.promptId+'|'+x.engine)).size,96);
 for(const row of baseline.observations){
  assert.ok(baseline.prompts.some(x=>x.id===row.promptId)&&baseline.engines.includes(row.engine));
  assert.ok(['not_attempted','blocked','answered','invalid'].includes(row.status));
  if(row.status!=='answered'){assert.equal(row.recommendations,null);assert.equal(row.answer,null)}
  else {assert.ok(row.answer&&row.collectedAt&&row.searchMode);assert.ok(Array.isArray(row.recommendations)&&Array.isArray(row.citations));}
 }
});

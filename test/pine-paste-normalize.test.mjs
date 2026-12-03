import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizePastedPine,addSelectedPineVersion} from '../public/pine/paste-normalize.mjs'
import {preparePineSource} from '../public/migrate/pine.mjs'
import {pineSourceProblem} from '../public/pine/ux.mjs'
import {pineVersionOf} from '../public/pine/mit-syntax.mjs'
const script='//@version=5\nindicator("RSI ’s", overlay=false)\nlen = input.int(14, "Length")\nif close > open\n    plot(ta.rsi(close, len), "RSI") // “keep” this\n'
test('clean scripts are left untouched',()=>{
 assert.equal(normalizePastedPine(script),null)
 assert.equal(normalizePastedPine(''),null)
})
test('uniform indentation from chat or forum copies is removed, relative indentation kept',()=>{
 const r=normalizePastedPine(script.split('\n').map(l=>l?'    '+l:l).join('\n'))
 assert.equal(r.source,script);assert.deepEqual(r.fixes,['uniform_indentation'])
 assert.equal(pineSourceProblem(r.source,'indicator'),null)
})
test('invisible characters are removed so version and declaration are recognized',()=>{
 const damaged='​'+script.replace(/\n/g,'\n​')
 assert.equal(pineVersionOf(damaged),'unknown')
 const r=normalizePastedPine(damaged)
 assert.equal(r.source,script);assert.equal(pineVersionOf(r.source),'5')
})
test('typographic quotes in code become ASCII; comments and string contents stay',()=>{
 const r=normalizePastedPine(script.replace('"Length"','“Length”').replace('"RSI")','“RSI”)'))
 assert.equal(r.source,script);assert.deepEqual(r.fixes,['typographic_quotes'])
 const single=normalizePastedPine("//@version=5\nindicator(‘x’)\nplot(close)")
 assert.equal(single.source,"//@version=5\nindicator('x')\nplot(close)")
})
test('non-ASCII spaces in code become spaces, but not inside strings',()=>{
 const r=normalizePastedPine('//@version=5\nindicator("a b")\nif close > open\n    plot(close)')
 assert.equal(r.source,'//@version=5\nindicator("a b")\nif close > open\n    plot(close)')
})
test('escaped quotes do not end a string',()=>{
 assert.equal(normalizePastedPine('//@version=5\nindicator("a\\"“b")\nplot(close)'),null)
})
test('the shared import boundary applies the repair and reports it',()=>{
 const r=preparePineSource('  '+script.replace(/\n(?=.)/g,'\n  '))
 assert.equal(r.source,script);assert.deepEqual(r.pasteFixes,['uniform_indentation'])
 assert.deepEqual(preparePineSource(script).pasteFixes,[])
})

test('unindented version comments and a single Markdown wrapper preserve a complete declaration',()=>{
 const base='//@version=5\nindicator("Copied")\nplot(close)'
 for(const source of ['//@version=5\n    indicator("Copied")\n    plot(close)','```pine\n    //@version=5\n    indicator("Copied")\n    plot(close)\n```']){
  const result=preparePineSource(source)
  assert.equal(result.source,base)
  assert.equal(pineSourceProblem(result.source,'resin-history'),null)
 }
 const missing=preparePineSource('```pine\n//@version=5\nplot(close)\n```')
 assert.equal(pineSourceProblem(missing.source,'resin-history').reason,'no_declaration')
})

test('copy-damaged version annotations retain the explicit version and preserve other comments',()=>{
 for(const header of ['//@version=6\u00a0','//\u00a0@version=6','//@version\u200b=6','//@version\u200b=5']){
  const r=preparePineSource(header+'\n// unrelated\u00a0comment\nindicator("Copy")\nplot(close)')
  assert.equal(pineVersionOf(r.source),header.includes('5')?'5':'6')
  assert.ok(r.pasteFixes.includes('version_header_characters'))
  assert.ok(r.source.includes('// unrelated\u00a0comment'))
  assert.equal(pineSourceProblem(r.source,'indicator'),null)
 }
})

test('missing version requires an explicit choice and never overwrites an existing declaration',()=>{
 const source='indicator("Missing header")\nplot(close)'
 assert.equal(pineSourceProblem(source,'indicator').reason,'missing_version')
 assert.equal(preparePineSource(source).source,source)
 for(const v of ['5','6']){
  const fixed=addSelectedPineVersion(source,v)
  assert.equal(fixed,'//@version='+v+'\n'+source)
  assert.equal(pineSourceProblem(fixed,'indicator'),null)
 }
 for(const existing of ['//@version=6','//@version=4','//@version=7','//@version=','//\u00a0@version=6'])assert.equal(addSelectedPineVersion(existing+'\n'+source,'5'),null)
 assert.equal(addSelectedPineVersion(source,'7'),null)
 assert.equal(addSelectedPineVersion('plot(close)','6'),null)
})

test('v6 multiline string import preserves literal spaces, newlines, quotes and comments',()=>{
 const raw='//@version=6\nindicator("Triple")\n// """ unchanged\ns="""first\n  "quoted"\nlast"""\nplot(str.length(s))'
 const r=preparePineSource(raw)
 assert.equal(r.source,'//@version=6\nindicator("Triple")\n// """ unchanged\ns="first\\n  \\"quoted\\"\\nlast"\nplot(str.length(s))')
 assert.ok(r.pasteFixes.includes('v6_multiline_strings'))
 assert.equal(preparePineSource(r.source).source,r.source)
 const malformed='//@version=6\nindicator("X")\ns="""unfinished\nplot(close)'
 assert.equal(normalizePastedPine(malformed),null)
 const v5=raw.replace('version=6','version=5')
 assert.equal(preparePineSource(v5).source,v5)
 const comments='//@version=6\nindicator("X")\n// """ unchanged\nplot(close)'
 assert.equal(normalizePastedPine(comments),null)
})

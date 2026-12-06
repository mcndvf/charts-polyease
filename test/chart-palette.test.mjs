import test from 'node:test'
import assert from 'node:assert/strict'
import {chartPalette,interfacePalette,contrast,DIRECTION_PALETTES,PALETTE_TONES,effectiveColors,nativePaletteStyles} from '../public/chart-palette.mjs'
import {rendererStyles} from '../public/chart-types.mjs'
test('every tone, theme and direction combination has readable text and visible essential colors',()=>{
 for(const tone of PALETTE_TONES)for(const theme of ['dark','light'])for(const direction of DIRECTION_PALETTES){
  const p=chartPalette(theme,direction,tone)
  for(const bg of [p.bg,p.panel])for(const c of [p.text,p.muted,p.accent])assert.ok(contrast(c,bg)>=4.5,theme+' text '+c)
  for(const c of [p.up,p.down,p.poc,p.va,p.drawing,p.risk,p.reward,...p.series])assert.ok(contrast(c,p.bg)>=3,theme+' graphical '+c)
  for(const c of [p.up,p.down,p.muted])assert.ok(contrast(p.label,c)>=4.5,theme+' label '+c)
  for(const c of [p.up,p.down])assert.ok(contrast(c,p.grid)>=3,theme+' wick against grid '+c)
  const blend=(a,b,t)=>'#'+a.slice(1).match(/../g).map((x,i)=>Math.round(parseInt(x,16)*t+parseInt(b.slice(i*2+1,i*2+3),16)*(1-t)).toString(16).padStart(2,'0')).join('')
  for(const tint of [p.up,p.down,p.unknown,p.volume,p.tpo])assert.ok(contrast(p.text,blend(tint,p.bg,.25))>=4.5,theme+' profile text')
 }
})
test('direction presets and semantic risk/reward are independent; custom chart colors are preserved',()=>{
 const p=chartPalette('dark'),r=chartPalette('dark','reversed'),b=chartPalette('dark','blue-orange')
 assert.equal(r.up,p.down);assert.equal(r.down,p.up);assert.equal(r.risk,p.risk);assert.equal(b.up,p.blue);assert.equal(b.down,p.orange);assert.equal(b.reward,p.reward)
 const spec={type:'area',scale:'normal',side:'right',reverse:false,up:'#123456',line:'#abc123'},original=structuredClone(spec)
 const e=effectiveColors(spec,b);assert.equal(e.up,spec.up);assert.equal(e.line,spec.line);assert.equal(e.down,b.down);assert.deepEqual(spec,original)
 assert.equal(rendererStyles(e).candle.area.backgroundColor[0].color,'#abc12333')
 const style=nativePaletteStyles(p);assert.equal(style.overlay.line.color,p.drawing);assert.equal(style.indicator.lines.length,6);assert.ok(style.indicator.lines.some(x=>x.style==='dashed'))
})

test('chart direction preset is a valid persisted chart property, legacy specs remain valid',async()=>{
 const {validChartSpec,chartSpec}=await import('../public/chart-types.mjs')
 for(const direction of DIRECTION_PALETTES){const s={...chartSpec(),direction};assert.ok(validChartSpec(s));assert.deepEqual(chartSpec(s),s)}
 assert.ok(validChartSpec(chartSpec()));assert.equal(validChartSpec({...chartSpec(),direction:'invalid'}),false)
})

test('five distinct presets, four different hue-pair families, no change to semantic or comparison colors',()=>{
 for(const tone of PALETTE_TONES)for(const theme of ['dark','light']){
  const palettes=DIRECTION_PALETTES.map(d=>chartPalette(theme,d,tone)),base=palettes[0]
  assert.equal(palettes.length,5)
  assert.equal(new Set(palettes.map(p=>p.up+':'+p.down)).size,5)
  assert.equal(new Set(palettes.map(p=>[p.up,p.down].sort().join(':'))).size,4)
  for(const p of palettes){for(const k of ['risk','reward','line','drawing','bg','text'])assert.equal(p[k],base[k]);assert.deepEqual(p.series,base.series)}
 }
})

test('clear tone is the default and is more saturated and higher contrast than soft',()=>{
 for(const theme of ['dark','light']){
  const c=chartPalette(theme),s=chartPalette(theme,'standard','soft')
  assert.equal(c.tone,'clear');assert.equal(s.tone,'soft')
  assert.ok(contrast(c.text,c.bg)>contrast(s.text,s.bg),theme+' text contrast')
  const sat=h=>{const v=h.slice(1).match(/../g).map(x=>parseInt(x,16)/255),mx=Math.max(...v),mn=Math.min(...v);return mx===0?0:(mx-mn)/mx}
  for(const k of ['up','down','accent'])assert.ok(sat(c[k])>sat(s[k]),theme+' '+k+' saturation')
 }
 assert.equal(chartPalette('dark','standard','bogus').tone,'clear')
})

test('light interface direction text meets 4.5 contrast on normal and selected or hovered watch rows',()=>{
 const blend=(bg,fg,a)=>'#'+bg.slice(1).match(/../g).map((x,i)=>Math.round(parseInt(x,16)*(1-a)+parseInt(fg.slice(i*2+1,i*2+3),16)*a).toString(16).padStart(2,'0')).join('')
 for(const tone of PALETTE_TONES)for(const direction of DIRECTION_PALETTES){
  const original=chartPalette('light',direction,tone),p=interfacePalette(original,'light')
  for(const bg of [p.bg,p.panel])for(const surface of [bg,blend(bg,original.accent,.102),blend(bg,'#367ce9',.106)])for(const c of [p.up,p.down,p.accent])assert.ok(contrast(c,surface)>=4.5,`${tone}/${direction}: ${c} on ${surface}`)
  assert.deepEqual(original,chartPalette('light',direction,tone))
 }
})

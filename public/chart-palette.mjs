// Presentation-only tokens. The saved market, price and evidence specifications are never mutated.
// Two interface tones. "clear" (default) uses neutral surfaces, near-black/near-white text
// and saturated market colours so charts read crisply on any display. "soft" keeps the
// earlier low-saturation palette for users who prefer subdued colours in long sessions.
const tones={
 clear:{
  dark:{bg:'#11151c',panel:'#181d25',grid:'#1c222b',border:'#2c3440',text:'#f0f3f7',muted:'#9aa6b5',accent:'#5b9dff',line:'#5b9dff',drawing:'#c792ff',poc:'#f5b942',va:'#6ea8ff',volume:'#7f93b5',tpo:'#a78bfa',unknown:'#9aa6b5',risk:'#ff4d63',reward:'#16c784',up:'#16c784',down:'#ff4d63',blue:'#3d9bff',orange:'#ff9532',label:'#11151c',series:['#f5b942','#5b9dff','#c792ff','#2dd4bf','#ff8a3d','#a3e635']},
  light:{bg:'#ffffff',panel:'#f5f7fa',grid:'#eef1f4',border:'#d5dbe3',text:'#0d1520',muted:'#536173',accent:'#1a66e0',line:'#1a66e0',drawing:'#7c3aed',poc:'#8f6400',va:'#1f5fd6',volume:'#4f6a94',tpo:'#7a4fc4',unknown:'#5b6878',risk:'#d6263c',reward:'#00875f',up:'#00875f',down:'#d6263c',blue:'#1662d6',orange:'#c45200',label:'#ffffff',series:['#b06400','#1f5fd6','#7c3aed','#0e7c86','#c2410c','#4d7c0f']}
 },
 soft:{
  dark:{bg:'#191e25',panel:'#202730',grid:'#272e36',border:'#37414d',text:'#d6dee5',muted:'#a2afbd',accent:'#94b2d5',line:'#94b2d5',drawing:'#d0b4e9',poc:'#dfbd76',va:'#90accf',volume:'#8b9fc0',tpo:'#ac98ce',unknown:'#a2afbd',risk:'#e9939e',reward:'#63c6b0',up:'#63c6b0',down:'#e9939e',blue:'#7db9ed',orange:'#e8ac70',label:'#191e25',series:['#dfbd76','#9db8f4','#d0b4e9','#77c9d1','#e9a779','#b4c889']},
  light:{bg:'#f6f5f1',panel:'#eeefec',grid:'#e4e5df',border:'#c9cec9',text:'#293436',muted:'#566367',accent:'#355f88',line:'#355f88',drawing:'#74518f',poc:'#825e22',va:'#43668b',volume:'#536d95',tpo:'#745b97',unknown:'#596777',risk:'#a34651',reward:'#167367',up:'#167367',down:'#a34651',blue:'#1766a5',orange:'#a44e0a',label:'#f6f5f1',series:['#825e22','#305aa5','#74518f','#08737f','#a44919','#566f24']}
 }
}
// Separate dark/light values preserve readable price labels and thin wicks.
const extraDirections={
 clear:{
  'violet-gold':{dark:['#c4a2ff','#f2c14e'],light:['#7a4fc4','#8f6400']},
  'cyan-magenta':{dark:['#3cd5e6','#f27ad6'],light:['#0f7a8a','#a8327f']}
 },
 soft:{
  'violet-gold':{dark:['#c0a5df','#d9b77c'],light:['#74518f','#825e22']},
  'cyan-magenta':{dark:['#64ccd8','#d999d2'],light:['#196e80','#963e79']}
 }
}
export const DIRECTION_PALETTES=['standard','reversed','blue-orange','violet-gold','cyan-magenta']
export const PALETTE_TONES=['clear','soft']
const toneKey='charts.tone.v1'
let currentTone='clear'
try{const stored=globalThis.window?.localStorage?.getItem(toneKey);if(PALETTE_TONES.includes(stored))currentTone=stored}catch{}
export function setPaletteTone(tone){if(PALETTE_TONES.includes(tone)){currentTone=tone;try{globalThis.window?.localStorage?.setItem(toneKey,tone)}catch{}}return currentTone}
export function paletteTone(){return currentTone}
export function chartPalette(theme='dark',direction='standard',tone=currentTone){
 const t=PALETTE_TONES.includes(tone)?tone:'clear',mode=theme==='light'?'light':'dark',p=tones[t][mode],extra=extraDirections[t]
 const [up,down]=direction==='reversed'?[p.down,p.up]:direction==='blue-orange'?[p.blue,p.orange]:Object.hasOwn(extra,direction)?extra[direction][mode]:[p.up,p.down]
 return {...p,tone:t,up,down}
}
export function effectiveColors(spec,p){return {...spec,up:spec.up??p.up,down:spec.down??p.down,line:spec.line??p.line}}
export function contrast(a,b){
 const l=s=>{const v=s.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
 const x=l(a),y=l(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
// Interface text must remain readable on normal, hovered and selected rows;
 // preserve the chart's original candle and drawing colors.
export function interfacePalette(p,theme){
 if(theme!=='light')return p
 const rgb=c=>c.slice(1).match(/../g).map(v=>parseInt(v,16))
 const hex=v=>'#'+v.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')
 const blend=(bg,fg,a)=>hex(rgb(bg).map((n,i)=>n*(1-a)+rgb(fg)[i]*a))
 const backgrounds=[p.bg,p.panel,...[p.bg,p.panel].flatMap(bg=>[blend(bg,p.accent,.102),blend(bg,'#367ce9',.106)])]
 const readable=c=>{let v=c;while(backgrounds.some(bg=>contrast(v,bg)<4.5)&&v!=='#000000')v=hex(rgb(v).map(n=>Math.floor(n*.94)));return v}
 return {...p,accent:readable(p.accent),up:readable(p.up),down:readable(p.down),risk:readable(p.risk),reward:readable(p.reward)}
}
export function nativePaletteStyles(p){
 const bar={};for(const [d,c] of [['up',p.up],['down',p.down],['noChange',p.muted]])for(const suffix of ['Color','BorderColor','WickColor'])bar[d+suffix]=c
 const axis={axisLine:{color:p.border},tickLine:{color:p.border},tickText:{color:p.muted}}
 const cursor={line:{color:p.muted},text:{backgroundColor:p.panel,borderColor:p.muted,color:p.text}}
 const a=p.tone==='soft'?'99':'d9',directional={upColor:p.up+a,downColor:p.down+a,noChangeColor:p.muted+a}
 return {grid:{horizontal:{color:p.grid},vertical:{color:p.grid}},candle:{bar,priceMark:{high:{color:p.muted},low:{color:p.muted},last:{upColor:p.up,downColor:p.down,noChangeColor:p.muted,text:{color:p.label}}},tooltip:{rect:{color:p.panel,borderColor:p.border},text:{color:p.text}}},xAxis:axis,yAxis:axis,separator:{color:p.border},crosshair:{horizontal:cursor,vertical:cursor},indicator:{lines:p.series.map((color,i)=>({color,size:1.5,smooth:false,style:i%3===1?'dashed':'solid',dashedValue:[5,3]})),ohlc:directional,bars:[{style:'fill',borderStyle:'solid',borderSize:1,borderDashedValue:[2,2],...directional}],circles:[{style:'fill',borderStyle:'solid',borderSize:1,borderDashedValue:[2,2],...directional}],tooltip:{text:{color:p.text}}},overlay:{line:{color:p.drawing},point:{color:p.drawing,borderColor:p.bg,activeColor:p.drawing,activeBorderColor:p.bg},text:{color:p.text}}}
}

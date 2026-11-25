// Presentation-only tokens. The saved market, price and evidence specifications are never mutated.
const themes={
 dark:{bg:'#151b24',panel:'#1c2430',grid:'#252e3a',border:'#364251',text:'#dbe2eb',muted:'#a5b1c0',accent:'#91b9f2',line:'#91b9f2',drawing:'#d0b4e9',poc:'#dfbd76',va:'#90accf',volume:'#8b9fc0',tpo:'#ac98ce',unknown:'#a5b1c0',risk:'#e9939e',reward:'#63c6b0',up:'#63c6b0',down:'#e9939e',blue:'#7db9ed',orange:'#e8ac70',label:'#151b24',series:['#dfbd76','#9db8f4','#d0b4e9','#77c9d1','#e9a779','#b4c889']},
 light:{bg:'#f4f6f8',panel:'#e9edf2',grid:'#e1e6ed',border:'#c4ced9',text:'#253141',muted:'#4d5e71',accent:'#265ca6',line:'#265ca6',drawing:'#7546a1',poc:'#825c11',va:'#43668b',volume:'#536d95',tpo:'#745b97',unknown:'#596777',risk:'#b03c4d',reward:'#00786a',up:'#00786a',down:'#b03c4d',blue:'#1766a5',orange:'#a44e0a',label:'#f4f6f8',series:['#825c11','#305aa5','#7546a1','#08737f','#a44919','#566f24']}
}
// Separate dark/light values preserve readable price labels and thin wicks.
const extraDirections={
 'violet-gold':{dark:['#c8a6ed','#e4bf75'],light:['#7546a1','#825c11']},
 'cyan-magenta':{dark:['#64ccd8','#d999d2'],light:['#006d80','#9b3d87']}
}
export const DIRECTION_PALETTES=['standard','reversed','blue-orange','violet-gold','cyan-magenta']
export function chartPalette(theme='dark',direction='standard'){
 const p=themes[theme==='light'?'light':'dark']
 const [up,down]=direction==='reversed'?[p.down,p.up]:direction==='blue-orange'?[p.blue,p.orange]:Object.hasOwn(extraDirections,direction)?extraDirections[direction][theme==='light'?'light':'dark']:[p.up,p.down]
 return {...p,up,down}
}
export function effectiveColors(spec,p){return {...spec,up:spec.up??p.up,down:spec.down??p.down,line:spec.line??p.line}}
export function contrast(a,b){
 const l=s=>{const v=s.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
 const x=l(a),y=l(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
export function nativePaletteStyles(p){
 const bar={};for(const [d,c] of [['up',p.up],['down',p.down],['noChange',p.muted]])for(const suffix of ['Color','BorderColor','WickColor'])bar[d+suffix]=c
 const axis={axisLine:{color:p.border},tickLine:{color:p.border},tickText:{color:p.muted}}
 const cursor={line:{color:p.muted},text:{backgroundColor:p.panel,borderColor:p.muted,color:p.text}}
 const directional={upColor:p.up+'99',downColor:p.down+'99',noChangeColor:p.muted+'99'}
 return {grid:{horizontal:{color:p.grid},vertical:{color:p.grid}},candle:{bar,priceMark:{high:{color:p.muted},low:{color:p.muted},last:{upColor:p.up,downColor:p.down,noChangeColor:p.muted,text:{color:p.label}}},tooltip:{rect:{color:p.panel,borderColor:p.border},text:{color:p.text}}},xAxis:axis,yAxis:axis,separator:{color:p.border},crosshair:{horizontal:cursor,vertical:cursor},indicator:{lines:p.series.map((color,i)=>({color,size:1.5,smooth:false,style:i%3===1?'dashed':'solid',dashedValue:[5,3]})),ohlc:directional,bars:[{style:'fill',borderStyle:'solid',borderSize:1,borderDashedValue:[2,2],...directional}],circles:[{style:'fill',borderStyle:'solid',borderSize:1,borderDashedValue:[2,2],...directional}],tooltip:{text:{color:p.text}}},overlay:{line:{color:p.drawing},point:{color:p.drawing,borderColor:p.bg,activeColor:p.drawing,activeBorderColor:p.bg},text:{color:p.text}}}
}

export const LAYOUT_COUNTS=Object.freeze(Array.from({length:16},(_,i)=>i+1))
export const LAYOUT_SHAPES=Object.freeze(['grid','horizontal','vertical','main-left','main-top'])
export const allowedShape=(count,shape)=>LAYOUT_COUNTS.includes(count)&&LAYOUT_SHAPES.includes(shape)&&(shape==='grid'||(shape==='horizontal'||shape==='vertical')&&count<=4||['main-left','main-top'].includes(shape)&&count>=2&&count<=5)
export function dimensions(count,shape='grid'){
 if(!allowedShape(count,shape))throw Error('Invalid layout geometry')
 if(shape==='horizontal')return [count,1]
 if(shape==='vertical')return [1,count]
 if(shape==='main-left')return [2,count-1]
 if(shape==='main-top')return [count-1,2]
 // Keep the original 2/4/8/16 layouts compatible.
 const columns=count===1?1:count<=4?2:count<=6?3:4
 return [columns,Math.ceil(count/columns)]
}
export function defaultGeometry(count,shape='grid'){
 const [c,r]=dimensions(count,shape)
 return {shape,columns:shape==='main-left'?[.64,.36]:Array(c).fill(1/c),rows:shape==='main-top'?[.64,.36]:Array(r).fill(1/r)}
}
export function validGeometry(count,g){
 if(!g||typeof g!=='object'||Array.isArray(g)||!Object.keys(g).every(k=>['columns','rows','shape','order','view','sizes'].includes(k))||!allowedShape(count,g.shape))return false
 if(g.sizes!==undefined&&(!g.sizes||typeof g.sizes!=='object'||Array.isArray(g.sizes)||!Object.entries(g.sizes).every(([key,v])=>/^(0|[1-9][0-9]*)$/.test(key)&&Number(key)<count&&v&&typeof v==='object'&&Object.keys(v).sort().join(',')==='height,width'&&Number.isSafeInteger(v.width)&&v.width>=260&&v.width<=4000&&Number.isSafeInteger(v.height)&&v.height>=240&&v.height<=1600)))return false
 if(g.view!==undefined&&!['auto','fit','scroll','tabs'].includes(g.view))return false
 const [c,r]=dimensions(count,g.shape)
 if(g.order!==undefined&&(!Array.isArray(g.order)||g.order.length!==count||new Set(g.order).size!==count||g.order.some(x=>!Number.isInteger(x)||x<0||x>=count)))return false
 return [[g.columns,c],[g.rows,r]].every(([v,n])=>Array.isArray(v)&&v.length===n&&v.every(x=>Number.isFinite(x)&&x>=.079&&x<=1)&&Math.abs(v.reduce((a,b)=>a+b,0)-1)<1e-6)
}
export function resizeTracks(weights,index,delta){
 if(index<0||index>=weights.length-1||!Number.isFinite(delta))return [...weights]
 const out=[...weights],pair=weights[index]+weights[index+1],min=.08
 out[index]=Math.max(min,Math.min(pair-min,weights[index]+delta));out[index+1]=pair-out[index];return out
}
export function panePlacement(count,shape,index){
 const [c,r]=dimensions(count,shape)
 if(shape==='main-left')return index===0?{column:1,row:'1 / -1'}:{column:2,row:index}
 if(shape==='main-top')return index===0?{column:'1 / -1',row:1}:{column:index,row:2}
 const column=index%c+1,row=Math.floor(index/c)+1
 return {column:index===count-1&&column<c?column+' / -1':column,row}
}
export const GROUP_KEYS=Object.freeze(['syncSymbol','syncPeriod','syncCursor','syncRange','syncDrawings'])
export function validGroupSettings(value){
 return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.entries(value).every(([g,opts])=>['A','B','C','D'].includes(g)&&opts&&typeof opts==='object'&&!Array.isArray(opts)&&Object.entries(opts).every(([k,v])=>GROUP_KEYS.includes(k)&&typeof v==='boolean'))
}
export function syncEnabled(state,pane,key){const group=pane?.syncGroup??'A';return group!=='none'&&(state.syncGroups?.[group]?.[key]??state[key]??false)}
export function changeGroupSetting(state,pane,key,value){
 const group=pane?.syncGroup??'A'
 if(group==='none'||!GROUP_KEYS.includes(key))return false
 state.syncGroups??={}
 state.syncGroups[group]??={}
 state.syncGroups[group][key]=!!value
 return true
}
// A hidden chart area measures 0x0. Those numbers must never pick a view or size a pane.
export const gridMeasurable=(width,height)=>width>0&&height>0
export function autoGridView({width,height,columns,rows,small,previous}){
 if(small)return 'tabs'
 if(!gridMeasurable(width,height))return previous==='scroll'?'scroll':'fit'
 return width/columns<275||height/rows<235?'scroll':'fit'
}
export function scrollPaneWidth({width,columns,small,saved}){
 if(!(width>0))return null
 const c=small?1:Math.max(1,Math.min(columns,Math.floor(width/360))),available=Math.max(1,width-14)
 return Math.min(available,saved??(small?available:Math.floor((available-(c-1)*4)/c)))
}

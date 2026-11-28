// Bind explicitly supplied TradingView input values to unique top-level input
// variables. Keep the original source in the migration draft; execute the
// effective source with the selected defaults in the existing isolated engine.
const fail=reason=>{throw Object.assign(Error('Unsupported Pine input: '+reason),{category:'unsupported_parameter'})}
const number=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/
const identifier=/^[A-Za-z_]\w*$/
const sources=new Set(['open','high','low','close','hl2','hlc3','ohlc4','hlcc4','volume'])
function literal(s){
 if(number.test(s)&&Number.isFinite(Number(s)))return Number(s)
 if(s==='true'||s==='false')return s==='true'
 if(/^"(?:[^"\\\n]|\\.)*"$/.test(s)){try{return JSON.parse(s)}catch{}}
 return undefined
}
function encode(type,value,def){
 if(type==='generic'){const v=literal(def);type=typeof v==='number'?(Number.isInteger(v)?'int':'float'):typeof v==='boolean'?'bool':typeof v==='string'?'string':''}
 if(['int','time'].includes(type)&&Number.isSafeInteger(value)||['float','price'].includes(type)&&typeof value==='number'&&Number.isFinite(value))return String(value)
 if(type==='bool'&&typeof value==='boolean')return String(value)
 if(['string','symbol','timeframe','session','text_area'].includes(type)&&typeof value==='string'&&value.length<=512&&!/[\u0000-\u001f\u007f]/.test(value))return JSON.stringify(value)
 if(type==='source'&&sources.has(value))return value
 if(type==='color'&&typeof value==='string'&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(value))return value
 fail('invalid value or type '+type)
}
export function applyMigrationInputs(source,values){
 if(values===undefined)return {source,applied:[]}
 if(!values||typeof values!=='object'||Array.isArray(values)||Object.keys(values).length>128||Object.keys(values).some(k=>!k.trim()||k.length>128||/[\u0000-\u001f]/.test(k)))fail('expected a map of input variable names to values')
 const tokens=[],re=/\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|#[\da-fA-F]+|[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|==|:=|=>|\s+|./gy
 let m;while((m=re.exec(source))!==null)if(!/^\s|^\/\//.test(m[0]))tokens.push({v:m[0],s:m.index,e:re.lastIndex})
 const text=a=>a.map(t=>t.v).join('')
 const edits=[],applied=[]
 for(const [name,rawValue] of Object.entries(values)){
  let value=rawValue
  const matches=[]
  for(let i=0;i<tokens.length-4;i++){
   const t=tokens[i];if(!identifier.test(t.v)||tokens[i+1].v!=='='||!/^input(?:\.[a-z_]+)?$/.test(tokens[i+2].v)||tokens[i+3].v!=='(')continue
   const before=source.slice(source.lastIndexOf('\n',t.s-1)+1,t.s)
   if(!/^(?:(?:int|float|bool|string|color)\s+)?$/.test(before))continue
   let depth=0,part=[],args=[],end=null
   for(let j=i+4;j<tokens.length;j++){
    const x=tokens[j]
    if(depth===0&&x.v===')'){args.push(part);end=x;break}
    if(depth===0&&x.v===','){args.push(part);part=[];continue}
    if(['(','[','{'].includes(x.v))depth++
    else if([')',']','}'].includes(x.v))depth--
    part.push(x)
   }
   if(!end)continue
   const tail=source.slice(end.e,source.indexOf('\n',end.e)<0?source.length:source.indexOf('\n',end.e))
   if(!/^\s*(?:\/\/.*)?$/.test(tail))continue
   const named=new Map(),pos=[]
   for(const a of args){if(a[1]?.v==='=')named.set(a[0].v,a.slice(2));else pos.push(a)}
   const def=named.get('defval')??pos[0]
   if(!def?.length)continue
   const title=named.get('title')??pos[1],display=title?literal(text(title)):undefined
   if(t.v!==name&&display!==name)continue
   const type=tokens[i+2].v.split('.')[1]??'generic',old=text(def)
   value=rawValue
   if(typeof value==='string'&&['int','float','price','time'].includes(type)&&number.test(value.trim())&&Number.isFinite(Number(value)))value=Number(value)
   if(typeof value==='string'&&type==='bool'&&/^(true|false)$/i.test(value))value=value.toLowerCase()==='true'
   const next=encode(type,value,old)
   // Bounds/options must remain true for the chosen input. Refuse opaque
   // expressions or ambiguous positional overloads rather than guessing.
   if(['int','float','price','generic'].includes(type)&&typeof value==='number'){
    if(pos.length>2&&!named.has('minval')&&!named.has('options'))fail(name+' positional constraints')
    for(const [key,cmp] of [['minval',(a,b)=>a>=b],['maxval',(a,b)=>a<=b]]){
     if(named.has(key)){const n=literal(text(named.get(key)));if(typeof n!=='number'||!cmp(value,n))fail(name+' '+key)}
    }
   }
   if(named.has('options')){
    const a=named.get('options');if(a[0]?.v!=='['||a.at(-1)?.v!==']')fail(name+' options')
    const parts=[];let p=[];for(const x of a.slice(1,-1)){if(x.v===','){parts.push(text(p));p=[]}else p.push(x)}parts.push(text(p))
    if(!parts.some(x=>literal(x)===value||x===next))fail(name+' options')
   }else if(pos.length>2&&['string','timeframe','symbol','generic'].includes(type))fail(name+' positional options')
   matches.push({s:def[0].s,e:def.at(-1).e,next})
  }
  if(matches.length!==1)fail(name+' missing or ambiguous declaration')
  if(edits.some(e=>e.s===matches[0].s))fail(name+' duplicate declaration');edits.push(matches[0]);applied.push(name)
 }
 for(const e of edits.sort((a,b)=>b.s-a.s))source=source.slice(0,e.s)+e.next+source.slice(e.e)
 return {source,applied}
}

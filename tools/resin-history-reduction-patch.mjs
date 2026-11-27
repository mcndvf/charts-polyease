// Optimize only a statically proven, non-escaping temporary float array
// consumed exclusively by stdev after collecting absolute historical
// differences. Missing-history tails contribute no valid elements to that
// reduction. Preserve all actual iterations (including internal NA gaps),
// the ordinary per-bar loop budget and the original bound on array size.
export function pruneUnavailableHistoryTails(script,parse,proveHistory){
 if(![5,6].includes(script.version))return script
 const root=script.body,member=n=>n?.kind==='DotAccess'&&n.obj?.kind==='Identifier'?n.obj.name+'.'+n.attr:null
 const decls=new Map(),reads=new Map(),names=new Set(),rootDefs=new Map()
 const count=(map,name)=>map.set(name,(map.get(name)??0)+1)
 let budget=65536,blocked=false
 function scan(n){
  if(!n||typeof n!=='object')return
  if(--budget<0){blocked=true;return}
  if(n.kind==='Identifier'){names.add(n.name);count(reads,n.name)}
  if(['Assignment','VarDecl','FuncDecl','MethodDecl'].includes(n.kind)){names.add(n.name);count(decls,n.name)}
  if(['FuncDecl','MethodDecl'].includes(n.kind))for(const p of n.params??[]){names.add(p.name);count(decls,p.name)}
  if(n.kind==='ForStmt'||n.kind==='ForInStmt'){for(const key of ['varName','indexName','valueName'])if(n[key]){names.add(n[key]);count(decls,n[key])}}
  if(n.kind==='TupleDestructure')for(const name of n.names??[]){names.add(name);count(decls,name)}
  if(n.kind==='MethodDecl'&&['stdev','push'].includes(n.name))blocked=true
  if(n.kind==='CallExpr'&&(member(n.callee)?.startsWith('request.')||n.callee?.kind==='Identifier'&&['strategy','library'].includes(n.callee.name)))blocked=true
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')scan(v)
 }
 scan(script)
 if(blocked||['bar_index','barstate','array','math','na','nz'].some(n=>decls.has(n)))return script
 for(const n of root)if(n.kind==='Assignment'&&n.operator==='='&&n.line>=0&&decls.get(n.name)===1)rootDefs.set(n.name,n)
 const trackers=new Map()
 let changed=0
 const id=n=>n?.kind==='Identifier'?n.name:null
 const call=(n,name,count)=>n?.kind==='CallExpr'&&member(n.callee)===name&&n.args.length===count&&!n.kwargs.length
 function parsed(source,line){
  const body=parse('//@version='+script.version+'\n'+source).body
  function rebase(n){if(!n||typeof n!=='object')return;if(typeof n.line==='number')n.line=line;for(const v of Object.values(n))if(Array.isArray(v))v.forEach(rebase);else if(v&&typeof v==='object')rebase(v)}
  body.forEach(rebase);return body
 }
 function walk(body,outer=[]){
  for(let j=0;j<body.length;j++){
   const init=body[j],loop=body[j+1],next=body[j+2],a=init?.name
   if(changed<4&&init?.kind==='Assignment'&&init.operator==='='&&decls.get(a)===1&&reads.get(a)===2&&call(init.value,'array.new_float',0)&&loop?.kind==='ForStmt'&&loop.start.kind==='NumberLiteral'&&loop.start.value===0&&!loop.step&&loop.body.length===1&&rootDefs.has(id(loop.end))&&next?.kind==='Assignment'&&next.operator==='='){
    const push=loop.body[0]?.kind==='ExprStmt'?loop.body[0].expr:null,reduce=next.value?.kind==='BinOp'&&next.value.op==='*'?next.value.left:next.value
    const arg=push?.args?.[0],diff=arg?.args?.[0],left=diff?.left,right=diff?.right,series=id(left?.obj),off=id(right?.index?.right),idx=loop.varName
    if(call(push,a+'.push',1)&&call(reduce,a+'.stdev',0)&&call(arg,'math.abs',1)&&diff?.kind==='BinOp'&&diff.op==='-'&&left?.kind==='IndexAccess'&&right?.kind==='IndexAccess'&&id(right.obj)===series&&id(left.index)===idx&&right.index?.kind==='BinOp'&&right.index.op==='+'&&id(right.index.left)===idx&&rootDefs.has(series)&&rootDefs.get(series).line<loop.line&&outer.includes(off)&&off!==idx&&proveHistory(left,right,series)){
     let tracker=trackers.get(series)
     if(!tracker){
      let k=0,name;do{name='peHistoryFirstValid'+k++}while(names.has(name))
      names.add(name);tracker={name,after:rootDefs.get(series),nodes:parsed('var int '+name+' = na\nif na('+name+') and not na('+series+')\n    '+name+' := bar_index',rootDefs.get(series).line)}
      trackers.set(series,tracker)
     }
     // Only prune an ascending integer range that could fit the original
     // collection limit, and only when the outer offset is nonnegative.
     // An unavailable prefix is represented by an empty accumulator.
     const end=id(loop.end)
     const guard='if '+end+' >= 0 and '+end+' < 4096 and '+end+' == math.floor('+end+') and '+off+' >= 0 and '+off+' <= 4096 and '+off+' == math.floor('+off+') and '+idx+' + '+off+' > bar_index - nz('+tracker.name+',bar_index+1)\n    break'
     loop.body.unshift(...parsed(guard,loop.line));changed++
    }
   }
   if(init.kind==='IfStmt'){walk(init.thenBody,outer);for(const e of init.elifClauses??[])walk(e.body,outer);if(init.elseBody)walk(init.elseBody,outer)}
   if(init.kind==='ForStmt')walk(init.body,[...outer,init.varName])
  }
 }
 for(const stmt of root)if(stmt.kind==='IfStmt'&&member(stmt.condition)==='barstate.islast')walk(stmt.thenBody)
 if(changed)script.body=root.flatMap(s=>[s,...[...trackers.values()].filter(t=>t.after===s).flatMap(t=>t.nodes)])
 return script
}

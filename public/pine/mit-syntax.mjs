// Independent full-consumption grammar for the public numeric subset.
// The upstream parser recovers from some malformed input; never execute a
// recovered AST. Compare structure and values, not source-position metadata.
const fail=()=>{throw Error('Unsupported or invalid Pine subset syntax')}
const binary=new Map([['or',1],['and',2],['==',3],['!=',3],['>',4],['<',4],['>=',4],['<=',4],['+',5],['-',5],['*',6],['/',6],['%',6]])
const id=name=>({type:'Identifier',name})
const lit=(value,kind)=>({type:'Literal',value,kind})
const token=/[ \t]+|\/\/[^\n]*|\n|[A-Za-z_][A-Za-z0-9_]*|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|"(?:[^"\\\n]|\\["\\])*"|'(?:[^'\\\n]|\\['\\])*'|#[0-9a-fA-F]{8}(?![0-9a-fA-F])|#[0-9a-fA-F]{6}(?![0-9a-fA-F])|=>|:=|\+=|-=|\*=|\/=|%=|==|!=|>=|<=|[()+*/%.,?=:<>\[\]-]/gy
function tokenize(source){
 let pos=0,lineStart=true,indent=0;const out=[]
 while(pos<source.length){
  token.lastIndex=pos;const m=token.exec(source);if(!m)fail()
  const s=m[0];pos=token.lastIndex
  if(/^[ \t]/.test(s)){if(lineStart)indent+=s.replace(/\t/g,'    ').length;continue}
  if(s.startsWith('//'))continue
  if(s==='\n'){out.push(s);lineStart=true;indent=0;continue}
  if(lineStart){if(indent)out.push('INDENT:'+indent);lineStart=false}
  out.push(s);if(out.length>4096)fail()
 }
 return out
}
export function strictSubset(source){
 const tokens=tokenize(source),body=[];let i=0,depth=0
 const peek=()=>tokens[i],get=()=>tokens[i++],eat=s=>peek()===s&&(++i,true),need=s=>{if(!eat(s))fail()}
 const assignments=[':=','+=','-=','*=','/=','%=']
 const identifier=s=>typeof s==='string'&&/^[A-Za-z_][A-Za-z0-9_]*$/.test(s)&&!['if','for','while','switch','var','varip','let','const','import','export','type','method','return','and','or','not','true','false','na'].includes(s)
 function atom(){
  const t=get()
  if(t==='('){const x=expression();need(')');return x}
  if(t==='['){
   const elements=[]
   do{elements.push(expression());if(elements.length>8)fail()}while(eat(','))
   need(']');return {type:'ArrayExpression',elements}
  }
  if(t==='switch'){
   const discriminant=peek()==='\n'?null:expression(),cases=[]
   while(peek()==='\n'&&tokens[i+1]==='INDENT:4'){
    get();get();const test=peek()==='=>'?null:expression();need('=>')
    cases.push({type:'SwitchCase',test,consequent:expression()})
    if(cases.length>16)fail()
   }
   if(!cases.length)fail()
   return {type:'SwitchExpression',...(discriminant?{discriminant}:{}),cases}
  }
  if(['not','+','-'].includes(t))return {type:'UnaryExpression',operator:t,argument:expression(7),prefix:true}
  if(typeof t==='string'&&/^#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(t))return lit(t,'color')
  if(t==='true'||t==='false')return lit(t==='true','boolean')
  if(t==='na'&&peek()!=='(')return lit(null,'na')
  if(t==='na'&&peek()==='(')return id(t)
  if(typeof t==='string'&&/^(?:\d|\.\d)/.test(t)){const n=Number(t);if(!Number.isFinite(n))fail();return lit(n,'number')}
  if(typeof t==='string'&&/^["']/.test(t))return lit(t.slice(1,-1).replace(/\\(["'\\])/g,'$1'),'string')
  if(identifier(t))return id(t)
  fail()
 }
 function expression(min=0){
  if(++depth>40)fail()
  let x=atom()
  while(true){
   if(eat('.')){const t=get();if(!identifier(t))fail();x={type:'MemberExpression',object:x,property:id(t),computed:false};continue}
   if(eat('[')){const p=expression();need(']');x={type:'MemberExpression',object:x,property:p,computed:true};continue}
   let typeArguments
   if(x.type==='MemberExpression'&&!x.computed&&['array','matrix','map'].includes(x.object.name)&&x.property.name==='new'&&peek()==='<'){
    get();const types=[],count=x.object.name==='map'?2:1
    for(let k=0;k<count;k++){if(k)need(',');const t=get();if(!['float','int','bool','string'].includes(t))fail();types.push(t)}
    need('>');if(peek()!=='(')fail()
    typeArguments=types.map(name=>({type:'TypeAnnotation',name}))
   }
   if(eat('(')){
    const args=[]
    if(!eat(')')){
     while(true){
      if(identifier(peek())&&tokens[i+1]==='='){const k=id(get());need('=');args.push({type:'AssignmentExpression',operator:'=',left:k,right:expression()})}
      else args.push(expression())
      if(eat(')'))break
      need(',')
     }
    }
    x={type:'CallExpression',callee:x,arguments:args,...(typeArguments?{typeArguments}:{})};continue
   }
   const op=peek(),precedence=binary.get(op)
   if(precedence===undefined||precedence<min)break
   get();x={type:'BinaryExpression',operator:op,left:x,right:expression(precedence+1)}
  }
  if(min===0&&eat('?')){const consequent=expression();need(':');x={type:'ConditionalExpression',test:x,consequent,alternate:expression()}}
  depth--;return x
 }
 function controlStatement(level){
  if(level>16)fail()
  if(eat('if')){
   const test=expression(),consequent=block(level+4)
   let alternate=null
   const pos=i
   if(eat('\n')&&(level===0||eat('INDENT:'+level))&&eat('else'))alternate=block(level+4)
   else i=pos
   return {type:'IfStatement',test,consequent,...(alternate?{alternate}:{})}
  }
  if(eat('for')){
   let left
   if(eat('[')){const a=get();need(',');const b=get();need(']');if(!identifier(a)||!identifier(b)||a===b)fail();left=[id(a),id(b)]}
   else{const n=get();if(!identifier(n))fail();left=id(n)}
   if(eat('in'))return {type:'ForInStatement',left,right:expression(),body:block(level+4)}
   if(Array.isArray(left))fail()
   const n=left.name
   need('=');const start=expression();need('to');const end=expression(),update=eat('by')?expression():null
   return {type:'ForStatement',init:{type:'AssignmentExpression',operator:'=',left:id(n),right:start},test:{type:'BinaryExpression',operator:'<=',left:id(n),right:end},...(update?{update}:{}),body:block(level+4)}
  }
  if(eat('while'))return {type:'WhileStatement',test:expression(),body:block(level+4)}
  fail()
 }
 function block(level,fn=false){
  if(level>16)fail()
  const statements=[]
  while(peek()==='\n'&&tokens[i+1]==='INDENT:'+level){
   get();get()
   let stmt
   if(['if','for','while'].includes(peek())&&!fn)stmt=controlStatement(level)
   else if(identifier(peek())&&assignments.includes(tokens[i+1])){
    const n=get(),operator=get();stmt={type:'ExpressionStatement',expression:{type:'AssignmentExpression',operator,left:id(n),right:expression()}}
   }else if(identifier(peek())&&tokens[i+1]==='='){
    const n=get();need('=');stmt={type:'VariableDeclaration',id:id(n),init:expression(),kind:'let'}
   }else{
    const e=expression()
    if(!fn&&(e.type!=='CallExpression'||!['array','table','line','box','label','strategy','runtime'].includes(e.callee?.object?.name)))fail()
    stmt={type:'ExpressionStatement',expression:e}
   }
   statements.push(stmt);if(statements.length>16)fail()
  }
  if(!statements.length)fail()
  return {type:'BlockStatement',body:statements}
 }
 while(i<tokens.length){
  if(eat('\n'))continue
  if(eat('type')){
   const n=get();if(!identifier(n))fail()
   const fields=[]
   while(peek()==='\n'&&tokens[i+1]==='INDENT:4'){
    get();get();const typ=get();if(!['float','int','bool','string'].includes(typ))fail();const f=get();if(!identifier(f))fail()
    const init=eat('=')?expression():null
    fields.push({type:'VariableDeclaration',id:id(f),init,kind:'let',typeAnnotation:{type:'TypeAnnotation',name:typ}})
    if(fields.length>8)fail()
   }
   if(!fields.length)fail()
   body.push({type:'TypeDefinition',name:n,fields})
  }else if(eat('method')){
   const n=get();if(!identifier(n))fail();need('(')
   const typ=get(),receiver=get();if(!identifier(typ)||!identifier(receiver))fail();need(')');need('=>');need('\n');need('INDENT:4')
   const e=expression()
   body.push({type:'FunctionDeclaration',id:id(n),params:[{...id(receiver),typeAnnotation:{type:'TypeAnnotation',name:typ}}],body:{type:'BlockStatement',body:[{type:'ExpressionStatement',expression:e}]},isMethod:true})
  }else if(['if','for','while'].includes(peek())){
   body.push(controlStatement(0))
  }else if(eat('[')){
   const names=[]
   do{const n=get();if(!identifier(n))fail();names.push(id(n));if(names.length>8)fail()}while(eat(','))
   need(']');need('=');body.push({type:'VariableDeclaration',id:names,init:expression(),kind:'let'})
  }else if(identifier(peek())&&identifier(tokens[i+1])&&tokens[i+2]==='='){
   const typ=get(),n=get();need('=');body.push({type:'VariableDeclaration',id:id(n),init:expression(),kind:'let',typeAnnotation:{type:'TypeAnnotation',name:typ}})
  }else if(peek()==='array'&&tokens[i+1]==='<'){
   get();need('<');const typ=get();if(!['float','int','bool','string'].includes(typ))fail();need('>');const n=get();if(!identifier(n))fail();need('=')
   body.push({type:'VariableDeclaration',id:id(n),init:expression(),kind:'let',typeAnnotation:{type:'TypeAnnotation',name:'array',arguments:[{type:'TypeAnnotation',name:typ}]}})
  }else if(['var','varip'].includes(peek())){
   const kind=get();let annotation
   if(eat('array')){need('<');const typ=get();if(!['float','int','bool','string'].includes(typ))fail();need('>');annotation={type:'TypeAnnotation',name:'array',arguments:[{type:'TypeAnnotation',name:typ}]}}
   else if(identifier(peek())&&identifier(tokens[i+1]))annotation={type:'TypeAnnotation',name:get()}
   const n=get();if(!identifier(n))fail();need('=')
   body.push({type:'VariableDeclaration',id:id(n),init:expression(),kind,...(annotation?{typeAnnotation:annotation}:{})})
  }else if(identifier(peek())&&assignments.includes(tokens[i+1])){const n=get(),operator=get();body.push({type:'ExpressionStatement',expression:{type:'AssignmentExpression',operator,left:id(n),right:expression()}})}
  else if(identifier(peek())&&tokens[i+1]==='='){const name=get();need('=');body.push({type:'VariableDeclaration',id:id(name),init:expression(),kind:'let'})}
  else {
   const saved=i,params=[]
   let header=null
   if(identifier(peek())&&tokens[i+1]==='('){
    const n=get();get();let ok=true
    if(!eat(')')){
     while(true){
      if(!identifier(peek())){ok=false;break}
      const first=get()
      if(identifier(peek())){if(!['float','int','bool','string'].includes(first)){ok=false;break}params.push({...id(get()),typeAnnotation:{type:'TypeAnnotation',name:first}})}
      else params.push(id(first))
      if(params.length>8){ok=false;break}
      if(eat(')'))break
      if(!eat(',')){ok=false;break}
     }
    }
    if(ok&&eat('=>'))header={type:'FunctionDeclaration',id:id(n),params,body:peek()==='\n'?block(4,true):expression()}
   }
   if(header)body.push(header)
   else{
   i=saved
   const e=expression()
   if(eat(':=')){if(e.type!=='MemberExpression'||e.computed)fail();body.push({type:'ExpressionStatement',expression:{type:'AssignmentExpression',operator:':=',left:e,right:expression()}})}
   else if(eat('=>')){
    if(e.type!=='CallExpression'||e.callee.type!=='Identifier'||e.arguments.some(a=>a.type!=='Identifier')||e.arguments.length>8)fail()
    body.push({type:'FunctionDeclaration',id:e.callee,params:e.arguments,body:peek()==='\n'?block(4,true):expression()})
   }else body.push({type:'ExpressionStatement',expression:e})
   }
  }
  if(i<tokens.length)need('\n')
  if(body.length>128)fail()
 }
 return body
}
export function assertExactAst(source,ast){
 const clean=x=>JSON.stringify(x,(k,v)=>['loc','start','end','raw'].includes(k)?undefined:v)
 // Compare canonical key order, since the vendor parser may order keys differently.
 const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).filter(k=>!['loc','start','end','raw'].includes(k)).sort().map(k=>[k,canonical(x[k])])):x
 if(clean(canonical(strictSubset(source)))!==clean(canonical(ast.body)))fail()
}
// One version-directive grammar for executors, editor checks and usage
// metadata. TradingView accepts spaces around "@version" and "="; rewrite
// such a directive to the canonical form instead of rejecting it as missing.
const versionDirective=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/gm
export function canonicalPineVersion(source){return String(source??'').replace(/\r\n?/g,'\n').replace(versionDirective,'//@version=$1')}
export function pineVersionOf(source){
 const m=/^[ \t]*\/\/[ \t]*@version[ \t]*=[ \t]*(\d+)[ \t]*$/m.exec(String(source??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n'))
 return m&&/^[1-6]$/.test(m[1])?m[1]:'unknown'
}

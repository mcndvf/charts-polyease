// Copy/paste damage repair at the shared import boundary. Only edits that
// cannot change what a valid script computes are made:
//  - invisible format characters (zero-width space/joiners, word joiner, BOM)
//    are removed from code, where Pine never accepts them;
//  - non-ASCII spaces (NBSP, figure/thin/narrow spaces) in code become spaces;
//  - typographic quotes used as string delimiters in code become ASCII quotes;
//  - a uniform indentation shared by every non-blank line is removed, because
//    Pine requires top-level statements at column 0.
// Comments and string contents are never modified.
const invisible=/[\u200b\u200c\u200d\u2060\ufeff]/
const space=/[\u00a0\u2000-\u200a\u202f\u205f]/
const smartDouble=new Set(['\u201c','\u201d','\u201e','\u201f'])
const smartSingle=new Set(['\u2018','\u2019','\u201a','\u201b'])

function repairCharacters(src,fixes){
 let out='',i=0
 while(i<src.length){
  const c=src[i]
  if(c==='/'&&src[i+1]==='/'){const end=src.indexOf('\n',i);const stop=end<0?src.length:end;out+=src.slice(i,stop);i=stop;continue}
  if(c==='"'||c==="'"||smartDouble.has(c)||smartSingle.has(c)){
   const ascii=c==='"'||smartDouble.has(c)?'"':"'"
   // An ASCII-opened string keeps typographic quotes as content.
   const closers=c===ascii?new Set([ascii]):ascii==='"'?new Set(['"',...smartDouble]):new Set(["'",...smartSingle])
   if(c!==ascii)fixes.add('typographic_quotes')
   out+=ascii;i++
   while(i<src.length&&src[i]!=='\n'){
    if(src[i]==='\\'&&i+1<src.length&&src[i+1]!=='\n'){out+=src[i]+src[i+1];i+=2;continue}
    if(closers.has(src[i])){if(src[i]!==ascii)fixes.add('typographic_quotes');out+=ascii;i++;break}
    out+=src[i++]
   }
   continue
  }
  if(invisible.test(c)){fixes.add('invisible_characters');i++;continue}
  if(space.test(c)){fixes.add('nonstandard_spaces');out+=' ';i++;continue}
  out+=c;i++
 }
 return out
}

// A single fenced Pine block is a common clipboard wrapper, not Pine code.
function unwrapFence(src,fixes){
 const m=/^[ \t\n]*```(?:pine(?:script)?|pinescript)?[ \t]*\n([\s\S]*?)\n[ \t]*```[ \t\n]*$/i.exec(src)
 if(!m||/^[ \t]*```/m.test(m[1]))return src
 fixes.add('markdown_fence');return m[1]
}
function dedent(src,fixes){
 const lines=src.split('\n'),body=lines.filter(l=>l.trim()&&!/^\s*\/\//.test(l))
 // Unindented version/license comments must not hide uniformly indented code.
 if(!body.length)return src
 let prefix=/^[ \t]*/.exec(body[0])[0]
 for(const l of body){if(!prefix)break;while(prefix&&!l.startsWith(prefix))prefix=prefix.slice(0,-1)}
 if(!prefix)return src
 fixes.add('uniform_indentation')
 return lines.map(l=>l.startsWith(prefix)?l.slice(prefix.length):l.trimStart()).join('\n')
}

// Text copied above the //@version line (a script title, author or page
// label) is commented out, only when no line there can be Pine code.
const statement=/=|^[ \t]*(?:if|for|while|switch|var|varip|import|export|type|method|indicator|strategy|library|study)\b|^[ \t]*[A-Za-z_][\w.]*[ \t]*\(.*\)[ \t]*$/
function commentLeadingText(src,fixes){
 const lines=src.split('\n'),at=lines.findIndex(l=>/^\/\/[ \t]*@version[ \t]*=[ \t]*\d+[ \t]*$/.test(l))
 if(at<1)return src
 const before=lines.slice(0,at).filter(l=>l.trim()&&!/^[ \t]*\/\//.test(l))
 if(!before.length||before.some(l=>statement.test(l)))return src
 fixes.add('leading_text')
 return lines.map((l,i)=>i<at&&l.trim()&&!/^[ \t]*\/\//.test(l)?'// '+l:l).join('\n')
}
// A v5/v6 script still declared with study(): TradingView renamed it to
// indicator() in v5. Bodies without v5 namespaces are v4 code and are left
// for the v4 converter instead.
function renameStudy(src,fixes){
 if(!/^\/\/[ \t]*@version[ \t]*=[ \t]*[56][ \t]*$/m.test(src)||/^(?:indicator|strategy|library)[ \t]*\(/m.test(src))return src
 if(!/^study[ \t]*\(/m.test(src)||!/\b(?:ta|math|request|str)\.[a-z]/.test(src))return src
 fixes.add('study_declaration')
 return src.replace(/^study([ \t]*\()/m,'indicator$1')
}
// Returns {source,fixes} when anything was repaired, otherwise null.
export function normalizePastedPine(source){
 if(typeof source!=='string'||!source)return null
 const fixes=new Set()
 const unified=unwrapFence(source.replace(/\r\n?/g,'\n'),fixes)
 const result=renameStudy(commentLeadingText(dedent(repairCharacters(unified,fixes),fixes),fixes),fixes)
 if(!fixes.size)return null
 return {source:result,fixes:[...fixes]}
}

// Source packs supplied by the user, pinned by exact owner/name/version.
// No network, import hooks, generated JS or implicit source downloads.
const libraryId=/^[A-Za-z_][A-Za-z0-9_]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/
export const HISTORICAL_LIBRARY_MAX=131072, HISTORICAL_LIBRARY_TOTAL=524288
export function validPineLibraries(packs,{historical=false}={}){
 return Array.isArray(packs)&&packs.length<=(historical?32:8)&&new Set(packs.map(x=>x?.id)).size===packs.length&&packs.every(x=>x&&typeof x==='object'&&Object.keys(x).length===2&&typeof x.id==='string'&&(historical?/^[A-Za-z_][A-Za-z0-9_-]{0,63}\/[A-Za-z_][A-Za-z0-9_]{0,63}\/[1-9][0-9]{0,8}$/.test(x.id):libraryId.test(x.id))&&typeof x.source==='string'&&x.source.length>0&&x.source.length<=(historical?HISTORICAL_LIBRARY_MAX:16384))&&packs.reduce((n,x)=>n+x.source.length,0)<=(historical?HISTORICAL_LIBRARY_TOTAL:32768)
}
export function splitPineImports(source){
 if(typeof source!=='string'||source.length>16384)throw Error('Invalid Pine source size')
 const lines=source.replace(/\r\n?/g,'\n').split('\n'),imports=[],aliases=new Set()
 const code=lines.map(line=>{
  if(!/^\s*import\b/.test(line))return line
  const m=/^import\s+([A-Za-z_][A-Za-z0-9_]*\/[A-Za-z_][A-Za-z0-9_]*\/[1-9][0-9]*)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*(?:\/\/.*)?$/.exec(line)
  if(!m||!libraryId.test(m[1])||imports.length>=8)throw Error('Invalid Pine import')
  const alias=m[2]??m[1].split('/')[1]
  if(aliases.has(alias))throw Error('Duplicate Pine library alias')
  aliases.add(alias);imports.push({id:m[1],alias});return ''
 }).join('\n')
 return {code,imports}
}
export function libraryBody(pack){
 const {code,imports}=splitPineImports(pack.source.trimStart()),lines=code.split('\n')
 if(!/^\/\/@version=[56]\s*$/.test(lines[0]))throw Error('Pine library version required')
 const header=lines.findIndex((line,i)=>i>0&&!/^\s*(?:\/\/.*)?$/.test(line))
 if(header<0||!/^library\(\s*"[^"\\\n]{1,120}"\s*(?:,\s*overlay\s*=\s*(?:true|false)\s*)?\)\s*$/.test(lines[header]))throw Error('Invalid Pine library declaration')
 lines[header]='indicator("Library")'
 const exports=new Set()
 for(let i=header+1;i<lines.length;i++){
  if(!/^export\b/.test(lines[i]))continue
  const m=/^export\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(lines[i])
  if(!m||exports.has(m[1]))throw Error('Invalid library export')
  exports.add(m[1]);lines[i]=lines[i].replace(/^export\s+/,'')
 }
 if(!exports.size)throw Error('Library has no supported exports')
 return {code:lines.join('\n'),imports,exports}
}

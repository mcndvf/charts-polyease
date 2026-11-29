// Match only fields of an existing record. Exact and compact matches outrank
// multi-field keyword matches; whitespace separates independent search terms.
export const searchIdentity=value=>String(value??'').normalize('NFKC').normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC').toUpperCase().replace(/[\s._/-]+/g,'')
export function searchQuery(value){const text=String(value??'').normalize('NFKC').trim();return {compact:searchIdentity(text),tokens:text.split(/[\s:]+/).map(searchIdentity).filter(Boolean)}}
export function searchRank(query,{id='',ticker='',names=[],tags=[]}={}){
 const {compact:q,tokens}=typeof query==='string'?searchQuery(query):query
 if(!q)return 0
 const full=searchIdentity(id),symbol=searchIdentity(ticker),labels=names.filter(Boolean).map(searchIdentity),fields=[full,symbol,...labels].filter(Boolean)
 if(full===q)return 0
 if(symbol===q)return 1
 if(labels.includes(q))return 2
 if(symbol.startsWith(q))return 3
 if(full.startsWith(q)||labels.some(n=>n.startsWith(q)))return 4
 if(fields.some(n=>n.includes(q)))return 5
 const metadata=tags.filter(Boolean).map(searchIdentity)
 // Metadata tokens must be exact (IO must not match 'commodity', for example).
 // Every token must match this same record, never a combination of records.
 const reachable=new Set([0])
 for(let i=0;i<tokens.length;i++)if(reachable.has(i)){if(fields.some(n=>n.includes(tokens[i]))||metadata.includes(tokens[i]))reachable.add(i+1);for(let j=i+2;j<=tokens.length;j++)if(metadata.includes(tokens.slice(i,j).join('')))reachable.add(j)}
 if(tokens.length&&reachable.has(tokens.length))return 6
 // Languages without word separators: allow an exact asset + known market qualifier.
 if(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u.test(q)&&metadata.some(t=>t.length>1&&(q.endsWith(t)&&fields.includes(q.slice(0,-t.length))||q.startsWith(t)&&fields.includes(q.slice(t.length)))))return 6
 return 99
}
export const matchesSearch=(query,fields)=>searchRank(query,fields)!==99

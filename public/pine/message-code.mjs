// Stable 32-bit FNV-1a code for a fixed engine message text.
export function fnv(text){
 let h=0x811c9dc5
 for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}
 return 'e_'+h.toString(16).padStart(8,'0')
}

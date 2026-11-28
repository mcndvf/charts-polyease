// Fixed event vocabulary; never record source, symbols, names or alert expressions.
import {enqueue} from '../usage-transport.mjs'
export function migrationUsage(id,event,{error='none',once=false}={}){
 enqueue({kind:'migration',id,event,trigger:'manual',error,mode:'none',version:'none'},once)
}

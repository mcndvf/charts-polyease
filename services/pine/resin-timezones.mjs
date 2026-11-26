// Pinned IANA tzdata in the guest, not a browser callback or an implicit UTC fallback.
import moment from 'moment-timezone'
export const tzdataVersion=moment.tz.dataVersion
export function installResinTimezones(){
 const DateTimeFormat=class {
  constructor(locale,options){
   const z=options?.timeZone
   if(typeof z!=='string'||!moment.tz.zone(z))throw new RangeError('Unknown timezone: '+z)
   this.zone=moment.tz.zone(z)
  }
  formatToParts(date){
   const ms=Number(date)
   if(!Number.isFinite(ms))throw new RangeError('Invalid time value')
   const shifted=new Date(ms-this.zone.utcOffset(ms)*60000)
   return Object.entries({year:shifted.getUTCFullYear(),month:shifted.getUTCMonth()+1,day:shifted.getUTCDate(),hour:shifted.getUTCHours(),minute:shifted.getUTCMinutes(),second:shifted.getUTCSeconds()}).map(([type,value])=>({type,value:String(value)}))
  }
 }
 Object.defineProperty(globalThis,'Intl',{value:Object.freeze({DateTimeFormat}),writable:false,configurable:false})
}

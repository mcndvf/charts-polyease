// The share subject is independent of the app used to deliver the link.
import {isLocale} from './i18n/locales.mjs'

export const SHARE_TYPES=Object.freeze(['chart','leader','wallet','portfolio','fill'])
export function readShareType(params){
 const values=params.getAll('share')
 return values.length===1&&SHARE_TYPES.includes(values[0])?values[0]:null
}

// Callers supply a newly built public destination, never the browser's current URL.
export function userShareUrl(href,type,locale){
 const origin='https://chats.polyease.app',url=new URL(href,origin)
 if(url.origin!==origin||url.username||url.password||!SHARE_TYPES.includes(type))throw Error('invalid_share_link')
 url.searchParams.set('share',type)
 if(isLocale(locale))url.searchParams.set('app-lang',locale)
 return url.href
}

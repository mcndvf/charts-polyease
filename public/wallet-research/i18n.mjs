// Wallet research follows the site-wide language (charts.locale.v1); there is no page-level switcher.
import {locale,translate,translateEnglish} from '../i18n/runtime.mjs?v=site-i18n-20261207'
export {locale}
const LOCAL=new Set(['ar','de','es','fr','hi','id','ja','ko','pt-BR','ru','th','tr','uk','vi','zh-Hant'])
let table={}
if(typeof window!=='undefined'&&LOCAL.has(locale)){
 try{table=(await import('./locales/'+locale+'.mjs?v=1')).default}catch(e){console.warn('Wallet research strings unavailable',locale,e)}
}
export function useTable(data){table=data??{}}
// zh: Simplified source, en: English, hant: optional Traditional Chinese.
export function pick(zh,en,hant,language=locale){
 if(language==='zh-Hans')return zh
 if(language==='en')return en
 if(Object.hasOwn(table,zh))return table[zh]
 if(language==='zh-Hant'){if(hant)return hant;const v=translate(zh,'zh-Hant');return v}
 const v=translate(zh,language);return v!==zh?v:translateEnglish(en,language)
}

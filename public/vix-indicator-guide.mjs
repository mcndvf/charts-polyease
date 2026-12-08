import {pineExamples} from './pine/ux.mjs'
import {isVixIndicator} from './vix-indicator-ids.mjs'
import {locale,translate} from './i18n/runtime.mjs'
export function vixSetting(id){
 const e=isVixIndicator(id)&&pineExamples(true,'en').find(x=>x.id===id)
 return e?{name:e.name,source:e.source,mode:e.mode,placement:e.placement,input:'raw',runOnOpen:true}:null
}
export function vixGuide(id,lang=locale){
 if(!isVixIndicator(id))return null
 const e=pineExamples(true,lang).find(x=>x.id===id),en=pineExamples(true,'en').find(x=>x.id===id),zh=pineExamples(true,'zh-Hans').find(x=>x.id===id),tw=pineExamples(true,'zh-Hant').find(x=>x.id===id)
 const proxy=id==='williams-vix-fix'
 return {name:id,code:e.name,english:en.name,label:e.label,group:['vix-risk','vix-term-ratio','vvix-ratio'].includes(id)?'risk':'volatility',level:'advanced',detail:e.description,how:e.description,caution:proxy?e.description:translate('VIX 等官方历史数据',lang),specific:true,params:[],main:false,pine:true,keywords:[id,e.name,e.label,e.description,zh.label,tw.label,zh.description,tw.description,en.description,'VIX','恐慌指数','恐慌指數','波动率指数','波動率指數','volatility index',id==='vix-term-ratio'?'VIX3M':'',id==='vvix-ratio'?'VVIX':''].join(' ').toLowerCase(),source:proxy?'Williams Vix Fix (OHLCV)':'CBOE · Pine'}
}

import {preparePineSource} from '../migrate/pine.mjs'
import {migrationPeriod} from '../migrate/name-map.mjs'
// Explicit standalone script-condition type. Never interpreted by the normal
// browser scanner, historical reconstruction, or the visual condition editor.
export const isPineAlert=expression=>expression?.op==='pineAlert'
export function validatePineAlert(expression){
 if(!expression||Object.keys(expression).some(k=>!['op','source','title','period','lookback','engine'].includes(k))||!isPineAlert(expression)||expression.engine!==undefined&&!['mit','resin'].includes(expression.engine)||typeof expression.source!=='string'||expression.source.length>(expression.engine==='resin'?65536:16384)||!/^\s*\/\/@version=[56][ \t]*\r?\n/.test(expression.source)||typeof expression.title!=='string'||!expression.title.trim()||expression.title.length>120||/[\u0000-\u001f\u007f]/.test(expression.title)||!['1m','5m','15m','1h','4h','1d'].includes(expression.period)||!Number.isSafeInteger(expression.lookback)||expression.lookback<2||expression.lookback>500)throw Error('invalid_pine_alert')
 return expression
}

// Import only: never change a saved alert's code or engine during evaluation.
export function preparePineAlertExpression(expression,{catalog=[],engine}={}){
 if(!isPineAlert(expression)||Object.keys(expression).some(k=>!['op','source','title','period','lookback','engine','inputValues'].includes(k)))throw Error('invalid_pine_alert')
 const {inputValues,...raw}=expression,requested=engine??raw.engine
 if(requested!==undefined&&!['auto','mit','resin'].includes(requested))throw Error('invalid_pine_alert')
 const prepared=preparePineSource(raw.source,{catalog,inputValues})
 const selected=requested==='auto'||requested===undefined?(prepared.source.length>16384?'resin':'mit'):requested
 return validatePineAlert({...raw,source:prepared.source,period:migrationPeriod(raw.period,{monitor:true}).period,engine:selected})
}

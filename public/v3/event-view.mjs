import {baseLocale,translateEnglish} from '../i18n/runtime.mjs'
// Presentation only: the verified snapshot is the sole source of all displayed facts.
export const eventText=(lang,en,tw,zh)=>baseLocale(lang)==='en'?translateEnglish(en,lang):lang==='zh-Hant'?tw:zh;
export function eventPresentation(snapshot,lang){
 const t=(...args)=>eventText(lang,...args),rule=snapshot.rule??{},ev=snapshot.evaluation??{},expr=rule.expression??{};
 const template=(en,tw,zh,values)=>baseLocale(lang)==='en'?translateEnglish(en,lang).replace(/⟦(\d+)⟧/g,(_,i)=>String(values[Number(i)])):lang==='zh-Hant'?tw:zh;
 const periods={ '1m':t('1 min','1 分鐘','1 分钟'),'5m':t('5 min','5 分鐘','5 分钟'),'15m':t('15 min','15 分鐘','15 分钟'),'30m':t('30 min','30 分鐘','30 分钟'),'1h':t('1 hour','1 小時','1 小时'),'4h':t('4 hours','4 小時','4 小时'),'1d':t('1 day','1 天','1 天'),'1w':t('1 week','1 週','1 周')};
 const period=p=>periods[p]??p??'';
 const labels={close:t('Closing price','收盤價','收盘价'),volume:t('Trading volume','成交量','成交量'),funding:t('Funding rate','資金費率','资金费率'),openInterest:t('Open interest','未平倉量','未平仓量'),basis:t('Basis','基差','基差'),drawing:t('Chart line price','圖表畫線價格','图表画线价格'),stability:t('Market stability','市場穩定度','市场稳定度')};
 const num=(v,percent=false)=>typeof v==='number'&&Number.isFinite(v)?(percent?Number((v*100).toPrecision(8))+'%':String(Number(v.toPrecision(10)))):t('Unavailable','暫無資料','暂无数据');
 const indicatorNames={RSI:t('RSI (relative strength)','RSI（相對強弱）','RSI（相对强弱）'),EMA:t('EMA (exponential moving average)','EMA（指數移動平均線）','EMA（指数移动平均线）'),SMA:t('SMA (moving average)','SMA（移動平均線）','SMA（移动平均线）'),MACD:t('MACD (trend momentum)','MACD（趨勢動能）','MACD（趋势动能）'),VOL:t('Volume average','平均成交量','平均成交量')};
 const operand=(o,percent=false)=>{if(!o)return '';if(o.kind==='constant')return num(o.value,percent);const name=o.kind==='financial'?o.series:o.kind==='indicator'?(indicatorNames[o.name]??o.name)+(o.params?.length?' ('+o.params.join(', ')+')':'')+(o.field&&o.field!=='p0'?' · '+o.field:''):labels[o.kind]??o.kind??'';return [o.market,period(o.period),name+(o.kind==='stability'&&o.field?' · '+o.field:''),o.scale&&o.scale!==1?'× '+o.scale:''].filter(Boolean).join(' ')};
 const ops={gt:t('is above','高於','高于'),gte:t('is at least','大於或等於','大于或等于'),lt:t('is below','低於','低于'),lte:t('is at most','小於或等於','小于或等于'),crossUp:t('crosses above','向上突破','向上突破'),crossDown:t('crosses below','向下跌破','向下跌破'),between:t('is between','介於','介于')};
 const state=hit=>hit===true?t('Met','已符合','已符合'):hit===false?t('Not met','未符合','未符合'):t('Unknown','無法判斷','无法判断');
 function node(n={},e={}){
  const op=n.op??e.op,children=Array.isArray(e.children)?e.children:[];
  let title,detail='';
  if(op==='pineAlert'){title=t('Custom indicator alert: ','自訂指標提醒：','自定义指标提醒：')+(n.title??'');detail=template('The script checked ⟦0⟧ candles. Its recorded condition was ⟦1⟧.','腳本檢查 '+period(n.period)+' K 線，記錄的條件結果為'+state(e.hit)+'。','脚本检查 '+period(n.period)+' K 线，记录的条件结果为'+state(e.hit)+'。',[period(n.period),state(e.hit)])}
  else if(op==='and')title=t('All conditions must be met','所有條件均須符合','所有条件均须符合');
  else if(op==='or')title=t('At least one condition must be met','至少一項條件符合','至少一项条件符合');
  else if(op==='not')title=t('The following condition must not be met','下列條件須不符合','下列条件须不符合');
  else if(op==='consecutive')title=template('Must hold for ⟦0⟧ consecutive ⟦1⟧ candles','連續 '+n.count+' 根 '+period(n.period)+' K 線符合','连续 '+n.count+' 根 '+period(n.period)+' K 线符合',[n.count,period(n.period)]);
  else if(op==='timeWindow')title=template('During ⟦0⟧–⟦1⟧ UTC','UTC '+n.start+'–'+n.end+' 時段內','UTC '+n.start+'–'+n.end+' 时段内',[n.start,n.end]);
  else if(ops[op]){const pct=['funding','basis'].includes(n.left?.kind)||['funding','basis'].includes(n.right?.kind);title=[operand(n.left,pct),ops[op],operand(n.right,pct),op==='between'?t('and','至','至')+' '+operand(n.upper,pct):''].filter(Boolean).join(' ');detail=t('Recorded values: ','當時數值：','当时数值：')+num(e.left?.value,pct)+' / '+num(e.right?.value,pct)+(op==='between'?' / '+num(e.upper?.value,pct):'');if(op==='crossUp'||op==='crossDown')detail+=t(' · Previous: ',' · 上一筆：',' · 上一笔：')+num(e.priorLeft?.value,pct)+' / '+num(e.priorRight?.value,pct)}
  else title=t('Condition details in original record','條件詳見原始記錄','条件详见原始记录');
  return {title,detail,state:state(e.hit),hit:e.hit,children:children.map((c,i)=>node(n.children?.[op==='consecutive'?0:i]??{},c))};
 }
 const modes={edge:t('Condition newly became true','條件由不符合轉為符合','条件由不符合转为符合'),once:t('First match of this rule version','此版本規則首次符合','此版本规则首次符合'),'once-per-bar':t('First match for this candle','本根 K 線首次符合','本根 K 线首次符合'),repeat:t('Condition matched under the repeat policy','條件符合，依重複提醒設定發出','条件符合，按重复提醒设置发出')};
 return {state:state(ev.hit),hit:ev.hit,mode:modes[snapshot.trigger?.policy?.mode]??t('See original record','詳見原始記錄','详见原始记录'),confirmed:rule.evaluationMode==='confirmed',provisional:rule.evaluationMode==='provisional',late:!!snapshot.recovery,condition:node(expr,{...(ev.evidence??{}),hit:ev.hit})};
}

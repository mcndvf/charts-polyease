import {pick} from './i18n.mjs?v=site-i18n-20261207'
const t=(a,b)=>pick(a,b)
export const known=Number.isFinite
export const unknown=()=>t('暂无数据','Not available')
export function entryExplanation(v,side){
 if(!known(v))return t('缺少价格数据，无法比较','Price data unavailable; cannot compare')
 if(Math.abs(v)<.005)return t('与该交易者的开仓均价基本相同','About the same as the trader’s entry')
 const cheaper=side==='long'?v>0:v<0
 return t('比开仓均价','Compared with entry: ')+(cheaper?t('低','lower by '):t('高','higher by '))+Math.abs(v).toFixed(2)+'% · '+(v>0?t('同方向入场价格更有利','More favorable for the same side'):t('同方向入场价格更不利','Less favorable for the same side'))
}
export function snapshotAge(at,now=Date.now()){
 if(!known(at))return t('更新时间未知','Update time unknown')
 const mins=Math.max(0,Math.floor((now-at)/60000))
 return (mins<1?t('不到1分钟前','Less than 1 min ago'):mins+t('分钟前',' min ago'))+(now-at>30*60000?t(' · 较旧，仅供观察',' · Older, observation only'):'')
}
export function evidenceLimits(m,now=Date.now()){
 const q=(m.qualified?.long??0)+(m.qualified?.short??0),f=m.flow?.[2],missing=[]
 if(q<2)missing.push(t('有足够历史证据的同类交易者不足2个','Fewer than two historically qualified wallets'))
 else if(!m.direction)missing.push(t('历史表现合格的钱包方向不一致','Qualified wallets disagree on direction'))
 const eligible=m.wallets.filter(w=>w.history?.qualified&&!w.partial&&now-w.at<=30*60000)
 if(q>=2&&m.direction&&(eligible.filter(w=>w.side===m.direction).length<2||eligible.filter(w=>w.side===m.direction).length*3<eligible.length*2))missing.push(t('及时且同方向的钱包数量或比例不足','Too few fresh same-side wallets or insufficient agreement'))
 if(!f?.coverage||!known(f.end)||now-f.end>15*60000)missing.push(t('近期成交记录缺失或较旧','Recent trade coverage missing or old'))
 if(m.direction&&!f?.intersection?.[m.direction]?.some(x=>eligible.some(w=>w.address===x.address)))missing.push(t('尚未确认合格钱包近期同向开仓或加仓','No confirmed recent same-side opening or addition by a qualified wallet'))
 return missing
}
export function marketSummary(m,money){
 const l=m.counts?.long??0,s=m.counts?.short??0,ql=m.qualified?.long??0,qs=m.qualified?.short??0
 const a=m.notionals?.long,b=m.notionals?.short
 const count=l+s?(l===s?t('多空钱包数量相同。','Equal numbers of long and short wallets.'):(l>s?t('持多仓的钱包更多（','More long wallets ('):t('持空仓的钱包更多（','More short wallets ('))+Math.max(l,s)+' vs '+Math.min(l,s)+(t('）。',').'))):t('记录中暂无持仓。','No positions in the recorded sample.')
 const funds=known(a)&&known(b)&&a+b>0?(a===b?t('多空持仓金额相同。','Long and short position values are equal.'):(a>b?t('多头持仓金额更大：','Larger long position value: '):t('空头持仓金额更大：','Larger short position value: '))+money(Math.max(a,b))+' vs '+money(Math.min(a,b))+(t('。','.'))):''
 const quality=ql+qs?t('有足够同标的同方向历史证据的钱包：多','Wallets with sufficient same-market, same-side historical evidence: long ')+ql+t('、空',' / short ')+qs+(t('。','.')):t('暂无钱包达到该标的专项历史证据要求。','No wallet meets the market-specific historical evidence requirements.')
 return [count,funds,quality].filter(Boolean).join(' ')
}

// Active-market research: exact venue identity, dated observations, no inferred historical OI.
const n=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x))?Number(x):null
const H=3600000
export function fundingSeries(raw,coin,binance=false,now=Date.now()){
 const symbol=binance?coin.split(':').at(-1):coin
 if(!Array.isArray(raw)||raw.length>500)throw Error('Invalid funding history')
 const out=new Map()
 for(const r of raw){const time=n(binance?r.fundingTime:r.time),rate=n(r.fundingRate);if((binance?r.symbol:r.coin)!==symbol||!Number.isSafeInteger(time)||time>now||time<now-7*24*H||rate===null)continue;out.set(time,{time,value:rate*100})}
 return [...out.values()].sort((a,b)=>a.time-b.time)
}
export function binanceOiSeries(raw,coin,now=Date.now()){
 if(!Array.isArray(raw)||raw.length>500)throw Error('Invalid OI history')
 const symbol=coin.split(':').at(-1),out=new Map()
 for(const r of raw){const time=n(r.timestamp),value=n(r.sumOpenInterest);if(r.symbol!==symbol||!Number.isSafeInteger(time)||time>now||time<now-7*24*H||value===null||value<0)continue;out.set(time,{time,value})}
 return [...out.values()].sort((a,b)=>a.time-b.time)
}
export function observeOi(rows,entry,now=Date.now()){
 const previous=Array.isArray(rows)?rows.filter(r=>Number.isSafeInteger(r.time)&&r.time<=now&&r.time>=now-7*24*H&&Number.isFinite(r.value)&&r.value>=0):[]
 const at=entry.statsAt,oi=entry.openInterest
 if(!Number.isSafeInteger(at)||at>now||now-at>10*60000||!Number.isFinite(oi)||oi<0)return previous.slice(-2016)
 const last=previous.at(-1);if(last&&at-last.time<5*60000)return previous.slice(-2016)
 return [...previous,{time:at,value:oi}].slice(-2016)
}
export function oiChange(rows,hours,now=Date.now(),maxAge=10*60000){
 const end=rows.at(-1);if(!end||now-end.time>maxAge)return null
 const target=end.time-hours*H
 const start=rows.filter(r=>r.time<=target&&target-r.time<=10*60000).at(-1)
 return start&&start.value>0?(end.value/start.value-1)*100:null
}
export function supplyDetails(entry){
 const circulating=n(entry.circulatingSupply),total=n(entry.totalSupply),price=n(entry.midPx),max=n(entry.maxSupply)
 if(entry.source!=='spot'||entry.category!=='crypto'||!entry.tokenId||circulating===null||circulating<0||total===null||total<circulating)return null
 const unit=entry.pair?.split('/')[1],validPrice=unit==='USDC'&&price!==null&&price>0
 return {circulating,total,max:max!==null&&max>=total?max:null,cap:validPrice?circulating*price:null,fdv:validPrice&&max!==null&&max>=total?max*price:null,totalValuation:validPrice?total*price:null,unit:'USDC'}
}
export function financialFacts(doc,cik,now=Date.now()){
 if(String(doc?.cik).padStart(10,'0')!==cik||!doc.facts)throw Error('Invalid SEC identity')
 const today=new Date(now).toISOString().slice(0,10),facts=doc.facts['us-gaap']??{},de=doc.facts.dei??{}
 const forms=new Set(['10-K','10-K/A','10-Q','10-Q/A','20-F','20-F/A','40-F','40-F/A','6-K'])
 const latest=(concepts,unit,annual)=>{const rows=concepts.flatMap(([base,key])=>(base[key]?.units?.[unit]??[]).map(r=>({...r,concept:key}))).filter(r=>Number.isFinite(r.val)&&forms.has(r.form)&&/^\d{4}-\d{2}-\d{2}$/.test(r.filed)&&r.filed<=today&&r.end<=today&&(!annual||r.start&&Math.round((Date.parse(r.end)-Date.parse(r.start))/86400000)>=330&&Math.round((Date.parse(r.end)-Date.parse(r.start))/86400000)<=380)).sort((a,b)=>b.end.localeCompare(a.end)||b.filed.localeCompare(a.filed));return rows.length?{value:rows[0].val,unit,end:rows[0].end,filed:rows[0].filed,concept:rows[0].concept}:null}
 const dates=r=>typeof r.start==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.start)&&/^\d{4}-\d{2}-\d{2}$/.test(r.end)&&/^\d{4}-\d{2}-\d{2}$/.test(r.filed)&&r.filed<=today&&r.end<=today
 const quarterRows=(concepts,unit)=>concepts.flatMap(key=>(facts[key]?.units?.[unit]??[]).map(r=>({...r,concept:key}))).filter(r=>Number.isFinite(r.val)&&forms.has(r.form)&&dates(r)).sort((a,b)=>b.end.localeCompare(a.end)||b.filed.localeCompare(a.filed))
 const duration=r=>Math.round((Date.parse(r.end)-Date.parse(r.start))/86400000)+1
 const quarterly=(concepts,unit,{cumulative=false}={})=>{
  const all=quarterRows(concepts,unit),rows=all.filter(r=>duration(r)>=70&&duration(r)<=105)
  // For cash flows reported YTD, derive only from an exact matching fiscal start,
  // same tag/unit, filing known at the cutoff, and adjacent cumulative period.
  if(cumulative)for(const r of all.filter(r=>duration(r)>=160&&duration(r)<=380)){
   const prev=all.find(p=>p.concept===r.concept&&p.start===r.start&&p.end<r.end&&duration(r)-duration(p)>=70&&duration(r)-duration(p)<=105&&p.filed<=r.filed)
   if(prev){const start=new Date(Date.parse(prev.end)+86400000).toISOString().slice(0,10);if(!rows.some(p=>p.concept===r.concept&&p.start===start&&p.end===r.end))rows.push({...r,start,val:r.val-prev.val})}
  }
  rows.sort((a,b)=>b.end.localeCompare(a.end)||b.filed.localeCompare(a.filed))
  const cur=rows[0];if(!cur)return null
  const prior=rows.find(r=>r.concept===cur.concept&&Math.abs((Date.parse(cur.end)-Date.parse(r.end))/86400000-365)<=8&&Math.abs(duration(cur)-duration(r))<=8)
  return {value:cur.val,unit,start:cur.start,end:cur.end,filed:cur.filed,concept:cur.concept,yoy:prior&&prior.val>0?(cur.val/prior.val-1)*100:null}
 }
 const revenue=quarterly(['RevenueFromContractWithCustomerExcludingAssessedTax','Revenues','SalesRevenueNet'],'USD'),income=quarterly(['NetIncomeLoss','ProfitLoss'],'USD'),gross=quarterly(['GrossProfit'],'USD'),operating=quarterly(['OperatingIncomeLoss'],'USD'),cashFlow=quarterly(['NetCashProvidedByUsedInOperatingActivities'],'USD',{cumulative:true}),capex=quarterly(['PaymentsToAcquirePropertyPlantAndEquipment','PaymentsToAcquireProductiveAssets'],'USD',{cumulative:true})
 const same=(a,b)=>a&&b&&a.start===b.start&&a.end===b.end&&a.unit===b.unit
 const currentCapex=(!revenue||same(revenue,capex))?capex:null
 const derived=(a,b,value,unit)=>({...a,value,unit,yoy:null,filed:a.filed>b.filed?a.filed:b.filed})
 const current=latest([[facts,'LongTermDebtCurrent']],'USD',false),noncurrent=latest([[facts,'LongTermDebtNoncurrent']],'USD',false),totalDebt=latest([[facts,'DebtCurrentAndNoncurrent']],'USD',false)
 const debt=current&&noncurrent&&current.end===noncurrent.end?{...current,value:current.value+noncurrent.value,filed:current.filed>noncurrent.filed?current.filed:noncurrent.filed}:totalDebt
 return {revenue:latest([[facts,'RevenueFromContractWithCustomerExcludingAssessedTax'],[facts,'Revenues'],[facts,'SalesRevenueNet']],'USD',true),income:latest([[facts,'NetIncomeLoss'],[facts,'ProfitLoss']],'USD',true),eps:latest([[facts,'EarningsPerShareDiluted']],'USD/shares',true),shares:latest([[de,'EntityCommonStockSharesOutstanding']],'shares',false),quarterly:{revenue,income,eps:quarterly(['EarningsPerShareDiluted'],'USD/shares'),cash:latest([[facts,'CashAndCashEquivalentsAtCarryingValue']],'USD',false),debt,cashFlow,capex:currentCapex,freeCashFlow:same(cashFlow,currentCapex)&&currentCapex.value>=0?derived(cashFlow,currentCapex,cashFlow.value-currentCapex.value,'USD'):null,grossMargin:same(revenue,gross)&&revenue.value>0?derived(gross,revenue,gross.value/revenue.value*100,'%'):null,operatingMargin:same(revenue,operating)&&revenue.value>0?derived(operating,revenue,operating.value/revenue.value*100,'%'):null}}

}
// These are published decisions, not live policy quotes. FX comparisons use the Fed upper bound.
const rates={USD:{value:4,label:'Fed target upper bound',date:'2026-10-28',url:'https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm'},EUR:{value:2.5,label:'ECB deposit rate',date:'2026-10-29',url:'https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.mp261029~9a493adf17.en.html'},GBP:{value:4,label:'BoE Bank Rate',date:'2026-11-05',url:'https://www.bankofengland.co.uk/monetary-policy-summary-and-minutes/2026/november-2026'},JPY:{value:1.25,label:'BoJ overnight target',date:'2026-10-30',url:'https://www.boj.or.jp/en/mopo/outlook/gor2610b.pdf'}}
const pairs={'xyz:EUR':['EUR','USD'],'xyz:GBP':['GBP','USD'],'xyz:JPY':['USD','JPY']}
export function fxResearch(coin){const pair=pairs[coin];if(!pair)return null;return {pair,base:rates[pair[0]],quote:rates[pair[1]],difference:rates[pair[0]].value-rates[pair[1]].value,checked:'2026-11-30'}}
const researchKeys=['Derivatives history','Observed snapshots on this device only','Last settled funding','Token supply','Circulating supply','Total supply','Maximum supply','Venue-price circulating valuation','Reported annual financials','Revenue','Net income','Diluted EPS','Shares outstanding','Policy rates','Base minus quote (pp)','Decision snapshot, not live','Load history and financials','Some data is unavailable','Fundamentals and history','Fed target upper bound','ECB deposit rate','BoE Bank Rate','BoJ overnight target','Market capitalization','Global 24h volume','Market cap rank','Market cap dominance']
const researchRows={
en:researchKeys,
'zh-Hans':'合约历史|仅本机实际观察快照|最近已结算资金费率|代币供应量|流通量|总供应量|最大供应量|按本市场价格计算流通估值|已申报年度财务数据|营业收入|净利润|稀释每股收益|流通在外股份|央行政策利率|基础货币减报价货币（百分点）|政策决定快照，非实时|加载历史与财务数据|部分数据暂不可用|基本面与历史|美联储目标利率上限|欧洲央行存款利率|英国央行基准利率|日本央行隔夜目标利率|市值|全球24小时成交额|市值排名|市值占比',
'zh-Hant':'合約歷史|僅本機實際觀察快照|最近已結算資金費率|代幣供應量|流通量|總供應量|最大供應量|按本市場價格計算流通估值|已申報年度財務資料|營業收入|淨利潤|稀釋每股盈餘|流通在外股份|央行政策利率|基礎貨幣減報價貨幣（百分點）|政策決定快照，非即時|載入歷史與財務資料|部分資料暫不可用|基本面與歷史|聯準會目標利率上限|歐洲央行存款利率|英國央行基準利率|日本央行隔夜目標利率|市值|全球24小時成交額|市值排名|市值佔比',
es:'Historial de derivados|Solo observaciones de este dispositivo|Última financiación liquidada|Oferta de tokens|Oferta circulante|Oferta total|Oferta máxima|Valor circulante al precio del mercado|Datos financieros anuales declarados|Ingresos|Beneficio neto|BPA diluido|Acciones en circulación|Tipos oficiales|Base menos cotizada (pp)|Decisión registrada, no en directo|Cargar historial y datos financieros|Algunos datos no disponibles|Fundamentales e historial|Límite superior de la Fed|Tipo de depósito del BCE|Tipo oficial del BoE|Objetivo a un día del BoJ|Capitalización|Volumen global 24 h|Rango de capitalización|Dominio de mercado',
ko:'파생상품 이력|이 기기의 실제 관측값만|최근 정산 펀딩비|토큰 공급량|유통량|총 공급량|최대 공급량|거래소 가격 기준 유통 가치|공시 연간 재무|매출|순이익|희석 주당순이익|발행 주식 수|정책 금리|기준 통화-상대 통화 (%p)|결정 스냅샷, 실시간 아님|이력 및 재무 불러오기|일부 데이터 없음|기초 데이터 및 이력|연준 목표 상한|ECB 예금 금리|영란은행 기준 금리|일본은행 익일물 목표|시가총액|글로벌 24시간 거래액|시가총액 순위|시가총액 점유율',
'pt-BR':'Histórico de derivativos|Somente observações deste dispositivo|Último funding liquidado|Oferta de tokens|Oferta circulante|Oferta total|Oferta máxima|Valor circulante ao preço da bolsa|Dados financeiros anuais divulgados|Receita|Lucro líquido|LPA diluído|Ações em circulação|Taxas oficiais|Base menos cotação (pp)|Decisão registrada, não ao vivo|Carregar histórico e dados financeiros|Alguns dados indisponíveis|Fundamentos e histórico|Limite superior do Fed|Taxa de depósito do BCE|Taxa do BoE|Meta overnight do BoJ|Capitalização|Volume global 24 h|Ranking de capitalização|Dominância de mercado',
tr:'Türev geçmişi|Yalnızca bu cihazın gözlemleri|Son gerçekleşen fonlama|Token arzı|Dolaşımdaki arz|Toplam arz|Azami arz|Piyasa fiyatıyla dolaşım değeri|Bildirilen yıllık finansallar|Gelir|Net kâr|Seyreltilmiş hisse başına kâr|Tedavüldeki hisseler|Politika faizleri|Baz eksi karşıt (yp)|Karar anlık görüntüsü, canlı değil|Geçmiş ve finansalları yükle|Bazı veriler yok|Temel veriler ve geçmiş|Fed hedef üst sınırı|ECB mevduat faizi|BoE politika faizi|BoJ gecelik hedefi|Piyasa değeri|Küresel 24 saat hacmi|Piyasa değeri sırası|Piyasa payı',
de:'Derivatehistorie|Nur Beobachtungen dieses Geräts|Letzte abgerechnete Finanzierung|Token-Angebot|Umlaufmenge|Gesamtmenge|Maximalmenge|Umlaufbewertung zum Börsenkurs|Gemeldete Jahresfinanzen|Umsatz|Nettogewinn|Verwässertes EPS|Ausstehende Aktien|Leitzinsen|Basis minus Notierung (PP)|Beschlussstand, nicht live|Historie und Finanzdaten laden|Einige Daten fehlen|Fundamentaldaten und Historie|Fed-Zielobergrenze|EZB-Einlagensatz|BoE-Bankrate|BoJ-Tagesgeldziel|Marktkapitalisierung|Globales 24h-Volumen|Marktkapitalisierungsrang|Marktanteil',
ja:'デリバティブ履歴|この端末の観測値のみ|直近の確定資金調達率|トークン供給量|流通量|総供給量|最大供給量|取引所価格による流通評価額|開示済み年次財務|売上高|純利益|希薄化後EPS|発行済株式数|政策金利|基準通貨－決済通貨（ポイント）|決定時点の値、リアルタイムではない|履歴と財務を読み込む|一部のデータなし|ファンダメンタルズと履歴|米連邦基金目標上限|ECB預金金利|英中銀政策金利|日銀翌日物目標|時価総額|世界24時間取引高|時価総額順位|時価総額シェア',
fr:'Historique des dérivés|Observations de cet appareil uniquement|Dernier financement réglé|Offre de jetons|Offre en circulation|Offre totale|Offre maximale|Valorisation circulante au prix du marché|Données financières annuelles déclarées|Chiffre d’affaires|Résultat net|BPA dilué|Actions en circulation|Taux directeurs|Base moins cotation (points)|Décision enregistrée, non en direct|Charger historique et finances|Certaines données indisponibles|Fondamentaux et historique|Borne haute de la Fed|Taux de dépôt BCE|Taux directeur BoE|Cible au jour le jour BoJ|Capitalisation|Volume mondial 24 h|Rang de capitalisation|Dominance du marché',
vi:'Lịch sử phái sinh|Chỉ quan sát trên thiết bị này|Phí tài trợ đã quyết toán gần nhất|Nguồn cung token|Nguồn cung lưu hành|Tổng cung|Nguồn cung tối đa|Giá trị lưu hành theo giá sàn|Tài chính năm đã công bố|Doanh thu|Lợi nhuận ròng|EPS pha loãng|Cổ phiếu đang lưu hành|Lãi suất chính sách|Cơ sở trừ định giá (điểm %)|Ảnh chụp quyết định, không trực tiếp|Tải lịch sử và tài chính|Một số dữ liệu không có|Cơ bản và lịch sử|Trần mục tiêu Fed|Lãi suất tiền gửi ECB|Lãi suất BoE|Mục tiêu qua đêm BoJ|Vốn hóa|Khối lượng toàn cầu 24h|Hạng vốn hóa|Thị phần vốn hóa',
id:'Riwayat derivatif|Hanya pengamatan perangkat ini|Pendanaan terakhir diselesaikan|Pasokan token|Pasokan beredar|Pasokan total|Pasokan maksimum|Valuasi beredar menurut harga bursa|Keuangan tahunan dilaporkan|Pendapatan|Laba bersih|EPS dilusian|Saham beredar|Suku bunga kebijakan|Dasar dikurangi kuotasi (poin persen)|Cuplikan keputusan, bukan langsung|Muat riwayat dan keuangan|Sebagian data tidak tersedia|Fundamental dan riwayat|Batas atas target Fed|Suku bunga deposito ECB|Suku bunga BoE|Target semalam BoJ|Kapitalisasi pasar|Volume global 24 jam|Peringkat kapitalisasi|Dominasi pasar',
ru:'История деривативов|Только наблюдения на этом устройстве|Последнее начисление финансирования|Предложение токенов|В обращении|Общее предложение|Максимальное предложение|Оценка обращения по цене биржи|Годовая отчётность|Выручка|Чистая прибыль|Разводнённая EPS|Акции в обращении|Ключевые ставки|Базовая минус котируемая (п.п.)|Снимок решения, не онлайн|Загрузить историю и отчётность|Часть данных недоступна|Фундаментальные данные и история|Верхняя граница ФРС|Ставка депозитов ЕЦБ|Ставка Банка Англии|Цель ставки овернайт Банка Японии|Капитализация|Глобальный объём 24 ч|Рейтинг капитализации|Доля капитализации',
th:'ประวัติอนุพันธ์|เฉพาะข้อมูลที่สังเกตบนอุปกรณ์นี้|อัตราเงินทุนที่ชำระล่าสุด|อุปทานโทเคน|อุปทานหมุนเวียน|อุปทานรวม|อุปทานสูงสุด|มูลค่าหมุนเวียนตามราคาตลาด|ข้อมูลการเงินรายปีที่รายงาน|รายได้|กำไรสุทธิ|กำไรต่อหุ้นปรับลด|หุ้นคงค้าง|อัตราดอกเบี้ยนโยบาย|สกุลฐานลบสกุลอ้างอิง (จุดเปอร์เซ็นต์)|ข้อมูล ณ วันตัดสินใจ ไม่ใช่เรียลไทม์|โหลดประวัติและการเงิน|ข้อมูลบางส่วนไม่พร้อมใช้|ปัจจัยพื้นฐานและประวัติ|กรอบบนเป้าหมาย Fed|ดอกเบี้ยเงินฝาก ECB|ดอกเบี้ย BoE|เป้าหมายข้ามคืน BoJ|มูลค่าตลาด|ปริมาณทั่วโลก 24 ชม.|อันดับมูลค่าตลาด|ส่วนแบ่งมูลค่าตลาด',
hi:'डेरिवेटिव इतिहास|केवल इस डिवाइस के अवलोकन|अंतिम निपटान फंडिंग|टोकन आपूर्ति|प्रचलित आपूर्ति|कुल आपूर्ति|अधिकतम आपूर्ति|एक्सचेंज मूल्य पर प्रचलित मूल्यांकन|रिपोर्ट किए गए वार्षिक वित्तीय आँकड़े|राजस्व|शुद्ध आय|डाइल्यूटेड EPS|बकाया शेयर|नीतिगत दरें|आधार घटा कोट (प्रतिशत अंक)|निर्णय का स्नैपशॉट, लाइव नहीं|इतिहास और वित्तीय डेटा लोड करें|कुछ डेटा अनुपलब्ध|फंडामेंटल और इतिहास|फेड लक्ष्य की ऊपरी सीमा|ECB जमा दर|BoE बैंक दर|BoJ ओवरनाइट लक्ष्य|बाज़ार पूंजीकरण|वैश्विक 24 घंटे का वॉल्यूम|पूंजीकरण रैंक|बाज़ार हिस्सेदारी',
ar:'سجل المشتقات|مشاهدات هذا الجهاز فقط|آخر تمويل تمت تسويته|عرض الرموز|العرض المتداول|العرض الكلي|العرض الأقصى|تقييم المتداول بسعر البورصة|البيانات المالية السنوية المعلنة|الإيرادات|صافي الدخل|ربح السهم المخفف|الأسهم القائمة|أسعار الفائدة الرسمية|الأساس ناقص التسعير (نقاط مئوية)|لقطة القرار وليست مباشرة|تحميل السجل والبيانات المالية|بعض البيانات غير متاحة|الأساسيات والسجل|الحد الأعلى لهدف الفيدرالي|سعر إيداع المركزي الأوروبي|سعر بنك إنجلترا|هدف الليلة الواحدة لبنك اليابان|القيمة السوقية|الحجم العالمي خلال 24 ساعة|ترتيب القيمة السوقية|هيمنة السوق',
uk:'Історія деривативів|Лише спостереження цього пристрою|Останнє нарахування фінансування|Пропозиція токенів|В обігу|Загальна пропозиція|Максимальна пропозиція|Оцінка обігу за ціною біржі|Оприлюднені річні фінанси|Дохід|Чистий прибуток|Розбавлений EPS|Акції в обігу|Ключові ставки|Базова мінус котирована (в.п.)|Знімок рішення, не наживо|Завантажити історію та фінанси|Деякі дані недоступні|Фундаментальні дані й історія|Верхня межа ФРС|Депозитна ставка ЄЦБ|Ставка Банку Англії|Ціль овернайт Банку Японії|Капіталізація|Світовий обсяг 24 год|Рейтинг капіталізації|Частка капіталізації'
}
export const RESEARCH_LOCALES=Object.freeze(Object.fromEntries(Object.entries(researchRows).map(([lang,row])=>{const a=Array.isArray(row)?row:row.split('|');if(a.length!==researchKeys.length)throw Error('Research locale '+lang);return [lang,Object.freeze(Object.fromEntries(researchKeys.map((k,i)=>[k,a[i]])))]})))
export const researchText=(locale,key)=>RESEARCH_LOCALES[locale]?.[key]??key

// Explicit CMC identities. HIP-3 indexes and unknown spot wrappers are not coins.
export const CMC_IDS=Object.freeze({BTC:1,ETH:1027,SOL:5426,HYPE:32196,DOGE:74,BNB:1839,XRP:52,ADA:2010,AVAX:5805,LINK:1975,DOT:6636,LTC:2,BCH:1831,TRX:1958,TON:11419,SUI:20947,APT:21794,NEAR:6535,UNI:7083,AAVE:7278})
export function cmcIdentity(entry){
 if(entry?.category!=='crypto')return null
 const id=Object.hasOwn(CMC_IDS,entry.ticker)?CMC_IDS[entry.ticker]:null
 if(!id)return null
 if(entry.source==='spot')return entry.ticker==='HYPE'&&entry.tokenId==='0x0d01dc56dcaaca66ad901c959b4011ec'?id:null
 if(entry.source==='binance-spot'||entry.source==='binance-usdm')return id
 return !entry.dex&&entry.coin===entry.ticker?id:null
}

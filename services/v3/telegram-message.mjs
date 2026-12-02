// Render only the already-frozen evaluation. No live price fetch, source code or wallet data.
import {isLocale} from '../../public/i18n/locales.mjs'
import {isSpotMarket} from '../../public/market.mjs'
const markets={en:['Perpetual','Spot'],'zh-Hans':['永续合约','现货'],'zh-Hant':['永續合約','現貨'],es:['Perpetuo','Contado'],ko:['무기한 선물','현물'],'pt-BR':['Perpétuo','À vista'],tr:['Sürekli vadeli','Spot'],de:['Perpetual','Spot'],ja:['無期限先物','現物'],fr:['Perpétuel','Au comptant'],vi:['Hợp đồng vĩnh cửu','Giao ngay'],id:['Perpetual','Spot'],ru:['Бессрочный контракт','Спот'],th:['สัญญาไม่สิ้นสุด','สปอต'],hi:['परपेचुअल','स्पॉट'],ar:['عقد دائم','فوري'],uk:['Безстроковий контракт','Спот']}
const words={
'zh-Hans':['价格提醒','分析提醒','收盘价','未收盘价','成交量','资金费率','持仓量','基差','绘图线','条件','实际','已符合','未符合','未知','全部','任一','非','连续','时间窗口','已收盘K线','形成中K线','判断时间','查看图表与完整条件','更多条件','上穿','下穿','区间','永续/现货市场','指标','证据不可用'],
'zh-Hant':['價格提醒','分析提醒','收盤價','未收盤價','成交量','資金費率','持倉量','基差','繪圖線','條件','實際','已符合','未符合','未知','全部','任一','非','連續','時間窗口','已收盤K線','形成中K線','判斷時間','查看圖表與完整條件','更多條件','上穿','下穿','區間','永續/現貨市場','指標','證據不可用'],
en:['Price alert','Rule alert','Close','Forming price','Volume','Funding rate','Open interest','Basis','Drawing line','Condition','Observed','Matched','Not matched','Unknown','All','Any','Not','Consecutive','Time window','Closed candle','Forming candle','Evaluated','Open chart and full conditions','More conditions','Cross above','Cross below','Range','Perp/spot market','Indicator','Evidence unavailable'],
es:['Alerta de precio','Alerta de regla','Cierre','Precio en formación','Volumen','Tasa de financiación','Interés abierto','Base','Línea de dibujo','Condición','Valor observado','Cumplida','No cumplida','Desconocido','Todas','Cualquiera','No','Consecutivas','Ventana horaria','Vela cerrada','Vela en formación','Evaluación','Abrir gráfico y condiciones','Más condiciones','Cruce al alza','Cruce a la baja','Rango','Mercado perpetuo/spot','Indicador','Datos no disponibles'],
ko:['가격 알림','규칙 알림','종가','진행 중 가격','거래량','펀딩 비율','미결제약정','베이시스','작도선','조건','관측값','충족','미충족','알 수 없음','모두','하나 이상','아님','연속','시간 범위','마감된 캔들','진행 중 캔들','판단 시각','차트와 전체 조건 보기','추가 조건','상향 돌파','하향 돌파','범위','무기한/현물 시장','지표','근거 없음'],
'pt-BR':['Alerta de preço','Alerta de regra','Fechamento','Preço em formação','Volume','Taxa de funding','Contratos em aberto','Base','Linha de desenho','Condição','Observado','Atendida','Não atendida','Desconhecido','Todas','Qualquer','Não','Consecutivas','Janela de tempo','Vela fechada','Vela em formação','Avaliação','Abrir gráfico e condições','Mais condições','Cruzamento acima','Cruzamento abaixo','Intervalo','Mercado perpétuo/spot','Indicador','Dados indisponíveis'],
tr:['Fiyat uyarısı','Kural uyarısı','Kapanış','Oluşan fiyat','Hacim','Fonlama oranı','Açık pozisyon','Baz','Çizim çizgisi','Koşul','Gözlenen','Sağlandı','Sağlanmadı','Bilinmiyor','Tümü','Herhangi biri','Değil','Ardışık','Zaman aralığı','Kapanmış mum','Oluşan mum','Değerlendirme','Grafiği ve koşulları aç','Diğer koşullar','Yukarı kesişim','Aşağı kesişim','Aralık','Sürekli/spot piyasa','Gösterge','Kanıt yok'],
de:['Preisalarm','Regelalarm','Schlusskurs','Laufender Kurs','Volumen','Fundingrate','Offene Positionen','Basis','Zeichenlinie','Bedingung','Beobachtet','Erfüllt','Nicht erfüllt','Unbekannt','Alle','Beliebige','Nicht','Aufeinanderfolgend','Zeitfenster','Geschlossene Kerze','Laufende Kerze','Auswertung','Chart und Bedingungen öffnen','Weitere Bedingungen','Aufwärtskreuzung','Abwärtskreuzung','Bereich','Perpetual-/Spotmarkt','Indikator','Keine Nachweise'],
ja:['価格アラート','ルールアラート','終値','形成中の価格','出来高','資金調達率','建玉','ベーシス','描画線','条件','観測値','成立','不成立','不明','すべて','いずれか','否定','連続','時間帯','確定足','形成中の足','判定時刻','チャートと全条件を開く','その他の条件','上抜け','下抜け','範囲','無期限/現物市場','指標','根拠なし'],
fr:['Alerte de prix','Alerte de règle','Clôture','Prix en formation','Volume','Taux de financement','Intérêt ouvert','Base','Ligne tracée','Condition','Observé','Remplie','Non remplie','Inconnu','Toutes','Au moins une','Non','Consécutives','Plage horaire','Bougie clôturée','Bougie en formation','Évaluation','Ouvrir le graphique et les conditions','Autres conditions','Croisement haussier','Croisement baissier','Plage','Marché perpétuel/spot','Indicateur','Données indisponibles'],
vi:['Cảnh báo giá','Cảnh báo quy tắc','Giá đóng cửa','Giá đang hình thành','Khối lượng','Tỷ lệ funding','Vị thế mở','Chênh lệch cơ sở','Đường vẽ','Điều kiện','Quan sát','Thỏa mãn','Không thỏa mãn','Chưa rõ','Tất cả','Bất kỳ','Không','Liên tiếp','Khung giờ','Nến đã đóng','Nến đang hình thành','Thời điểm đánh giá','Mở biểu đồ và điều kiện','Điều kiện khác','Cắt lên','Cắt xuống','Khoảng','Thị trường vĩnh cửu/giao ngay','Chỉ báo','Không có bằng chứng'],
id:['Peringatan harga','Peringatan aturan','Harga penutupan','Harga berjalan','Volume','Tingkat pendanaan','Posisi terbuka','Basis','Garis gambar','Kondisi','Teramati','Terpenuhi','Tidak terpenuhi','Tidak diketahui','Semua','Salah satu','Bukan','Berturut-turut','Jendela waktu','Candle tertutup','Candle berjalan','Evaluasi','Buka grafik dan kondisi','Kondisi lain','Persilangan naik','Persilangan turun','Rentang','Pasar perpetual/spot','Indikator','Bukti tidak tersedia'],
ru:['Ценовое уведомление','Уведомление правила','Цена закрытия','Текущая цена свечи','Объём','Ставка финансирования','Открытый интерес','Базис','Линия рисунка','Условие','Наблюдение','Выполнено','Не выполнено','Неизвестно','Все','Любое','Не','Подряд','Временное окно','Закрытая свеча','Формирующаяся свеча','Проверено','Открыть график и условия','Другие условия','Пересечение вверх','Пересечение вниз','Диапазон','Бессрочный/спот-рынок','Индикатор','Нет данных'],
th:['แจ้งเตือนราคา','แจ้งเตือนกฎ','ราคาปิด','ราคาที่กำลังก่อตัว','ปริมาณ','อัตราฟันดิง','สถานะคงค้าง','ส่วนต่างราคา','เส้นวาด','เงื่อนไข','ค่าที่พบ','ตรงเงื่อนไข','ไม่ตรงเงื่อนไข','ไม่ทราบ','ทั้งหมด','อย่างใดอย่างหนึ่ง','ไม่','ติดต่อกัน','ช่วงเวลา','แท่งปิดแล้ว','แท่งกำลังก่อตัว','เวลาประเมิน','เปิดกราฟและเงื่อนไข','เงื่อนไขเพิ่มเติม','ตัดขึ้น','ตัดลง','ช่วง','ตลาดสัญญาไม่สิ้นสุด/สปอต','ตัวชี้วัด','ไม่มีหลักฐาน'],
hi:['मूल्य अलर्ट','नियम अलर्ट','बंद भाव','बनती कैंडल का भाव','वॉल्यूम','फंडिंग दर','ओपन इंटरेस्ट','बेसिस','खींची रेखा','शर्त','देखा गया','पूरी हुई','पूरी नहीं हुई','अज्ञात','सभी','कोई एक','नहीं','लगातार','समय सीमा','बंद कैंडल','बनती कैंडल','जाँच समय','चार्ट और शर्तें खोलें','अन्य शर्तें','ऊपर पार','नीचे पार','सीमा','परपेचुअल/स्पॉट बाज़ार','इंडिकेटर','साक्ष्य उपलब्ध नहीं'],
ar:['تنبيه سعر','تنبيه قاعدة','سعر الإغلاق','سعر الشمعة الجارية','الحجم','معدل التمويل','العقود المفتوحة','الأساس','خط الرسم','الشرط','القيمة المرصودة','تحقق','لم يتحقق','غير معروف','الكل','أي شرط','ليس','متتالية','نافذة زمنية','شمعة مغلقة','شمعة جارية','وقت التقييم','افتح الرسم والشروط','شروط أخرى','تقاطع صاعد','تقاطع هابط','نطاق','سوق دائم/فوري','مؤشر','الأدلة غير متاحة'],
uk:['Цінове сповіщення','Сповіщення правила','Ціна закриття','Поточна ціна свічки','Обсяг','Ставка фінансування','Відкритий інтерес','Базис','Лінія малюнка','Умова','Спостереження','Виконано','Не виконано','Невідомо','Усі','Будь-яка','Не','Послідовно','Часове вікно','Закрита свічка','Свічка формується','Час оцінки','Відкрити графік та умови','Інші умови','Перетин вгору','Перетин вниз','Діапазон','Безстроковий/спотовий ринок','Індикатор','Дані відсутні']
}
const safe=(s,n=80)=>String(s??'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,n)
export function telegramRuleMessage(event,locale,id,coin){
 const l=isLocale(locale)?locale:'zh-Hans',w=words[l],rule=event?.rule,ev=event?.evaluation,expr=rule?.expression
 const url='https://chats.polyease.app/v3/?event='+id
 const price=expr?.left?.kind==='close'&&['constant','drawing'].includes(expr?.right?.kind)
 const marketType=markets[l][isSpotMarket(coin)?1:0]
 const title='PolyEase Charts · '+safe(coin,40)+' · '+marketType+' · '+w[price?0:1]
 const fmt=(v,percent=false)=>Number.isFinite(v)?new Intl.NumberFormat(l,{useGrouping:false,maximumSignificantDigits:12}).format(percent?v*100:v)+(percent?'%':''):'—'
 const provisional=ev?.evaluationMode==='provisional'
 const hasCandle=x=>x?.op==='pineAlert'||(x?.children?x.children.some(hasCandle):[x?.left,x?.right,x?.upper].some(v=>v?.period))
 function name(x,percent=false){if(!x)return '—';if(x.kind==='constant')return fmt(x.value,percent)+(x.unit&&!percent?' '+safe(x.unit,20):'')
  const labels={financial:safe(x.series,40),close:w[provisional?3:2],volume:w[4],funding:w[5],openInterest:w[6],basis:w[7],drawing:w[8],indicator:safe(x.name,32)+'('+x.params?.map(p=>fmt(p)).join(',')+')'+(x.field&&x.field!=='p0'?' '+safe(x.field,12):''),stability:safe(x.field,32)}
  return [x.market,x.period,labels[x.kind]??w[28]].filter(Boolean).join(' ')+(x.input?' ['+name(x.input)+']':'')+(x.scale&&x.scale!==1?' × '+fmt(x.scale):'')
 }
 const hit=x=>x===true?'✓ '+w[11]:x===false?'✗ '+w[12]:'? '+w[13]
 const lines=[]
 function visit(x,e,depth=0){
  if(!x||!e)return
  const prefix='  '.repeat(Math.min(depth,4))
  if(x.op==='pineAlert'){lines.push(prefix+'Pine · '+safe(x.title,100)+' · '+safe(x.period)+' · '+hit(e.hit));return}
  if(x.children){const header={and:w[14],or:w[15],not:w[16],consecutive:w[17]+' '+x.count+' × '+x.period,timeWindow:w[18]+' '+x.start+'–'+x.end+' UTC'}[x.op]
   lines.push(prefix+header+' · '+hit(e.hit))
   if(x.op==='consecutive')visit(x.children[0],e.children?.at(-1),depth+1)
   else x.children.forEach((c,i)=>visit(c,e.children?.[i],depth+1));return
  }
  const percent=['funding','basis'].includes(x.left?.kind)||['funding','basis'].includes(x.right?.kind)
  const op={gt:'>',gte:'≥',lt:'<',lte:'≤',crossUp:w[24],crossDown:w[25],between:w[26]}[x.op]??safe(x.op)
  const right=name(x.right,percent)+(x.upper?' – '+name(x.upper,percent):'')
  const actual=fmt(e.left?.value,percent)+(x.right?.kind!=='constant'?' / '+fmt(e.right?.value,percent):'')+(x.upper?.kind!=='constant'&&x.upper?' / '+fmt(e.upper?.value,percent):'')
  const prior=x.op==='crossUp'||x.op==='crossDown'?fmt(e.priorLeft?.value,percent)+' → ':''
  lines.push(prefix+name(x.left,percent)+' '+op+' '+right+' · '+hit(e.hit)+'\n'+prefix+w[10]+': '+prior+actual)
 }
 if(ev?.hit===true&&expr&&ev.evidence)visit(expr,ev.evidence)
 else lines.push(w[29])
 const time=Number.isFinite(ev?.time)?new Date(ev.time).toISOString().replace('T',' ').slice(0,19)+' UTC':null
 const tail='\n\n'+(time?w[21]+': '+time+'\n':'')+w[22]+':\n'+url
 const shown=[];let size=0
 for(const line of lines){if(size+line.length>2800)break;shown.push(line);size+=line.length+1}
 const body=(hasCandle(expr)?w[provisional?20:19]+' · ':'')+(ev?.hit===true?w[11]:w[29])+'\n'+shown.join('\n')+(shown.length<lines.length?'\n'+w[23]+': '+(lines.length-shown.length):'')+tail
 return {title,body,url}
}

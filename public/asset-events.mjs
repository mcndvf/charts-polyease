import {SEC_ASSET_IDENTITIES} from './asset-sec-identities.mjs'
// Published schedules verified 2026-11-30. These are planned release times,
// not economic results or a live calendar. Expired entries are never displayed.
export const EVENT_SNAPSHOT='2026-11-30'
const bls='https://www.bls.gov/schedule/2026/12_sched_list.htm',fed='https://www.federalreserve.gov/newsevents/2026-december.htm'
const events=[
 ['JOLTS','2026-12-01T15:00:00Z','BLS',bls],
 ['Employment situation','2026-12-04T13:30:00Z','BLS',bls],
 ['FOMC decision','2026-12-09T19:00:00Z','Federal Reserve',fed],
 ['FOMC press conference','2026-12-09T19:30:00Z','Federal Reserve',fed],
 ['CPI','2026-12-10T13:30:00Z','BLS',bls],
 ['FOMC minutes','2026-12-30T19:00:00Z','Federal Reserve',fed]
].map(([title,time,source,url])=>Object.freeze({title,time:Date.parse(time),source,url}))
export function upcomingMacroEvents(now=Date.now(),bls=null){
 const base=bls?events.filter(e=>e.source!=='BLS').concat(bls.rows):events
 return base.filter(e=>e.time>now&&e.time<=now+31*86400000).sort((a,b)=>a.time-b.time)
}
// Issuer-confirmed dates, without inventing a precise release time.
const earningsDates=Object.freeze({
 'xyz:COST':{date:'2026-12-10',url:'https://investor.costco.com/events-and-presentations/default.aspx'},
 'xyz:AVGO':{date:'2026-12-09',url:'https://investors.broadcom.com/news-releases/news-release-details/broadcom-inc-announce-fourth-quarter-and-fiscal-year-2026'},
 'xyz:ORCL':{date:'2026-12-14',url:'https://investor.oracle.com/faq/default.aspx?print=1'},
 'xyz:MU':{date:'2026-12-17',url:'https://investors.micron.com/news/press-release/2026/Micron-Technology-to-Report-Fiscal-First-Quarter-Results-on-December-17-2026/default.aspx'}
})
export function upcomingEarnings(coin,now=Date.now()){
 const e=Object.hasOwn(earningsDates,coin)?earningsDates[coin]:null
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now))
 return e&&e.date>=today?{...e,checked:EVENT_SNAPSHOT}:null
}
const earningsLabels={en:'Confirmed earnings date','zh-Hans':'已确认财报日期','zh-Hant':'已確認財報日期',es:'Fecha de resultados confirmada',ko:'확정 실적 발표일','pt-BR':'Data de resultados confirmada',tr:'Onaylı bilanço tarihi',de:'Bestätigter Ergebnistermin',ja:'確認済み決算発表日',fr:'Date de résultats confirmée',vi:'Ngày công bố kết quả đã xác nhận',id:'Tanggal laporan laba terkonfirmasi',ru:'Подтверждённая дата отчётности',th:'วันประกาศผลประกอบการที่ยืนยันแล้ว',hi:'पुष्ट आय घोषणा तिथि',ar:'موعد الأرباح المؤكد',uk:'Підтверджена дата звітності'}
export const earningsText=locale=>earningsLabels[locale]??earningsLabels.en
export function validateBlsEvents(data,now=Date.now()){
 if(data?.source!=='BLS'||!Number.isFinite(data.retrievedAt)||data.retrievedAt>now+60000||now-data.retrievedAt>7*3600000||!Array.isArray(data.rows)||data.rows.length>40)throw Error('Invalid BLS snapshot')
 if(data.rows.some(x=>!['CPI','PPI','ECI','JOLTS','Employment situation'].includes(x.title)||x.source!=='BLS'||x.url!=='https://www.bls.gov/schedule/'||!Number.isSafeInteger(x.time)||x.time>data.retrievedAt+62*86400000))throw Error('Invalid BLS event')
 return data
}
export function secIdentity(coin){return Object.hasOwn(SEC_ASSET_IDENTITIES,coin)?SEC_ASSET_IDENTITIES[coin]:null}
export function validateFilings(data,cik,now=Date.now()){
 if(data?.source!=='SEC EDGAR'||data.cik!==cik||typeof data.name!=='string'||!Number.isFinite(data.retrievedAt)||data.retrievedAt>now+60000||!Array.isArray(data.rows)||data.rows.length>12)throw Error('Invalid SEC filings response')
 const rows=data.rows.map(r=>{
  if(typeof r.form!=='string'||!/^(?:8-K|10-K|10-Q|6-K|20-F|40-F|S-1|F-1)(?:\/A)?$/.test(r.form)||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!/^\d{10}-\d{2}-\d{6}$/.test(r.accession))throw Error('Invalid filing')
  const url='https://www.sec.gov/Archives/edgar/data/'+Number(cik)+'/'+r.accession.replaceAll('-','')+'/'+r.accession+'-index.htm'
  if(r.url!==url)throw Error('Invalid filing URL')
  return {...r,url,items:Array.isArray(r.items)?r.items.filter(x=>typeof x==='string'&&/^\d{1,2}\.\d{2}$/.test(x)).slice(0,20):[],time:Number.isFinite(r.time)&&r.time>0&&r.time<=now+60000?r.time:null}
 })
 return {...data,rows}
}
const keys=['News and events','US macro events','Official company filings','Load official filings','No confirmed upcoming events in this snapshot','Schedule checked','Company filings unavailable','No recent matching filings','Official filings are not a complete news feed','Employment situation','FOMC decision','FOMC press conference','FOMC minutes','No verified company filing source for this asset']
const rows={
 en:keys,
 'zh-Hans':'新闻与事件|美国宏观事件|公司官方公告|加载官方公告|本次日历快照没有已确认的未来事件|日历核对日期|公司公告暂不可用|暂无符合条件的近期公告|官方公告不等于完整新闻资讯|美国就业报告|美联储利率决议|美联储新闻发布会|美联储会议纪要|该标的暂无已确认的公司公告来源',
 'zh-Hant':'新聞與事件|美國宏觀事件|公司官方公告|載入官方公告|本次日曆快照沒有已確認的未來事件|日曆核對日期|公司公告暫不可用|暫無符合條件的近期公告|官方公告不等於完整新聞資訊|美國就業報告|聯準會利率決議|聯準會記者會|聯準會會議紀要|該標的暫無已確認的公司公告來源',
 es:'Noticias y eventos|Eventos macroeconómicos de EE. UU.|Comunicados oficiales de empresas|Cargar comunicados oficiales|Sin eventos futuros confirmados en esta instantánea|Calendario verificado|Comunicados no disponibles|Sin comunicados recientes pertinentes|Los comunicados oficiales no son un servicio completo de noticias|Informe de empleo|Decisión del FOMC|Rueda de prensa del FOMC|Actas del FOMC|Sin fuente verificada de comunicados para este activo',
 ko:'뉴스 및 이벤트|미국 거시경제 이벤트|기업 공식 공시|공식 공시 불러오기|이 스냅샷에 확인된 예정 이벤트 없음|일정 확인일|기업 공시를 불러올 수 없음|해당하는 최근 공시 없음|공식 공시는 전체 뉴스 피드가 아닙니다|미국 고용 보고서|FOMC 금리 결정|FOMC 기자회견|FOMC 의사록|이 종목의 검증된 기업 공시 출처 없음',
 'pt-BR':'Notícias e eventos|Eventos macroeconômicos dos EUA|Comunicados oficiais da empresa|Carregar comunicados oficiais|Nenhum evento futuro confirmado neste registro|Calendário verificado|Comunicados indisponíveis|Nenhum comunicado recente correspondente|Comunicados oficiais não são um feed completo de notícias|Relatório de emprego|Decisão do FOMC|Coletiva de imprensa do FOMC|Ata do FOMC|Sem fonte verificada de comunicados para este ativo',
 tr:'Haberler ve olaylar|ABD makro olayları|Resmî şirket bildirimleri|Resmî bildirimleri yükle|Bu anlık görüntüde doğrulanmış gelecek olay yok|Takvim kontrol tarihi|Şirket bildirimleri kullanılamıyor|Uygun yakın tarihli bildirim yok|Resmî bildirimler tam haber akışı değildir|İstihdam raporu|FOMC kararı|FOMC basın toplantısı|FOMC tutanakları|Bu varlık için doğrulanmış şirket bildirimi kaynağı yok',
 de:'Nachrichten und Ereignisse|US-Makroereignisse|Offizielle Unternehmensmeldungen|Offizielle Meldungen laden|Keine bestätigten kommenden Ereignisse in diesem Stand|Kalender geprüft|Unternehmensmeldungen nicht verfügbar|Keine passenden aktuellen Meldungen|Offizielle Meldungen sind kein vollständiger Nachrichtenfeed|US-Arbeitsmarktbericht|FOMC-Entscheidung|FOMC-Pressekonferenz|FOMC-Protokoll|Keine verifizierte Meldungsquelle für dieses Instrument',
 ja:'ニュースとイベント|米国のマクロ経済イベント|企業の公式開示|公式開示を読み込む|このスナップショットに確認済みの予定なし|日程確認日|企業開示を取得できません|該当する最近の開示なし|公式開示は完全なニュース配信ではありません|米国雇用統計|FOMC政策決定|FOMC記者会見|FOMC議事要旨|この銘柄の確認済み企業開示ソースなし',
 fr:'Actualités et événements|Événements macroéconomiques américains|Déclarations officielles des sociétés|Charger les déclarations officielles|Aucun événement futur confirmé dans cet instantané|Calendrier vérifié|Déclarations indisponibles|Aucune déclaration récente correspondante|Les déclarations officielles ne constituent pas un fil complet d’actualités|Rapport sur l’emploi|Décision du FOMC|Conférence de presse du FOMC|Compte rendu du FOMC|Aucune source de déclarations vérifiée pour cet actif',
 vi:'Tin tức và sự kiện|Sự kiện vĩ mô Hoa Kỳ|Công bố chính thức của doanh nghiệp|Tải công bố chính thức|Không có sự kiện sắp tới đã xác nhận trong bản chụp|Ngày kiểm tra lịch|Công bố doanh nghiệp không khả dụng|Không có công bố gần đây phù hợp|Công bố chính thức không phải nguồn tin tức đầy đủ|Báo cáo việc làm|Quyết định FOMC|Họp báo FOMC|Biên bản FOMC|Chưa có nguồn công bố doanh nghiệp đã xác minh cho tài sản này',
 id:'Berita dan peristiwa|Peristiwa makro AS|Pengumuman resmi perusahaan|Muat pengumuman resmi|Tidak ada peristiwa mendatang terkonfirmasi dalam snapshot ini|Kalender diperiksa|Pengumuman perusahaan tidak tersedia|Tidak ada pengumuman terbaru yang cocok|Pengumuman resmi bukan umpan berita lengkap|Laporan ketenagakerjaan|Keputusan FOMC|Konferensi pers FOMC|Risalah FOMC|Tidak ada sumber pengumuman terverifikasi untuk aset ini',
 ru:'Новости и события|Макроэкономические события США|Официальные раскрытия компаний|Загрузить официальные раскрытия|В этом снимке нет подтверждённых предстоящих событий|Календарь проверен|Раскрытия компании недоступны|Нет подходящих недавних раскрытий|Официальные раскрытия не являются полной лентой новостей|Отчёт по занятости|Решение FOMC|Пресс-конференция FOMC|Протокол FOMC|Нет проверенного источника раскрытий для этого актива',
 th:'ข่าวและเหตุการณ์|เหตุการณ์เศรษฐกิจมหภาคสหรัฐฯ|ประกาศทางการของบริษัท|โหลดประกาศทางการ|ไม่มีเหตุการณ์ในอนาคตที่ยืนยันในข้อมูลชุดนี้|ตรวจสอบปฏิทินเมื่อ|ไม่สามารถโหลดประกาศบริษัท|ไม่มีประกาศล่าสุดที่ตรงเงื่อนไข|ประกาศทางการไม่ใช่ฟีดข่าวทั้งหมด|รายงานการจ้างงาน|การตัดสินใจ FOMC|แถลงข่าว FOMC|รายงานการประชุม FOMC|ไม่มีแหล่งประกาศบริษัทที่ตรวจสอบแล้วสำหรับสินทรัพย์นี้',
 hi:'समाचार और घटनाएँ|अमेरिकी मैक्रो घटनाएँ|कंपनी की आधिकारिक फाइलिंग|आधिकारिक फाइलिंग लोड करें|इस स्नैपशॉट में कोई पुष्ट आगामी घटना नहीं|कैलेंडर जाँचा गया|कंपनी फाइलिंग अनुपलब्ध|कोई हाल की मेल खाती फाइलिंग नहीं|आधिकारिक फाइलिंग पूर्ण समाचार फ़ीड नहीं है|रोज़गार रिपोर्ट|FOMC निर्णय|FOMC प्रेस कॉन्फ़्रेंस|FOMC कार्यवृत्त|इस एसेट के लिए सत्यापित कंपनी फाइलिंग स्रोत नहीं',
 ar:'الأخبار والأحداث|أحداث الاقتصاد الكلي الأمريكي|إفصاحات الشركة الرسمية|تحميل الإفصاحات الرسمية|لا أحداث مستقبلية مؤكدة في هذه اللقطة|تم التحقق من التقويم|إفصاحات الشركة غير متاحة|لا إفصاحات حديثة مطابقة|الإفصاحات الرسمية ليست موجز أخبار كاملاً|تقرير التوظيف|قرار FOMC|المؤتمر الصحفي لـ FOMC|محضر FOMC|لا مصدر إفصاح شركة موثّق لهذا الأصل',
 uk:'Новини та події|Макроекономічні події США|Офіційні розкриття компаній|Завантажити офіційні розкриття|У цьому знімку немає підтверджених майбутніх подій|Календар перевірено|Розкриття компанії недоступні|Немає відповідних недавніх розкриттів|Офіційні розкриття не є повною стрічкою новин|Звіт про зайнятість|Рішення FOMC|Пресконференція FOMC|Протокол FOMC|Немає перевіреного джерела розкриттів для цього активу'
}
export const EVENT_LOCALES=Object.freeze(Object.fromEntries(Object.entries(rows).map(([l,v])=>{const a=Array.isArray(v)?v:v.split('|');if(a.length!==keys.length)throw Error('Event locale '+l);return [l,Object.freeze(Object.fromEntries(keys.map((k,i)=>[k,a[i]])))]})))
export const eventText=(locale,key)=>EVENT_LOCALES[locale]?.[key]??key

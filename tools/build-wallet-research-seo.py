"""Static localized public research summaries linked to the existing interactive workspace."""
import json, pathlib, html, re, urllib.parse, xml.etree.ElementTree as ET
from public_wallet_research import spark,money,percent
ROOT=pathlib.Path(__file__).resolve().parents[1];P=ROOT/'public';W=P/'wallet-research';ORIGIN='https://chats.polyease.app'
# Heading, research description, interactive action, detail heading, snapshot label.
COPY={
'en':('Hyperliquid wallet research','Study public wallet profit, returns, position cycles and entries and exits on CHATS charts. Historical performance does not predict future returns.','Open interactive research','Wallet trading performance','Public snapshot'),
'zh-Hans':('Hyperliquid 钱包研究','研究公开钱包的盈利、收益率、完整仓位周期及 CHATS 图表上的买卖点。历史表现不代表未来收益。','打开交互研究','钱包交易表现','公开数据快照'),
'zh-Hant':('Hyperliquid 錢包研究','研究公開錢包的獲利、報酬率、完整倉位週期及 CHATS 圖表上的買賣點。歷史表現不代表未來報酬。','開啟互動研究','錢包交易表現','公開資料快照'),
'es':('Investigación de carteras de Hyperliquid','Estudia las ganancias, la rentabilidad, los ciclos de posiciones y los puntos de entrada y salida en los gráficos de CHATS. El rendimiento pasado no predice resultados futuros.','Abrir investigación interactiva','Rendimiento de la cartera','Datos públicos'),
'ko':('Hyperliquid 지갑 연구','CHATS 차트에서 공개 지갑의 손익, 수익률, 포지션 주기와 매수·매도 시점을 연구하세요. 과거 성과가 미래 수익을 보장하지 않습니다.','인터랙티브 연구 열기','지갑 거래 성과','공개 데이터 스냅샷'),
'pt-BR':('Pesquisa de carteiras Hyperliquid','Estude lucros, retornos, ciclos de posições e pontos de entrada e saída nos gráficos do CHATS. Desempenho passado não prevê retornos futuros.','Abrir pesquisa interativa','Desempenho da carteira','Dados públicos'),
'tr':('Hyperliquid cüzdan araştırması','CHATS grafiklerinde açık cüzdanların kârını, getirisini, pozisyon döngülerini ve giriş çıkış noktalarını inceleyin. Geçmiş performans gelecekteki getirileri göstermez.','Etkileşimli araştırmayı aç','Cüzdan işlem performansı','Herkese açık veri'),
'de':('Hyperliquid-Wallet-Analyse','Untersuchen Sie öffentliche Wallet-Gewinne, Renditen, Positionszyklen und Ein- und Ausstiege in CHATS-Charts. Vergangene Ergebnisse sagen zukünftige Renditen nicht voraus.','Interaktive Analyse öffnen','Wallet-Handelsperformance','Öffentliche Daten'),
'ja':('Hyperliquid ウォレット研究','公開ウォレットの損益、収益率、ポジションの推移、売買ポイントを CHATS チャートで研究できます。過去の実績は将来の収益を保証しません。','インタラクティブ分析を開く','ウォレットの取引実績','公開データ'),
'fr':('Recherche de portefeuilles Hyperliquid','Étudiez les profits, rendements, cycles de positions et points d’entrée et de sortie sur les graphiques CHATS. Les performances passées ne préjugent pas des rendements futurs.','Ouvrir la recherche interactive','Performance du portefeuille','Données publiques'),
'vi':('Nghiên cứu ví Hyperliquid','Nghiên cứu lợi nhuận, tỷ suất sinh lời, chu kỳ vị thế và điểm vào ra trên biểu đồ CHATS. Kết quả quá khứ không dự báo lợi nhuận tương lai.','Mở nghiên cứu tương tác','Hiệu suất giao dịch của ví','Dữ liệu công khai'),
'id':('Riset dompet Hyperliquid','Pelajari laba, imbal hasil, siklus posisi serta titik masuk dan keluar pada grafik CHATS. Kinerja masa lalu tidak memprediksi hasil mendatang.','Buka riset interaktif','Kinerja perdagangan dompet','Data publik'),
'ru':('Исследование кошельков Hyperliquid','Изучайте прибыль, доходность, циклы позиций и точки входа и выхода на графиках CHATS. Прошлые результаты не предсказывают будущую доходность.','Открыть интерактивный анализ','Результаты торговли кошелька','Публичные данные'),
'th':('วิเคราะห์กระเป๋า Hyperliquid','ศึกษากำไร ผลตอบแทน รอบสถานะ และจุดเข้าออกบนกราฟ CHATS ผลงานในอดีตไม่รับประกันผลตอบแทนในอนาคต','เปิดการวิเคราะห์แบบโต้ตอบ','ผลการซื้อขายของกระเป๋า','ข้อมูลสาธารณะ'),
'hi':('Hyperliquid वॉलेट शोध','CHATS चार्ट पर सार्वजनिक वॉलेट का लाभ, रिटर्न, पोज़िशन चक्र और प्रवेश व निकास बिंदु देखें। पिछला प्रदर्शन भविष्य के रिटर्न की गारंटी नहीं है।','इंटरैक्टिव शोध खोलें','वॉलेट ट्रेडिंग प्रदर्शन','सार्वजनिक डेटा'),
'ar':('بحث محافظ Hyperliquid','ادرس الأرباح والعوائد ودورات المراكز ونقاط الدخول والخروج على رسوم CHATS. الأداء السابق لا يتنبأ بالعوائد المستقبلية.','افتح البحث التفاعلي','أداء تداول المحفظة','بيانات عامة'),
'uk':('Дослідження гаманців Hyperliquid','Досліджуйте прибуток, дохідність, цикли позицій і точки входу та виходу на графіках CHATS. Минулі результати не передбачають майбутню дохідність.','Відкрити інтерактивний аналіз','Результати торгівлі гаманця','Публічні дані')
}
esc=lambda s:html.escape(str(s),quote=True)
def uri(lang,suffix=''):return f'{ORIGIN}/{lang}/wallet-research/{suffix}'
def alternates(suffix):return ''.join(f'<link rel="alternate" hreflang="{l}" href="{uri(l,suffix)}">' for l in COPY)+f'<link rel="alternate" hreflang="x-default" href="{uri("en",suffix)}">'
def nav(suffix):return '<nav class="wr-feature-tags">'+''.join(f'<a hreflang="{l}" lang="{l}" href="{uri(l,suffix)}">{l}</a>' for l in COPY)+'</nav>'
def page(lang,suffix,title,body,desc,action,stamp):
    u=uri(lang,suffix);direction='rtl' if lang=='ar' else 'ltr'
    interactive='/wallet-research/'+suffix+'?app-lang='+lang
    return f'<!doctype html><html lang="{lang}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | PolyEase Charts</title><meta name="description" content="{esc(desc)}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{u}">{alternates(suffix)}<meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="{ORIGIN}/seo/social.png"><meta property="og:title" content="{esc(title)}"><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/wallet-research/style.css?v=6"></head><body class="wallet-research"><header><a class="brand" href="/"><img src="/icon.svg" alt="">Charts</a><a href="/{lang}/wallet-research/">{esc(COPY[lang][0])}</a></header><main><h1>{esc(title)}</h1><p>{esc(desc)}</p><p><a href="{interactive}" class="wr-action primary">{esc(action)}</a></p><p class="muted">{esc(stamp)} · <a href="https://stats-data.hyperliquid.xyz/Mainnet/leaderboard">Hyperliquid</a></p>{body}{nav(suffix)}</main><script type="module" src="/seo/acquisition.mjs"></script></body></html>'
def main():
    board=json.loads((W/'snapshot.json').read_text());profiles=json.loads((W/'profiles.json').read_text())['wallets'];wallets=board['wallets'];stamp=board['captured_at']
    suffixes=['']+[w['address']+'/' for w in wallets]
    for l,(title,desc,action,detail,source) in COPY.items():
        dest=P/l/'wallet-research';dest.mkdir(parents=True,exist_ok=True)
        rows=[]
        for i,w in enumerate(wallets,1):
            a=w['address'];m=w['periods'].get('month',{});series=profiles.get(a,{}).get('portfolio',{}).get('data',{}).get('month',{}).get('pnl',[])
            rows.append(f'<tr><td>{i}</td><td><a href="/{l}/wallet-research/{a}/">{a[:10]}…{a[-6:]}</a></td><td>{money(m.get("pnl"))}</td><td>{percent(m.get("roi"))}</td><td>{spark(series,112,32)}</td><td>{money(w.get("equity"))}</td></tr>')
            body=f'<section class="wr-panel wr-study"><p class="address">{a}</p><div class="wr-metrics"><div class="wr-metric"><small>30d PnL</small><strong>{money(m.get("pnl"))}</strong></div><div class="wr-metric"><small>30d ROI</small><strong>{percent(m.get("roi"))}</strong></div><div class="wr-metric"><small>Equity</small><strong>{money(w.get("equity"))}</strong></div></div>{spark(series,760,270)}</section><p><a href="/{l}/wallet-research/">{esc(title)}</a></p>'
            sub=dest/a;sub.mkdir(exist_ok=True);(sub/'index.html').write_text(page(l,a+'/',detail+' · '+a[:10],body,desc,action,source+' '+stamp))
        body='<section class="wr-panel"><div class="scroll"><table><thead><tr><th>#</th><th>Wallet</th><th>30d PnL</th><th>30d ROI</th><th>PnL</th><th>Equity</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table></div></section>'
        (dest/'index.html').write_text(page(l,'',title,body,desc,action,source+' '+stamp))
    ns='http://www.sitemaps.org/schemas/sitemap/0.9';x='http://www.w3.org/1999/xhtml';ET.register_namespace('',ns);ET.register_namespace('xhtml',x)
    path=P/'sitemap.xml';tree=ET.parse(path,parser=ET.XMLParser(target=ET.TreeBuilder(insert_comments=True)));root=tree.getroot()
    for el in list(root):
        if '/wallet-research/' in (el.findtext(f'{{{ns}}}loc') or ''):root.remove(el)
    for suffix in suffixes:
        e=ET.SubElement(root,f'{{{ns}}}url');ET.SubElement(e,f'{{{ns}}}loc').text=ORIGIN+'/wallet-research/'+suffix
        for l in COPY:
            e=ET.SubElement(root,f'{{{ns}}}url');ET.SubElement(e,f'{{{ns}}}loc').text=uri(l,suffix)
            for alt in [*COPY,'x-default']:ET.SubElement(e,f'{{{x}}}link',{'rel':'alternate','hreflang':alt,'href':uri('en' if alt=='x-default' else alt,suffix)})
    tree.write(path,encoding='utf-8',xml_declaration=True)
    print('Wallet SEO pages',len(suffixes)*(len(COPY)+1))
if __name__=='__main__':main()

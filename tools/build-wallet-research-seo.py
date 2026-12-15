"""Static localized public research summaries linked to the existing interactive workspace."""
import json, pathlib, html, re, urllib.parse, xml.etree.ElementTree as ET
from public_wallet_research import spark,money,percent
from wallet_research_l10n import L10N
import hashlib,math,datetime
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
INDEXED=json.loads((ROOT/'tools/reference/seo-index-locales.json').read_text())['indexed']
esc=lambda s:html.escape(str(s),quote=True)
def uri(lang,suffix=''):return f'{ORIGIN}/{lang}/wallet-research/{suffix}'
def alternates(suffix):return ''.join(f'<link rel="alternate" hreflang="{l}" href="{uri(l,suffix)}">' for l in COPY if l in INDEXED)+f'<link rel="alternate" hreflang="x-default" href="{uri("en",suffix)}">'
def nav(suffix):return '<nav class="wr-feature-tags">'+''.join(f'<a hreflang="{l}" lang="{l}" href="{uri(l,suffix)}">{NAMES[l]}</a>' for l in COPY)+'</nav>'
OG_LOCALES=dict(zip(COPY, ('en_US','zh_CN','zh_TW','es_ES','ko_KR','pt_BR','tr_TR','de_DE','ja_JP','fr_FR','vi_VN','id_ID','ru_RU','th_TH','hi_IN','ar_AR','uk_UA'), strict=True))
def _utc(value):
    if isinstance(value,(int,float)):return datetime.datetime.fromtimestamp(value/1000,datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')
    return datetime.datetime.fromisoformat(str(value).replace('Z','+00:00')).astimezone(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')

def preview_summary(wallet,stamp):
    """The exact 30d leaderboard figures and snapshot time used in the card, page and og:description."""
    month=(wallet.get('periods') or {}).get('month') or {}
    pnl,roi=month.get('pnl'),month.get('roi')
    if not all(isinstance(v,(int,float)) and math.isfinite(v) for v in (pnl,roi)):return None
    return {'pnl':money(pnl),'roi':percent(roi),'equity':money(wallet.get('equity')) if isinstance(wallet.get('equity'),(int,float)) else None,'positive':pnl>=0,'captured':_utc(stamp)}

def wallet_preview(address,wallet,profile,stamp,out,public_path='/wallet-research/previews'):
    """Render the link preview only from already published snapshot/profile files; no upstream requests."""
    if not re.fullmatch(r'0x[0-9a-f]{40}',address):raise ValueError('invalid wallet')
    summary=preview_summary(wallet,stamp)
    if not summary:return None
    portfolio=profile.get('portfolio') or {}
    raw=((portfolio.get('data') or {}).get('month') or {}).get('pnl') or []
    series=sorted((int(t),float(v)) for t,v in raw if isinstance(t,(int,float)) and isinstance(v,(int,float)) and math.isfinite(t) and math.isfinite(v))
    from PIL import Image,ImageDraw,ImageFont
    def font(n,bold=False):
        try:return ImageFont.truetype('DejaVuSans'+('-Bold' if bold else '')+'.ttf',n)
        except OSError:return ImageFont.load_default(size=n)
    im=Image.new('RGB',(1200,630),'#111827');d=ImageDraw.Draw(im)
    def text(x,y,s,n=22,col='#d1d5db',bold=False):d.text((x,y),str(s),font=font(n,bold),fill=col)
    text(36,22,'CHATS  /  Hyperliquid wallet research',26,'#f8fafc',True)
    text(36,60,address,19)
    up='#34d399' if summary['positive'] else '#fb7185'
    for x,label,value,color in ((36,'30d PnL',summary['pnl'],up),(430,'30d ROI',summary['roi'],'#fb7185' if summary['roi'].startswith('-') else '#34d399'),(760,'Equity',summary['equity'],'#f8fafc')):
        if value is None:continue
        text(x,104,label,19,'#9ca3af');text(x,130,value,32,color,True)
    text(36,180,'Hyperliquid leaderboard snapshot · '+summary['captured'],18,'#9ca3af')
    x0,x1,y0,y1=36,1164,228,488
    if len(series)>=2 and series[-1][0]>series[0][0]:
        lo=min(v for _,v in series);hi=max(v for _,v in series)
        if hi==lo:lo-=1;hi+=1
        for i in range(5):
            y=y0+(y1-y0)*i/4;d.line((x0,y,x1,y),fill='#1f2937')
        span=series[-1][0]-series[0][0]
        d.line([(x0+(t-series[0][0])/span*(x1-x0),y1-(v-lo)/(hi-lo)*(y1-y0)) for t,v in series],fill='#38bdf8',width=4)
        captured=portfolio.get('captured_at')
        caption='Curve: official 30d PnL samples, shape only · '+_utc(series[0][0])+' to '+_utc(series[-1][0])
        if captured:caption+=' · read '+_utc(captured)
        text(36,500,caption,16,'#9ca3af')
    text(36,592,'Historical data. Not a trading signal.',18,'#f8fafc',True)
    text(950,592,'chats.polyease.app',18,'#93c5fd',True)
    out.mkdir(parents=True,exist_ok=True)
    dest=out/(address+'.png');tmp=dest.with_suffix('.tmp');im.save(tmp,format='PNG');tmp.replace(dest)
    return f'{ORIGIN}{public_path}/{address}.png?v={hashlib.sha256(dest.read_bytes()).hexdigest()[:12]}'

def page(lang,suffix,title,body,desc,action,stamp,indexable=True,preview=None,preview_desc=None):
    u=uri(lang,suffix);direction='rtl' if lang=='ar' else 'ltr'
    # data-quality marks a deliberate noindex that the locale index policy must keep.
    robots='<meta name="robots" content="index,follow,max-image-preview:large">' if lang in INDEXED and indexable else '<meta name="robots" content="noindex,follow" data-quality="thin">' if not indexable else '<meta name="robots" content="noindex,follow">'
    links=alternates(suffix) if indexable else ''
    interactive='/wallet-research/'+suffix+'?app-lang='+lang
    social=''
    scripts='<script type="module" src="/seo/acquisition.mjs"></script>'
    if suffix:
        image=esc(preview or f'{ORIGIN}/seo/social.png')
        description=esc(preview_desc or desc)
        social=f'<meta property="og:locale" content="{OG_LOCALES[lang]}"><meta property="og:description" content="{description}"><meta property="og:url" content="{u}"><meta property="og:image:alt" content="{esc(title)}"><meta name="twitter:image" content="{image}">'
        scripts='<script type="module" src="/wallet-research/share-entry.mjs"></script>'
    return f'<!doctype html><html lang="{lang}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | PolyEase Charts</title><meta name="description" content="{esc(desc)}">{robots}<link rel="canonical" href="{u}">{links}<meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="{esc(preview or ORIGIN+"/seo/social.png")}">{social}<meta property="og:title" content="{esc(title)}"><link rel="icon" href="/icon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/wallet-research/style.css?v=retention-final-1"></head><body class="wallet-research"><header><a class="brand" href="/"><img src="/icon.svg" alt="">PolyEase Charts</a><a href="/{lang}/wallet-research/">{esc(COPY[lang][0])}</a></header><main><h1>{esc(title)}</h1><p>{esc(desc)}</p><p><a href="{interactive}" class="wr-action primary">{esc(action)}</a></p><p class="muted">{esc(stamp)} · <a href="https://stats-data.hyperliquid.xyz/Mainnet/leaderboard">Hyperliquid</a></p>{body}{nav(suffix)}</main>{scripts}</body></html>'

# Server-rendered research facts for indexable detail pages; same public data the interactive page reads.
L={
'en':dict(periods='Leaderboard performance',period='Period',pnl='PnL',roi='ROI',day='24h',week='7d',month='30d',allTime='All time',study='Trading performance research',closed='Closed cycles',win='Sample win rate',net='Net PnL before funding',ex='PnL excluding largest win',conc='Largest win / gross wins',dd='30d sampled equity max drawdown',hold='Median holding time',window='Study window',incomplete='Incomplete sample: some fills or markets were unavailable, so the figures below are partial.',delay='Delayed copy simulation',delayNote='Exchange leaderboard returns are not follower returns. Simulations assume a fixed $1,000 start, proportional size and taker costs; for research only.',days='Window',wallet='Wallet',d30='30s delay',d5='5m delay',na='Insufficient history',scope='Main-account perpetuals. Equity drawdown includes deposits and withdrawals. Historical performance does not predict future returns and is not investment advice.',summary='Summary',h='h',dlabel='d',pnl30='30d PnL',roi30='30d ROI',equity='Equity',walletCol='Wallet',curve='Official sampled PnL curve'),
'zh-Hans':dict(periods='排行榜表现',period='周期',pnl='盈亏',roi='收益率',day='24小时',week='7天',month='30天',allTime='全部',study='交易表现研究',closed='已平仓周期',win='样本胜率',net='资金费前净盈亏',ex='去除最大盈利周期后净盈亏',conc='最大盈利占总盈利',dd='30天采样权益最大回撤',hold='中位持仓时间',window='研究窗口',incomplete='样本不完整：部分成交或市场不可用，以下数字为部分结果。',delay='延迟跟单模拟',delayNote='收益采用交易所排行榜口径，不代表跟单收益。模拟假设固定 1,000 美元起始资金、按比例仓位与吃单成本，仅供研究。',days='窗口',wallet='钱包同期',d30='延迟30秒',d5='延迟5分钟',na='历史不足',scope='主账户永续合约；权益回撤含出入金影响。历史表现不代表未来收益，不构成投资建议。',summary='摘要',h='小时',dlabel='天',pnl30='30天盈亏',roi30='30天收益率',equity='权益',walletCol='钱包',curve='官方采样收益曲线'),
'zh-Hant':dict(periods='排行榜表現',period='週期',pnl='盈虧',roi='報酬率',day='24小時',week='7天',month='30天',allTime='全部',study='交易表現研究',closed='已平倉週期',win='樣本勝率',net='資金費前淨盈虧',ex='去除最大獲利週期後淨盈虧',conc='最大獲利佔總獲利',dd='30天採樣權益最大回撤',hold='中位持倉時間',window='研究窗口',incomplete='樣本不完整：部分成交或市場無法取得，以下數字為部分結果。',delay='延遲跟單模擬',delayNote='收益採用交易所排行榜口徑，不代表跟單收益。模擬假設固定 1,000 美元起始資金、按比例倉位與吃單成本，僅供研究。',days='窗口',wallet='錢包同期',d30='延遲30秒',d5='延遲5分鐘',na='歷史不足',scope='主帳戶永續合約；權益回撤含出入金影響。歷史表現不代表未來報酬，不構成投資建議。',summary='摘要',h='小時',dlabel='天',pnl30='30天盈虧',roi30='30天報酬率',equity='權益',walletCol='錢包',curve='官方採樣收益曲線'),
}
L.update(L10N)
NAMES={'en':'English','zh-Hans':'简体中文','zh-Hant':'繁體中文','es':'Español','ko':'한국어','pt-BR':'Português (Brasil)','tr':'Türkçe','de':'Deutsch','ja':'日本語','fr':'Français','vi':'Tiếng Việt','id':'Bahasa Indonesia','ru':'Русский','th':'ไทย','hi':'हिन्दी','ar':'العربية','uk':'Українська'}
def _num(v):return isinstance(v,(int,float)) and v==v
def _dur(ms,c):
    if not _num(ms):return '—'
    h=ms/3600000
    return f'{h/24:.1f}{c["dlabel"]}' if h>=48 else f'{h:.1f}{c["h"]}'
def _day(ms):
    import datetime
    return datetime.datetime.fromtimestamp(ms/1000,datetime.timezone.utc).strftime('%Y-%m-%d') if _num(ms) else '—'
def _pp(v):return '—' if not _num(v) else f'{v:+.2f}%'
def _rate(v):return '—' if not _num(v) else f'{v*100:.1f}%'
def narrative(l,a,w,s,c):
    m=(s or {}).get('metrics') or {};mo=w['periods'].get('month',{})
    if l=='en':
        parts=[f'Wallet {a[:10]}…{a[-6:]} holds about {money(w.get("equity"))} in equity and gained {money(mo.get("pnl"))} ({percent(mo.get("roi"))}) on the Hyperliquid 30-day leaderboard.']
        if m.get('closed'):parts.append(f'In the study window it closed {m["closed"]} position cycles with a {_rate(m.get("win_rate"))} sample win rate and {money(m.get("net_before_funding"))} net before funding; without its single largest win the result is {money(m.get("ex_largest_win"))}, and the median hold was {_dur(m.get("median_hold_ms"),c)}.')
    else:
        trad=l=='zh-Hant'
        parts=[f'钱包 {a[:10]}…{a[-6:]} 权益约 {money(w.get("equity"))}，Hyperliquid 30 天排行榜盈亏 {money(mo.get("pnl"))}（{percent(mo.get("roi"))}）。']
        if m.get('closed'):parts.append(f'研究窗口内共平仓 {m["closed"]} 个周期，样本胜率 {_rate(m.get("win_rate"))}，资金费前净盈亏 {money(m.get("net_before_funding"))}；去除最大一笔盈利后为 {money(m.get("ex_largest_win"))}，中位持仓 {_dur(m.get("median_hold_ms"),c)}。')
        if trad:
            parts=[f'錢包 {a[:10]}…{a[-6:]} 權益約 {money(w.get("equity"))}，Hyperliquid 30 天排行榜盈虧 {money(mo.get("pnl"))}（{percent(mo.get("roi"))}）。']
            if m.get('closed'):parts.append(f'研究窗口內共平倉 {m["closed"]} 個週期，樣本勝率 {_rate(m.get("win_rate"))}，資金費前淨盈虧 {money(m.get("net_before_funding"))}；去除最大一筆獲利後為 {money(m.get("ex_largest_win"))}，中位持倉 {_dur(m.get("median_hold_ms"),c)}。')
    return ' '.join(parts)
def research_html(l,a,w,study,windows):
    c=L.get(l,L['en']);s=(study.get('wallets') or {}).get(a);dw=(windows.get('wallets') or {}).get(a) or {}
    rows=''.join(f'<tr><th scope="row">{esc(c[k])}</th><td>{money(w["periods"].get(k,{}).get("pnl"))}</td><td>{percent(w["periods"].get(k,{}).get("roi"))}</td></tr>' for k in ('day','week','month','allTime'))
    # The narrative is already the page intro and meta description; do not repeat it here.
    out=f'<section class="wr-panel"><h2>{esc(c["periods"])}</h2><table><thead><tr><th>{esc(c["period"])}</th><th>{esc(c["pnl"])}</th><th>{esc(c["roi"])}</th></tr></thead><tbody>{rows}</tbody></table></section>'
    if s:
        m=s.get('metrics') or {}
        facts=[(c['closed'],m.get('closed','—')),(c['win'],_rate(m.get('win_rate'))),(c['net'],money(m.get('net_before_funding'))),(c['ex'],money(m.get('ex_largest_win'))),(c['conc'],_rate(m.get('largest_win_share'))),(c['dd'],_rate(s.get('equity_drawdown'))),(c['hold'],_dur(m.get('median_hold_ms'),c)),(c['window'],_day(s.get('start_ms'))+' – '+_day(s.get('end_ms')))]
        out+=f'<section class="wr-panel"><h2>{esc(c["study"])}</h2>'+('' if s.get('complete') else f'<p class="muted">{esc(c["incomplete"])}</p>')+'<dl class="wr-facts">'+''.join(f'<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>' for k,v in facts)+'</dl></section>'
    if dw:
        drows=''
        for key in ('1','7','30'):
            x=dw.get(key)
            if not x:continue
            ok=x.get('status')=='available'
            drows+=f'<tr><th scope="row">{key}{esc(c["dlabel"])}</th>'+(''.join(f'<td>{_pp(x.get(k))}</td>' for k in ('wallet_return_pct','30s','5m')) if ok else f'<td colspan="3">{esc(c["na"])}</td>')+'</tr>'
        out+=f'<section class="wr-panel"><h2>{esc(c["delay"])}</h2><p class="muted">{esc(c["delayNote"])}</p><table><thead><tr><th>{esc(c["days"])}</th><th>{esc(c["wallet"])}</th><th>{esc(c["d30"])}</th><th>{esc(c["d5"])}</th></tr></thead><tbody>{drows}</tbody></table></section>'
    out+=f'<p class="muted">{esc(c["scope"])}</p>'
    return out
def dataset_ld(l,a,w,stamp):
    return '<script type="application/ld+json">'+json.dumps({'@context':'https://schema.org','@type':'Dataset','name':f'Hyperliquid wallet {a} trading performance','description':'Public Hyperliquid leaderboard, fills and portfolio data summarized by PolyEase Charts for research.','url':uri(l,a+'/'),'inLanguage':l,'dateModified':stamp,'creator':{'@type':'Organization','name':'PolyEase Charts','alternateName':'CHATS','url':ORIGIN+'/'},'isBasedOn':'https://api.hyperliquid.xyz/info','license':ORIGIN+'/data/','variableMeasured':['PnL','ROI','equity','win rate','max drawdown','delayed copy return']},ensure_ascii=False).replace('<','\\u003c')+'</script>'
MIN_INDEXED_CYCLES=10
def eligible_detail(wallet, study):
    # Publish a discovery URL only when the static research contains completed cycles.
    # All interactive and localized detail pages remain available regardless of coverage.
    # While the site has little search authority, thin programmatic pages hurt the whole
    # domain: only wallets with a complete study of at least MIN_INDEXED_CYCLES closed
    # cycles are indexable; the rest stay reachable but noindex,follow.
    row=(study.get('wallets') or {}).get(wallet['address']) or {}
    return row.get('complete') is True and (row.get('metrics') or {}).get('closed',0)>=MIN_INDEXED_CYCLES

def main():
    study=json.loads((W/'study.json').read_text()) if (W/'study.json').exists() else {};windows=json.loads((W/'delay-windows.json').read_text()) if (W/'delay-windows.json').exists() else {}
    board=json.loads((W/'snapshot.json').read_text());profiles=json.loads((W/'profiles.json').read_text())['wallets'];wallets=board['wallets'];stamp=board['captured_at']
    suffixes=['']+[w['address']+'/' for w in wallets if eligible_detail(w,study)]
    previews={w['address']:wallet_preview(w['address'],w,profiles.get(w['address'],{}),stamp,W/'previews') for w in wallets}
    for l,(title,desc,action,detail,source) in COPY.items():
        c=L.get(l,L['en'])
        dest=P/l/'wallet-research';dest.mkdir(parents=True,exist_ok=True)
        hub=P/l/'index.html'
        if hub.exists():
            # The interactive ranking follows the site language, so each locale guide hub carries the crawlable entry instead.
            markup=re.sub(r'<p class="guide-research-link">.*?</p>','',hub.read_text())
            hub.write_text(markup.replace('</main>',f'<p class="guide-research-link"><a href="/{l}/wallet-research/">{esc(title)}</a></p></main>',1))
        rows=[]
        for i,w in enumerate(wallets,1):
            a=w['address'];m=w['periods'].get('month',{});series=profiles.get(a,{}).get('portfolio',{}).get('data',{}).get('month',{}).get('pnl',[])
            rows.append(f'<tr><td>{i}</td><td><a href="/{l}/wallet-research/{a}/">{a[:10]}…{a[-6:]}</a></td><td>{money(m.get("pnl"))}</td><td>{percent(m.get("roi"))}</td><td>{spark(series,112,32,c["curve"])}</td><td>{money(w.get("equity"))}</td></tr>')
            body=f'<section class="wr-panel wr-study"><p class="address">{a}</p><div class="wr-metrics"><div class="wr-metric"><small>{esc(c["pnl30"])}</small><strong>{money(m.get("pnl"))}</strong></div><div class="wr-metric"><small>{esc(c["roi30"])}</small><strong>{percent(m.get("roi"))}</strong></div><div class="wr-metric"><small>{esc(c["equity"])}</small><strong>{money(w.get("equity"))}</strong></div></div>{spark(series,760,270,c["curve"])}</section>'+research_html(l,a,w,study,windows)+dataset_ld(l,a,w,stamp)+f'<p><a href="/{l}/wallet-research/">{esc(title)}</a></p>'
            sub=dest/a;sub.mkdir(exist_ok=True);wdesc=narrative(l,a,w,(study.get('wallets') or {}).get(a),c) if l in ('en','zh-Hans','zh-Hant') else desc
            (sub/'index.html').write_text(page(l,a+'/',detail+' · '+a[:10]+'…'+a[-4:],body,wdesc,action,source+' '+stamp,indexable=a+'/' in suffixes,preview=previews[a],preview_desc=(lambda x:f'{source} {x["captured"]} · {c["pnl30"]} {x["pnl"]} · {c["roi30"]} {x["roi"]}. {desc}' if x else None)(preview_summary(w,stamp))))
        body='<section class="wr-panel"><div class="scroll"><table><thead><tr><th>#</th><th>'+esc(c['walletCol'])+'</th><th>'+esc(c['pnl30'])+'</th><th>'+esc(c['roi30'])+'</th><th>'+esc(c['pnl'])+'</th><th>'+esc(c['equity'])+'</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table></div></section>'
        (dest/'index.html').write_text(page(l,'',title,body,desc,action,source+' '+stamp))
    ns='http://www.sitemaps.org/schemas/sitemap/0.9';x='http://www.w3.org/1999/xhtml';ET.register_namespace('',ns);ET.register_namespace('xhtml',x)
    path=P/'sitemap.xml';tree=ET.parse(path,parser=ET.XMLParser(target=ET.TreeBuilder(insert_comments=True)));root=tree.getroot()
    for el in list(root):
        if '/wallet-research/' in (el.findtext(f'{{{ns}}}loc') or ''):root.remove(el)
    for suffix in suffixes:
        if not suffix:
            e=ET.SubElement(root,f'{{{ns}}}url');ET.SubElement(e,f'{{{ns}}}loc').text=ORIGIN+'/wallet-research/'
        for l in INDEXED:
            e=ET.SubElement(root,f'{{{ns}}}url');ET.SubElement(e,f'{{{ns}}}loc').text=uri(l,suffix)
            for alt in [*INDEXED,'x-default']:ET.SubElement(e,f'{{{x}}}link',{'rel':'alternate','hreflang':alt,'href':uri('en' if alt=='x-default' else alt,suffix)})
    tree.write(path,encoding='utf-8',xml_declaration=True)
    print('Wallet localized pages generated', (len(wallets)+1)*len(COPY), 'wallet sitemap URLs', 1+len(suffixes)*len(INDEXED))
if __name__=='__main__':main()

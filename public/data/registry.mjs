import {CBOE_DAILY_IDS} from '../financial-symbols.mjs';
export const REVIEWED_ON = "2026-11-24";

export const PURPOSES = Object.freeze({
  direct: "用户直连（个人使用）",
  localImport: "本地导入（私用）",
  serverInternal: "自托管（内部请求）",
  serverPublic: "服务端公开再分发",
  commercial: "商业使用",
});

export const RIGHT_LABELS = Object.freeze({
  allowed: "有依据",
  conditional: "有条件",
  unknown: "待核实",
  prohibited: "免费渠道不允许",
});

const hyperliquid = "https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/";
const hlLinks = [
  ["请求限额", hyperliquid + "rate-limits-and-user-limits"],
  ["应用条款", "https://app.hyperliquid.xyz/terms"],
];

const entries = [
  {
    id:'binance-spot',name:'Binance Spot public market data',market:'现货',coverage:'活跃交易对、K 线和公开成交',status:'浏览器直连候选 · 发布待条款与地域核验',
    access:'公开 REST / WebSocket，无需 API key；由浏览器独立限流。',rights:{direct:'conditional'},
    note:'仅用于用户浏览器直接读取。条款、地域、展示及再分发权待核验；服务端公开分发未授权。',
    links:[['Spot API','https://developers.binance.com/en/docs/products/spot/rest-api'],['Spot streams','https://developers.binance.com/en/docs/products/spot/web-socket-streams']],
  },
  {
    id:'binance-usdm',name:'Binance USD-M Futures public market data',market:'USD-M 永续',coverage:'活跃永续合约、K 线和公开成交',status:'浏览器直连候选 · 发布待条款与地域核验',
    access:'公开 REST / WebSocket，无需 API key；由浏览器独立限流。',rights:{direct:'conditional'},
    note:'仅用于用户浏览器直接读取。条款、地域、展示及再分发权待核验；服务端公开分发未授权。',
    links:[['USD-M REST','https://developers.binance.com/en/docs/products/derivatives-trading-usds-futures/market-data/rest-api/Exchange-Information'],['USD-M streams','https://developers.binance.com/en/docs/products/derivatives-trading-usds-futures/websocket-market-streams/Live-Subscribing-Unsubscribing-to-streams']],
  },
  {
    id: "hyperliquid-rest", name: "Hyperliquid REST", market: "加密现货与永续合约",
    coverage: "Info API 市场快照与近期 K 线",
    status: "已有直连 · 服务端候选",
    access: "公开行情请求无需密钥。REST 每 IP 共用每分钟 1,200 权重；部分请求成本取决于返回条数。",
    rights: { direct: "conditional" },
    note: "按公开市场端点、地域及限额使用。公开端点本身不提供再分发授权依据。",
    links: [["Info API", hyperliquid + "info-endpoint"], ...hlLinks],
  },
  {
    id: "hyperliquid-ws", name: "Hyperliquid WebSocket", market: "加密现货与永续合约",
    coverage: "实时成交、订单簿及市场更新",
    status: "已有直连 · 流式来源",
    access: "公开行情订阅无需密钥。每 IP 最多 10 个连接；每分钟最多新建 30 个连接，并有订阅与消息上限。",
    rights: { direct: "conditional" },
    note: "按公开行情订阅、地域及限额使用。流式订阅未接入请求队列。",
    links: [["WebSocket 文档", hyperliquid + "websocket"], ...hlLinks],
  },
  {
    id: "binance-vision", name: "Binance Vision", market: "币安现货与期货",
    coverage: "历史成交、K 线及部分衍生品指标（日／月归档）",
    status: "候选归档",
    access: "公开档案免费下载，按交易对与文件粒度提供。未核实通用下载配额。",
    rights: { direct: "conditional", localImport: "conditional", serverInternal: "conditional", serverPublic: "conditional", commercial: "prohibited" },
    note: "2026-08-26 数据集条款规定非商业用途范围、署名与相同方式共享等条件。服务端托管与再分发须核对具体用途及限制；商业使用需另签许可。",
    links: [["数据目录", "https://data.binance.vision/"], ["数据集条款", "https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md"]],
  },
  {
    id: "ecb-reference-fx", name: "ECB 参考汇率", market: "欧元参考外汇",
    coverage: "ECB 官方每日欧元参考汇率 EXR",
    status: "已有直连 · 服务端候选",
    access: "公开统计及 API，无需购买行情订阅。未核实通用请求配额。",
    rights: { direct: "allowed", localImport: "allowed", serverInternal: "allowed", serverPublic: "conditional", commercial: "conditional" },
    note: "仅限已核验 ECB 发布的七种每日参考汇率原始 CSV，服务端可按条件分发，保留全部元数据和署名；已登记的 EUR/USD 标的仅显示原始观测数值及来源，完整元数据仍可通过原始 CSV 查看；非交易报价。",
    links: [
      ["参考汇率", "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html"],
      ["API 文档", "https://data.ecb.europa.eu/help/api/data"],
      ["统计复用政策", "https://www.ecb.europa.eu/stats/ecb_statistics/governance_and_quality_framework/html/usage_policy.en.html"],
    ],
  },
  {
    id: "sec-edgar", name: "SEC EDGAR", market: "美国证券申报公司基本面",
    coverage: "Company Facts 各申报期的 XBRL 事实和单位",
    status: "官方共享适配器（待确认联系信息） / 本地文件导入",
    access: "公开 API 无密钥，SEC Fair Access 每用户合计最多每秒 10 次请求，自动访问须按 SEC 指引标识客户端。CLI 只读本地文件。",
    rights: { direct: "conditional", localImport: "allowed", serverInternal: "conditional" },
    note: "SEC FAQ 说明公开申报内容可复用。仅对官方 data.sec.gov Company Facts 和已匹配上市公司 Submissions 固定端点开放公共共享；用户导入文件仍未核验、禁止服务端再分发。",
    links: [
      ["Company Facts API", "https://www.sec.gov/search-filings/edgar-application-programming-interfaces"],
      ["Fair Access", "https://www.sec.gov/about/developer-resources"],
      ["SEC 复用说明", "https://www.sec.gov/about/webmaster-frequently-asked-questions"],
    ],
  },
  {
    id: "oanda", name: "OANDA", market: "外汇及贵金属",
    coverage: "授权账户返回的外汇及黄金白银行情",
    status: "已有直连 · 需要账户",
    access: "用户在浏览器提供个人 API Token；行情只读。",
    rights: { direct: "conditional" },
    note: "实际可用标的取决于授权账户；未授予服务端公开再分发权限。",
    links: [["REST API", "https://developer.oanda.com/rest-live-v20/introduction/"], ["API Token", "https://developer.oanda.com/rest-live-v20/authentication/"]],
  },
  {
    id: "alpaca-iex", name: "Alpaca IEX", market: "美国股票与 ETF · IEX 单市场",
    coverage: "IEX 实时行情及适用的历史数据",
    status: "候选 · 需要账户",
    access: "Basic 免费计划需要账户凭据。历史 API 每分钟 200 次，WebSocket 订阅最多 30 个标的。",
    rights: { direct: "conditional" },
    note: "文档列出账户访问范围。内部留存、商业使用与公开再分发需核实适用协议。",
    links: [
      ["Basic 计划", "https://docs.alpaca.markets/us/v1.1/docs/about-market-data-api"],
      ["IEX 数据说明", "https://docs.alpaca.markets/us/v1.1/docs/market-data-faq"],
    ],
  },
  {
    id: "twelve-data", name: "Twelve Data", market: "免费计划覆盖的股票、外汇与加密资产",
    coverage: "Basic 计划的行情及时间序列",
    status: "候选 · 需要 API 密钥",
    access: "Basic 每分钟 8 credits，每日 800 credits；成本按端点与标的计。WebSocket 为试用额度。",
    rights: { direct: "conditional", localImport: "conditional", serverInternal: "conditional", serverPublic: "prohibited", commercial: "prohibited" },
    note: "免费计划限个人非商业用途。公开展示或分发需相应套餐、附加授权及市场许可。",
    links: [["Basic 定价与配额", "https://twelvedata.com/pricing"], ["使用条款", "https://twelvedata.com/terms"]],
  },
  {
    id: "akshare", name: "AKShare", market: "中国股票、基金、期货及宏观等",
    coverage: "Python 接口聚合多个上游，覆盖按数据集变化",
    status: "候选 · 需核实各上游",
    access: "项目代码开源。访问条件、限额、覆盖及稳定性由具体上游决定。",
    rights: { direct: "conditional" },
    note: "项目注明研究用途并要求遵守上游条款。代码许可不代表行情数据授权。",
    links: [
      ["项目与免责声明", "https://github.com/akfamily/akshare"],
      ["上游使用说明", "https://github.com/akfamily/aktools/blob/main/README_EN.md#disclaimer"],
    ],
  },
  {
    id: "bls-public-series", name: "BLS public time series", market: "美国经济数据",
    coverage: "官方 CPI、就业及失业率原始时间序列",
    status: "公开官方经济时间序列",
    access: "BLS Public Data API v1，无需密钥；批量请求。",
    rights: { serverInternal: "allowed" },
    note: "BLS 官方统计为公有领域；署名 BLS。仅开放已登记的四个原始序列，不将统计月份视为发布日期。",
    links: [["API", "https://www.bls.gov/developers/"], ["版权说明", "https://www.bls.gov/opub/copyright-information.htm"]],
    reviewedOn: "2026-12-01",
  },
  {
    id: "us-treasury-yields", name: "US Treasury CMT", market: "美国国债收益率",
    coverage: "美国财政部官方2年、10年和30年期每日固定期限收益率",
    status: "官方公开参考数据",
    access: "财政部年度 CSV，无需密钥。",
    rights: { serverInternal: "allowed" },
    note: "仅开放财政部自行公布的已登记收益率原值，保留来源；非实时可执行报价。",
    links: [["官方数据", "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?type=daily_treasury_yield_curve"], ["历史数据", "https://home.treasury.gov/interest-rates-data-csv-archive/"]],
    reviewedOn: "2026-12-02",
  },
  {
    id: "cboe-volatility", name: "Cboe volatility indices", market: "波动率指数",
    coverage: "VIX 等官方历史数据",
    status: "VIX 系列日线 · 项目已确认可使用",
    access: "官方历史 CSV 可下载；实时数据为独立行情服务。",
    rights: {},
    note: "按项目所有者于2026-12-02确认的使用范围，仅开放 VIX、VIX3M、VVIX、VIX9D、VIX6M、VIX1Y 官方历史观察值；不含实时行情。",
    links: [["历史数据", "https://www.cboe.com/tradable-products/vix/vix-historical-data"], ["指数行情", "https://www.cboe.com/data/global-indices-feed"]],
    reviewedOn: "2026-12-01",
  },
  {
    id: "dukascopy", name: "Dukascopy", market: "外汇及部分商品与金融工具",
    coverage: "Historical Data Export 历史买卖报价与成交量",
    status: "候选 · 手动导出",
    access: "官方网页提供免费历史导出。未核实自动下载配额。另有费用由请求者承担的 S3 渠道。",
    rights: { direct: "allowed", localImport: "conditional" },
    note: "免费网页导出用于本地研究时仍应核实适用条件。未确认自动获取、商业使用或公开再分发权。",
    links: [
      ["官方历史导出", "https://www.dukascopy.com/api/data/get/historical-data-export"],
      ["免费导出说明", "https://www.dukascopy.com/swiss/english/marketwatch/historical/"],
      ["S3 渠道", "https://wiki.dukascopy.com/en/development/data-export/"],
    ],
  },
];

export const SOURCES = Object.freeze(entries.map(entry => Object.freeze({
  ...entry,
  reviewedOn: entry.reviewedOn ?? REVIEWED_ON,
  rights: Object.freeze(Object.fromEntries(Object.keys(PURPOSES).map(purpose => [
    purpose, entry.rights[purpose] ?? "unknown",
  ]))),
  links: Object.freeze(entry.links.map(link => Object.freeze(link))),
})));

const byId = new Map(SOURCES.map(source => [source.id, source]));

export function getSource(sourceId) {
  return byId.get(sourceId);
}

// Documents conditional uses without treating their conditions as fulfilled.
export function checkEntitlement(sourceId, purpose, scope) {
  if(sourceId === 'cboe-volatility' && ['serverInternal','serverPublic'].includes(purpose) &&
      scope?.operation === 'financialSeries' && Object.keys(scope.params ?? {}).length === 1 &&
      CBOE_DAILY_IDS.includes(scope.params.id)) return {status:'allowed',allowed:true};

  if(sourceId === 'cboe-volatility' && purpose === 'serverInternal' && scope?.operation === 'financialSeries' &&
      Object.keys(scope.params??{}).length===1 && scope.params.group==='daily-volatility') return {status:'allowed',allowed:true};

  if(sourceId === 'bls-public-series' && purpose === 'serverPublic' &&
      scope?.operation === 'financialSeries' && Object.keys(scope.params ?? {}).length === 1 &&
      ['BLS:CUSR0000SA0','BLS:LNS14000000','BLS:CES0000000001','BLS:CUUR0000SA0'].includes(scope.params.id))
    return {status:'allowed',allowed:true};
  if(sourceId === 'us-treasury-yields' && purpose === 'serverPublic' &&
      scope?.operation === 'financialSeries' && Object.keys(scope.params ?? {}).length === 1 &&
      ['UST:US02Y','UST:US10Y','UST:US30Y'].includes(scope.params.id))
    return {status:'allowed',allowed:true};
  if(sourceId === 'ecb-reference-fx' && purpose === 'serverPublic' &&
      scope?.operation === 'financialSeries' && Object.keys(scope.params ?? {}).length === 1 &&
      scope.params.id === 'ECB:EURUSD')
    return {status:'allowed',allowed:true};
  // Only the reviewed ECB-published EXR daily reference CSV, unmodified with attribution.
  if (sourceId === 'ecb-reference-fx' && purpose === 'serverPublic' &&
      scope?.operation === 'referenceRatesCsv' && Object.keys(scope.params ?? {}).length === 1 &&
      ['USD','CAD','GBP','JPY','CHF','AUD','CNY'].includes(scope.params.currency)) {
    return {status:'allowed',allowed:true};
  }
  if (sourceId === 'sec-edgar' && purpose === 'serverPublic' && ['companyFacts','submissions'].includes(scope?.operation) &&
      Object.keys(scope.params ?? {}).length === 1 && /^\d{10}$/.test(scope.params.cik ?? '') && Number(scope.params.cik)>0)
    return {status:'allowed',allowed:true};
  const status = Object.hasOwn(PURPOSES, purpose) ?
    (getSource(sourceId)?.rights[purpose] ?? "unknown") : "unknown";
  return { status, allowed: status === "allowed" };
}

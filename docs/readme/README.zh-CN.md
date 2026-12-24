<p align="center">
<a href="../../README.md">English</a> ·
<b>简体中文</b> ·
<a href="README.zh-TW.md">繁體中文</a> ·
<a href="README.ja.md">日本語</a> ·
<a href="README.ko.md">한국어</a> ·
<a href="README.es.md">Español</a> ·
<a href="README.pt-BR.md">Português (Brasil)</a> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.tr.md">Türkçe</a> ·
<a href="README.vi.md">Tiếng Việt</a>
</p>

<div align="center">

<img src="../../public/icon.svg" width="72" height="72" alt="PolyEase Charts 标志">

# PolyEase Charts

**一个屏幕最多同时看 16 张实时图表。免费，打开浏览器就能用，无需注册。**

加密货币、股票相关永续合约、黄金和外汇集中在一个工作区，配备 500 多种指标、<br>
兼容 Pine 的脚本，还能把 Hyperliquid 头部钱包的真实买卖点画到你的图上。

### [立即打开图表 →](https://chats.polyease.app/?app-lang=zh-Hans)

[多图工作区](https://chats.polyease.app/?preset=16-charts&app-lang=zh-Hans) ·
[钱包研究](https://chats.polyease.app/zh-Hans/wallet-research/) ·
[与 TradingView 对比](https://chats.polyease.app/compare/tradingview/) ·
[帮助中心](https://chats.polyease.app/zh-Hans/help/)

</div>

<a href="https://chats.polyease.app/?preset=16-charts&app-lang=zh-Hans"><img src="../images/multi-chart.webp" alt="PolyEase Charts 多图工作区：实时加密行情、自选列表和订单簿"></a>

## 看清头部钱包到底在交易什么

按盈利、收益率或风险给 Hyperliquid 公开钱包排名，再点开任意一个，研究数字背后的仓位。无需连接钱包。

<a href="https://chats.polyease.app/zh-Hans/wallet-research/"><img src="../images/wallet-ranking.webp" alt="钱包研究：按 30 天盈利排名，并显示账户收益率和净值回撤"></a>

点一下，就能把该钱包的开仓、平仓和当前持仓放到实时图表上。

<a href="https://chats.polyease.app/zh-Hans/wallet-research/"><img src="../images/wallet-trades.webp" alt="四张实时图表上标出某公开钱包的开平仓，旁边是当前持仓"></a>

## 500 多种指标，用大白话讲清楚

可以按名称搜索，也可以按想了解的问题搜索，比如趋势、动量或支撑位。先预览，再叠加到图上。手上有 Pine 脚本？粘贴到 [Pine 实验室](https://chats.polyease.app/pine/)运行，并查看[兼容范围](https://chats.polyease.app/pine-script/)。

<a href="https://chats.polyease.app/?symbol=HYPE&interval=4h&app-lang=zh-Hans"><img src="../images/indicators.webp" alt="HYPE 4 小时图：布林带、均线、成交量、RSI 和 MACD"></a>

## 加密货币、股票、黄金、外汇放在一起看

把 NVDA 和 BTC、黄金并排对比，同时查看实时资金费率、未平仓量和盘口深度。股票、金属和外汇永续是合约，不代表持有标的资产。

<a href="https://chats.polyease.app/?symbol=xyz:NVDA&interval=4h&app-lang=zh-Hans"><img src="../images/stock-perps.webp" alt="NVDA 永续 4 小时图：资金费率、未平仓量和实时订单簿"></a>

## 工作区功能一览

| | |
|---|---|
| **布局** | 1–16 图，每张图可独立选择市场和周期，也可联动 |
| **分析** | 画线工具、历史回放、策略回测和市场扫描 |
| **订单流** | 基于本次会话成交的[足迹图、CVD、成交量分布和 TPO](https://chats.polyease.app/pro/) |
| **提醒** | 价格和指标条件触发后推送到 Telegram（需登录） |
| **交易** | 在图上进行 Hyperliquid 下单、止盈和止损，由你的钱包确认 |
| **迁移** | [导入受支持的 TradingView 自选、指标和工作区数据](https://chats.polyease.app/tradingview-migration/) |
| **语言** | 17 种界面语言：除上方 10 种外，还有 [Français](https://chats.polyease.app/fr/) · [Deutsch](https://chats.polyease.app/de/) · [Bahasa Indonesia](https://chats.polyease.app/id/) · [العربية](https://chats.polyease.app/ar/) · [हिन्दी](https://chats.polyease.app/hi/) · [ไทย](https://chats.polyease.app/th/) · [Українська](https://chats.polyease.app/uk/) |
| **手机** | 浏览器直接使用，也可安装到主屏幕 |

图表免费。交易时需支付交易所手续费，符合条件的订单可能包含 0.01% 的 builder 费用。详见[功能、使用条件与限制](https://chats.polyease.app/features/)。

## 接入你的 AI 助手

免费的只读 MCP 服务，为 AI 助手提供市场搜索、503 种指标算法、多市场筛选和图表链接。无需密钥或账号，它不能交易，也不能读取钱包。

```json
{
  "mcpServers": {
    "polyease-charts": {
      "type": "http",
      "url": "https://chats.polyease.app/mcp"
    }
  }
}
```

交易所行情由你的助手直接向数据源获取。全部工具见 [MCP 指南](https://chats.polyease.app/mcp-guide/)。

## 本地运行

需要 Node.js 24 或更高版本。

```bash
git clone https://github.com/mcndvf/charts-polyease.git
cd charts-polyease
npm ci
npx http-server public -a 127.0.0.1 -p 8789
```

然后打开 <http://127.0.0.1:8789/>。运行 `npm test` 执行测试。服务、配置、部署和已知缺口见[实现说明](../implementation-notes.md)（英文）。

## 许可证

源码可见，采用 [MITNC-1.0](../../LICENSE)；Pine 运行器文件除外，采用 AGPL-3.0。详见 [LICENSING.md](../../LICENSING.md)。

如果 PolyEase Charts 对你有帮助，欢迎点个 ⭐，让更多交易者看到它。最新动态请关注 [@polyease](https://x.com/polyease)。

<sub>截图为 2026 年 12 月 24 日（UTC）的线上产品实拍。仅供研究，不构成投资建议，历史表现不代表未来收益。</sub>

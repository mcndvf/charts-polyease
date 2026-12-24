<p align="center">
<a href="../../README.md">English</a> ·
<a href="README.zh-CN.md">简体中文</a> ·
<b>繁體中文</b> ·
<a href="README.ja.md">日本語</a> ·
<a href="README.ko.md">한국어</a> ·
<a href="README.es.md">Español</a> ·
<a href="README.pt-BR.md">Português (Brasil)</a> ·
<a href="README.ru.md">Русский</a> ·
<a href="README.tr.md">Türkçe</a> ·
<a href="README.vi.md">Tiếng Việt</a>
</p>

<div align="center">

<img src="../../public/icon.svg" width="72" height="72" alt="PolyEase Charts">

# PolyEase Charts

**一個畫面最多同時看 16 張即時圖表。免費，打開瀏覽器就能用，無需註冊。**

加密貨幣、股票相關永續合約、黃金和外匯集中在同一個工作區，配備 500 多種指標、相容 Pine 的腳本，還能把 Hyperliquid 頂尖錢包的真實買賣點畫到你的圖上。

### [立即開啟圖表 →](https://chats.polyease.app/?app-lang=zh-Hant)

[多圖工作區](https://chats.polyease.app/?preset=16-charts&app-lang=zh-Hant) ·
[錢包研究](https://chats.polyease.app/zh-Hant/wallet-research/) ·
[與 TradingView 比較](https://chats.polyease.app/compare/tradingview/) ·
[說明中心](https://chats.polyease.app/zh-Hant/help/)

</div>

<a href="https://chats.polyease.app/?preset=16-charts&app-lang=zh-Hant"><img src="../images/multi-chart.webp" alt="PolyEase Charts 多圖工作區：即時加密行情、自選清單和訂單簿"></a>

## 看清頂尖錢包到底在交易什麼

依獲利、報酬率或風險為 Hyperliquid 公開錢包排名，再點開任何一個，研究數字背後的部位。無需連接錢包。

<a href="https://chats.polyease.app/zh-Hant/wallet-research/"><img src="../images/wallet-ranking.webp" alt="依 30 天獲利排名的公開錢包"></a>

點一下，就能把該錢包的開倉、平倉和目前持倉放到即時圖表上。

<a href="https://chats.polyease.app/zh-Hant/wallet-research/"><img src="../images/wallet-trades.webp" alt="四張即時圖表上標出某公開錢包的開平倉"></a>

## 500 多種指標，用白話講清楚

可以依名稱搜尋，也可以依想了解的問題搜尋，例如趨勢、動能或支撐。先預覽，再疊加到圖上。手上有 Pine 腳本？貼到 [Pine 實驗室](https://chats.polyease.app/pine/)執行，並查看[相容範圍](https://chats.polyease.app/pine-script/)。

<a href="https://chats.polyease.app/?symbol=HYPE&interval=4h&app-lang=zh-Hant"><img src="../images/indicators.webp" alt="HYPE 4 小時圖：布林通道、均線、成交量、RSI 和 MACD"></a>

## 加密貨幣、股票、黃金、外匯放在一起看

把 NVDA 和 BTC、黃金並排比較，同時查看即時資金費率、未平倉量和掛單深度。股票、金屬和外匯永續是合約，不代表持有標的資產。

<a href="https://chats.polyease.app/?symbol=xyz:NVDA&interval=4h&app-lang=zh-Hant"><img src="../images/stock-perps.webp" alt="NVDA 永續 4 小時圖：資金費率、未平倉量和即時訂單簿"></a>

## 工作區功能一覽

| | |
|---|---|
| **版面** | 1–16 張圖，每張可獨立選擇市場和週期，也可連動 |
| **分析** | 畫線工具、歷史回放、策略回測和市場掃描 |
| **訂單流** | 根據本次連線期間成交的[足跡圖、CVD、成交量分布和 TPO](https://chats.polyease.app/pro/) |
| **提醒** | 價格和指標條件觸發後推送到 Telegram（需登入） |
| **交易** | 在圖上進行 Hyperliquid 下單、停利和停損，由你的錢包確認 |
| **遷移** | [匯入受支援的 TradingView 自選、指標和工作區資料](https://chats.polyease.app/tradingview-migration/) |
| **語言** | 17 種介面語言：除上方 10 種外，還有 [Français](https://chats.polyease.app/fr/) · [Deutsch](https://chats.polyease.app/de/) · [Bahasa Indonesia](https://chats.polyease.app/id/) · [العربية](https://chats.polyease.app/ar/) · [हिन्दी](https://chats.polyease.app/hi/) · [ไทย](https://chats.polyease.app/th/) · [Українська](https://chats.polyease.app/uk/) |
| **手機** | 瀏覽器直接使用，也可安裝到主畫面 |

圖表免費。交易時需支付交易所手續費，符合條件的訂單可能包含 0.01% 的 builder 費用。詳見[功能、使用條件與限制](https://chats.polyease.app/features/)。

## 接入你的 AI 助手

免費的唯讀 MCP 服務，為 AI 助手提供市場搜尋、503 種指標演算法、多市場篩選和圖表連結。無需金鑰或帳號，它不能交易，也不能讀取錢包。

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

交易所行情由你的助手直接向資料來源取得。全部工具見 [MCP 指南](https://chats.polyease.app/mcp-guide/)。

## 在本機執行

需要 Node.js 24 或更新版本。

```bash
git clone https://github.com/mcndvf/charts-polyease.git
cd charts-polyease
npm ci
npx http-server public -a 127.0.0.1 -p 8789
```

然後開啟 <http://127.0.0.1:8789/>。執行 `npm test` 進行測試。服務、設定、部署和已知缺口見[實作說明](../implementation-notes.md)（英文）。

## 授權條款

原始碼可見，採用 [MITNC-1.0](../../LICENSE)；Pine 執行器檔案除外，採用 AGPL-3.0。詳見 [LICENSING.md](../../LICENSING.md)。

如果 PolyEase Charts 對你有幫助，歡迎點個 ⭐，讓更多交易者看到它。最新動態請追蹤 [@polyease](https://x.com/polyease)。

<sub>截圖為 2026 年 12 月 24 日（UTC）的線上產品實拍。僅供研究，不構成投資建議，歷史表現不代表未來收益。</sub>

<p align="center">
<b>English</b> ·
<a href="docs/readme/README.zh-CN.md">简体中文</a> ·
<a href="docs/readme/README.zh-TW.md">繁體中文</a> ·
<a href="docs/readme/README.ja.md">日本語</a> ·
<a href="docs/readme/README.ko.md">한국어</a> ·
<a href="docs/readme/README.es.md">Español</a> ·
<a href="docs/readme/README.pt-BR.md">Português (Brasil)</a> ·
<a href="docs/readme/README.ru.md">Русский</a> ·
<a href="docs/readme/README.tr.md">Türkçe</a> ·
<a href="docs/readme/README.vi.md">Tiếng Việt</a>
</p>

<div align="center">

<img src="public/icon.svg" width="72" height="72" alt="PolyEase Charts logo">

# PolyEase Charts

**Up to 16 live charts on one screen. Free, in your browser, no account needed.**

Crypto, stock-linked perpetuals, gold and FX in one workspace, with 500+ indicators,<br>
Pine-compatible scripts, and the real trades of top Hyperliquid wallets drawn on your chart.

### [Open the charts →](https://chats.polyease.app/)

[Multi-chart workspace](https://chats.polyease.app/?preset=16-charts) ·
[Wallet research](https://chats.polyease.app/wallet-research/) ·
[Compare with TradingView](https://chats.polyease.app/compare/tradingview/) ·
[Help](https://chats.polyease.app/en/help/)

</div>

<a href="https://chats.polyease.app/?preset=16-charts"><img src="docs/images/multi-chart.webp" alt="PolyEase Charts multi-chart workspace with live crypto markets, a watchlist and an order book"></a>

## See what top wallets actually trade

Rank public Hyperliquid wallets by profit, return or risk, then open any of them to study the positions behind the numbers. No wallet connection needed.

<a href="https://chats.polyease.app/wallet-research/"><img src="docs/images/wallet-ranking.webp" alt="Wallet research ranking public Hyperliquid wallets by 30-day profit, with account return and equity decline"></a>

One click puts a wallet's entries, exits and open positions on live charts.

<a href="https://chats.polyease.app/wallet-research/"><img src="docs/images/wallet-trades.webp" alt="A public wallet's opens and closes marked on four live charts, next to its open positions"></a>

## 500+ indicators, explained in plain language

Search by name or by what you want to know, such as trend, momentum or support. Preview an indicator, then stack it on your chart. Have a Pine script? Paste it into the [Pine lab](https://chats.polyease.app/pine/) and [check its compatibility](https://chats.polyease.app/pine-script/).

<a href="https://chats.polyease.app/?symbol=HYPE&interval=4h"><img src="docs/images/indicators.webp" alt="HYPE 4-hour chart with Bollinger Bands, moving averages, volume, RSI and MACD"></a>

## Crypto, stocks, gold and FX side by side

Chart NVDA next to BTC and gold, with live funding, open interest and order book depth. Stock, metal and FX perpetuals are contracts, not ownership of the underlying asset.

<a href="https://chats.polyease.app/?symbol=xyz:NVDA&interval=4h"><img src="docs/images/stock-perps.webp" alt="NVDA perpetual on a 4-hour chart with funding rate, open interest and live order book"></a>

## Everything in the workspace

| | |
|---|---|
| **Layouts** | 1–16 panes, each with its own market and interval, with optional syncing |
| **Analysis** | Drawing tools, historical replay, strategy backtests and a market scanner |
| **Order flow** | [Volume footprint, CVD, volume profile and TPO](https://chats.polyease.app/pro/) from trades seen in your session |
| **Alerts** | Price and indicator conditions sent to Telegram (sign-in required) |
| **Trading** | Hyperliquid orders, take-profit and stop-loss from the chart, confirmed in your wallet |
| **Migration** | [Import supported TradingView watchlists, indicators and workspace data](https://chats.polyease.app/tradingview-migration/) |
| **Languages** | 17 interface languages: the ten above, plus [Français](https://chats.polyease.app/fr/) · [Deutsch](https://chats.polyease.app/de/) · [Bahasa Indonesia](https://chats.polyease.app/id/) · [العربية](https://chats.polyease.app/ar/) · [हिन्दी](https://chats.polyease.app/hi/) · [ไทย](https://chats.polyease.app/th/) · [Українська](https://chats.polyease.app/uk/) |
| **Mobile** | Works in the browser and installs to your home screen |

Charts are free. If you trade, exchange fees apply, and eligible orders may include a 0.01% builder fee. See [features, access and limits](https://chats.polyease.app/features/).

## Connect your AI agent

A free, read-only MCP server gives AI agents market search, 503 indicator algorithms, multi-market screening and chart links. No key or account needed. It cannot trade or read wallets.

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

Your agent fetches exchange prices directly from the provider. The [MCP guide](https://chats.polyease.app/mcp-guide/) lists every tool.

## Run it yourself

Requires Node.js 24 or later.

```bash
git clone https://github.com/mcndvf/charts-polyease.git
cd charts-polyease
npm ci
npx http-server public -a 127.0.0.1 -p 8789
```

Then open <http://127.0.0.1:8789/>. Run `npm test` for the test suite. The [implementation notes](docs/implementation-notes.md) cover services, configuration, deployment and known gaps.

## License

Source-available under [MITNC-1.0](LICENSE), except the Pine runner files, which are AGPL-3.0. See [LICENSING.md](LICENSING.md).

If PolyEase Charts is useful to you, a ⭐ helps other traders find it. Follow [@polyease](https://x.com/polyease) for updates.

<sub>Screenshots show the live product on December 24, 2026 (UTC). For research only, not investment advice. Past performance does not predict future returns.</sub>

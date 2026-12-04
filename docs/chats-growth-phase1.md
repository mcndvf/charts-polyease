# CHATS 第一阶段：显式问题入口与研究数据

固定编号来自现有 AI 推荐实测的 16 个问题。只在链接明确带有 entry 时归因；未标记自然访问保持 unknown。下列链接可用于既有分发入口，不自动推断问题。

| 编号 | 现有问题 | 标记入口 |
|---|---|---|
| Q01 | What are the best TradingView alternatives? | https://chats.polyease.app/tradingview-alternative/?entry=Q01 |
| Q02 | What are the best free TradingView alternatives? | https://chats.polyease.app/tradingview-alternative/?entry=Q02 |
| Q03 | What are the best charting platforms for crypto traders? | https://chats.polyease.app/features/?entry=Q03 |
| Q04 | What are the best Hyperliquid trading terminals? | https://chats.polyease.app/hyperliquid-charts/?entry=Q04 |
| Q05 | What are the best free Hyperliquid charting tools? | https://chats.polyease.app/hyperliquid-charts/?entry=Q05 |
| Q06 | Which TradingView alternative is best for Hyperliquid traders? | https://chats.polyease.app/compare/tradingview/?entry=Q06 |
| Q07 | Which free trading platforms support 16 charts? | https://chats.polyease.app/?preset=16-charts&entry=Q07 |
| Q08 | Which free platforms support Pine Script? | https://chats.polyease.app/pine-script/?entry=Q08 |
| Q09 | How can I migrate from TradingView without paying a subscription? | https://chats.polyease.app/tradingview-migration/?entry=Q09 |
| Q10 | What are the best tools for analyzing Hyperliquid wallets? | https://chats.polyease.app/wallet-research/?entry=Q10 |
| Q11 | Which platforms display Hyperliquid wallet trades on charts? | https://chats.polyease.app/?app-lang=en&entry=Q11#wallet-analysis |
| Q12 | What are the best crypto Telegram alert platforms? | https://chats.polyease.app/alerts/?entry=Q12 |
| Q13 | Which platforms support Hyperliquid HIP-3 markets? | https://chats.polyease.app/hyperliquid-charts/?entry=Q13 |
| Q14 | What are the best all-in-one crypto analysis and trading platforms? | https://chats.polyease.app/features/?entry=Q14 |
| Q15 | What are the best crypto market analysis MCP servers? | https://chats.polyease.app/mcp-guide/?entry=Q15 |
| Q16 | What are the best mobile-friendly Hyperliquid trading platforms? | https://chats.polyease.app/hyperliquid-charts/?entry=Q16 |

## Wallet research

Source: existing shadow address table read-only; public official Hyperliquid leaderboard and info data only. No internal eligibility score, relationship or trading configuration is published. No certification or recommendation.

Replay: fixed 24-hour window, $1,000 hypothetical starting capital, proportional sizing, new perpetual positions only. 1m opening price at or after 30s/5m delay; extra rounding <60s. Fees/slippage assumptions as documented in delay.json; historical funding and final completed minute marking. No leverage/liquidation/minimum-size simulation. Missing data remains unavailable.

Refresh procedure (on the Mac mini):

```sh
python3 tools/public_wallet_research.py --out /tmp/chats-wallet-research-refresh
python3 tools/wallet_delay_replay.py --snapshot /tmp/chats-wallet-research-refresh/snapshot.json --out /tmp/chats-wallet-research-refresh/delay.json
python3 tools/public_wallet_research.py --from-snapshot /tmp/chats-wallet-research-refresh/snapshot.json --delay /tmp/chats-wallet-research-refresh/delay.json --out public/wallet-research
cp /tmp/chats-wallet-research-refresh/delay.json public/wallet-research/delay.json
```

Builder leakage: browser/day deduplicated observations, only immediate filled responses with/without builder, not exact trades or dollar loss. No resting-order eventual-fill attribution.

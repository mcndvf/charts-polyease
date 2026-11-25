# Charts · PolyEase — V1.1 implementation increment

Independent analysis terminal. No order execution and no existing PolyEase service integration except local read-only Stability history export.

## Available modules
- Main chart: KLineChart 9.8.12, direct opt-in Hyperliquid data, market identity, saved drawings/workspaces, independent sync, shared deterministic SMA/EMA/RSI/MACD/ATR/volume, snapshot screener, replay and SMA crossover backtest.
- /pro/: browser-direct observed trades, order book, volume profile, TPO, funding, open interest and data-coverage display.
- /macro/: official ECB daily reference FX, attributed and unmodified observation values. Not executable market quotes.
- /research/: local frozen Stability snapshot import, SHA-256 validation and deterministic research. Local export/query-plan CLI in tools/stability_snapshot.py. Model version and historical availability not verified.
- /alerts/: self-hosted closed-bar rules, SQLite evidence and outbox; optional configured Telegram or HTTPS webhook. Hosted public server does not enable the backend.
- /portfolio/: local multi-asset SMA walk-forward research and manual paper fills. Open `http://127.0.0.1:8798/portfolio/` when running the loopback server, or serve `public/` with a local static server. Use the frozen synthetic fixture or upload OHLCV JSON using the schema shown on the page. The paper ledger uses browser storage and Web Locks on localhost or HTTPS.

## Self-hosted usage
Node 24+; npm ci; npm test; node services/alerts/server.mjs. Loopback only. Data acquisition off by default. Set CHARTS_ALERTS_HL_ENABLED=1 only for permitted self-hosted use; configure delivery explicitly according to services/alerts/README.md. Never publish private snapshots or trading credentials. Source access free does not imply redistribution rights.

## Still not complete against frozen V1.1
PineTS compatibility, full indicator/strategy catalog, historical tick and book archive, wallet observation-pool and Alpha data, public AI/permissions, multi-market equities and other professional feeds, public authentication and cross-device workspaces, source entitlement registry, full API gateway and scale testing. Browser-only modules are not evidence of production public redistribution authorization. Performance targets (16 charts at defined workload, 60 FPS, latency P95 <1s) require formal tests.

Portfolio research supports long-only, separately funded asset allocations and independent test folds. The OOS summary averages test fold returns. Dynamic weights, a continuous OOS portfolio, derivatives funding, liquidity and partial execution models are outside this increment. Paper fills support cash and weighted-average cost basis, with a 1,000-fill ledger per browser origin. Live prices, automated fills, and account connections are outside this increment.

KLineChart is distributed under its included upstream Apache-2.0 license. Final license for the complete application and public source publication remain to be settled.

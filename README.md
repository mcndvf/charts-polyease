# Charts · PolyEase — V1.1 implementation increment

Independent analysis terminal. No order execution and no existing PolyEase service integration except local read-only Stability history export.

## Available modules
- Main chart: KLineChart 9.8.12, direct opt-in Hyperliquid data, market identity, saved drawings/workspaces, independent sync, shared deterministic SMA/EMA/RSI/MACD/ATR/volume, snapshot screener, replay and SMA crossover backtest.
- /pro/: browser-direct observed trades, order book, volume profile, TPO, funding, open interest and data-coverage display.
- /macro/: official ECB daily reference FX, attributed and unmodified observation values. Not executable market quotes.
- /research/: local frozen Stability snapshot import, SHA-256 validation and deterministic research. Local export/query-plan CLI in tools/stability_snapshot.py. Model version and historical availability not verified.
- Pine migration: local Pine v5/v6 indicators in a bounded offline Worker with SMA/RSI fixture verification. See [local setup and scope](services/pine/README.md).
- /alerts/: self-hosted closed-bar rules, SQLite evidence and outbox; optional configured Telegram or HTTPS webhook. Hosted public server does not enable the backend.
- /portfolio/: local multi-asset SMA walk-forward research and manual paper fills. Open `http://127.0.0.1:8798/portfolio/` when running the loopback server, or serve `public/` with a local static server. Use the frozen synthetic fixture or upload OHLCV JSON using the schema shown on the page. The paper ledger uses browser storage and Web Locks on localhost or HTTPS.

## Self-hosted usage
Node 24+; npm ci; npm test; node services/alerts/server.mjs. Loopback only. Data acquisition off by default. Set CHARTS_ALERTS_HL_ENABLED=1 only for permitted self-hosted use; configure delivery explicitly according to services/alerts/README.md. Never publish private snapshots or trading credentials. Source access free does not imply redistribution rights.

## Still not complete against frozen V1.1
Broader PineTS compatibility, full indicator and strategy catalog, full historical data coverage, historical wallet positions and Alpha research, public AI and data permissions, live multi-market feeds, production account and workspace service, gateway integration and scale testing remain incomplete. Portfolio research supports long-only equal-starting allocations and independent OOS folds, not a continuous live portfolio. Derivatives funding, partial execution and liquidity models remain unsupported. Browser-only features do not establish public redistribution authorization. Performance targets require formal tests.

KLineChart is distributed under its included upstream Apache-2.0 license. Final license for the complete application and public source publication remain to be settled.

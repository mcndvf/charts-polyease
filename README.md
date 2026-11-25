# Charts · PolyEase — V1.1 implementation increment

Independent analysis terminal. No order execution and no existing PolyEase service integration except local read-only Stability history export.

## Available modules
- Main chart: KLineChart 9.8.12, direct opt-in Hyperliquid data, market identity, saved drawings/workspaces, optional local account sync, shared deterministic SMA/EMA/RSI/MACD/ATR/volume, snapshot screener, replay and SMA crossover backtest.
- /pro/: browser-direct observed trades, order book, volume profile, TPO, funding, open interest and data-coverage display.
- /macro/: official ECB daily reference FX, attributed and unmodified observation values. Not executable market quotes.
- /research/: local frozen Stability snapshot import, SHA-256 validation and deterministic research. Local export/query-plan CLI in tools/stability_snapshot.py. Model version and historical availability not verified.
- Pine migration: local Pine v5/v6 indicators in a bounded offline Worker with SMA/RSI fixture verification. See [local setup and scope](services/pine/README.md).
- /alerts/: self-hosted closed-bar rules, SQLite evidence and outbox; optional configured Telegram or HTTPS webhook. Hosted public server does not enable the backend.
- /portfolio/: local multi-asset SMA walk-forward research and manual paper fills. Open `http://127.0.0.1:8798/portfolio/` when running the loopback server, or serve `public/` with a local static server. Use the frozen synthetic fixture or upload OHLCV JSON using the schema shown on the page. The paper ledger uses browser storage and Web Locks on localhost or HTTPS.

## Self-hosted usage
Node 24+; npm ci; npm test; node services/alerts/server.mjs. Loopback only. Data acquisition off by default. Set CHARTS_ALERTS_HL_ENABLED=1 only for permitted self-hosted use; configure delivery explicitly according to services/alerts/README.md. Never publish private snapshots or trading credentials. Source access free does not imply redistribution rights.

## Local account and workspace sync

Run `node services/accounts/server.mjs` with Node 24 and open
`http://127.0.0.1:8789/`. The service is a separate process and binds only to
`127.0.0.1`. Choose **账户与同步** from the chart to register or sign in, then
press save or load. The public static site has no account service or sync UI.

Each account has one workspace. Sync handles only the browser's `charts-v1`
chart workspace (up to 256 KiB), including layouts, watchlists, themes, indicators,
and drawings. It has no live trading, exchange or third-party credential storage,
or private research file access. Use a unique local password. The browser
keeps its workspace after sign-out and scopes it to the exact loopback origin
(scheme, address and port). Return to the chart in the same tab after loading
to pick up the saved layout.

Save checks the server revision. If the server already has a newer revision
or the page hasn't loaded a revision, a conflict lets you load the server copy
or explicitly confirm replacing the displayed revision. A second concurrent
change causes another conflict.

The SQLite file defaults to `charts-accounts.sqlite` in the current directory.
Set `CHARTS_ACCOUNTS_DB` or `CHARTS_ACCOUNTS_PORT` to override the path or port.
For production mode (`NODE_ENV=production`), provide both
`CHARTS_ACCOUNTS_TLS_CERT` and `CHARTS_ACCOUNTS_TLS_KEY` as file paths. Use a
trusted certificate valid for `127.0.0.1` and open the same address with HTTPS.
Sessions expire after 12 hours.

## Still not complete against frozen V1.1
Broader PineTS compatibility, full indicator and strategy catalog, full historical data coverage, historical wallet positions and Alpha research, public AI and data permissions, live multi-market feeds, production account and workspace service, gateway integration and scale testing remain incomplete. Portfolio research supports long-only equal-starting allocations and independent OOS folds, not a continuous live portfolio. Derivatives funding, partial execution and liquidity models remain unsupported. Browser-only features do not establish public redistribution authorization. Performance targets require formal tests.

KLineChart is distributed under its included upstream Apache-2.0 license. Final license for the complete application and public source publication remain to be settled.

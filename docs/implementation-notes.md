# Charts · PolyEase — V1.1 implementation increment

Independent analysis terminal. No order execution and no existing PolyEase service integration except local read-only Stability history export.

## Available modules
- Main chart: KLineChart 9.8.12, direct opt-in Hyperliquid data, market identity, saved drawings/workspaces, optional local account sync, shared deterministic SMA/EMA/RSI/MACD/ATR/volume plus WMA/BOLL/DONCHIAN/CCI/ROC/OBV/STOCH/UTC-day VWAP, snapshot screener, replay and SMA crossover backtest.
- /pro/: browser-direct observed trades, order book, volume profile, TPO, funding, open interest and data-coverage display.
- /macro/: official ECB daily reference FX, attributed and unmodified observation values. Not executable market quotes.
- /research/: local frozen Stability snapshot import, SHA-256 validation and deterministic research. Local export/query-plan CLI in tools/stability_snapshot.py. Model version and historical availability not verified.
- Pine migration: local Pine v5/v6 indicators in a bounded offline Worker with SMA/RSI fixture verification. See [local setup and scope](../services/pine/README.md).
- /alerts/: self-hosted closed-bar rules, SQLite evidence and outbox; optional configured Telegram or HTTPS webhook. Hosted public server does not enable the backend.
- /portfolio/: local multi-asset SMA walk-forward research and manual paper fills. Open `http://127.0.0.1:8798/portfolio/` when running the loopback server, or serve `public/` with a local static server. Use the frozen synthetic fixture or upload OHLCV JSON using the schema shown on the page. The paper ledger uses browser storage and Web Locks on localhost or HTTPS.

## Self-hosted usage
Node 24+; npm ci; npm test; node services/alerts/server.mjs. Loopback only. Data acquisition off by default. Set CHARTS_ALERTS_HL_ENABLED=1 only for permitted self-hosted use; configure delivery explicitly according to services/alerts/README.md. Never publish private snapshots or trading credentials. Source access free does not imply redistribution rights.

## Public service scope

The public site serves independent market data and chart workflows, wallet
login and explicitly saved workspaces. It does not require any Mac mini
snapshot, internal wallet pool, Stability, Alpha, chain-flow or private
collector export. The retired pages are preserved as source under
`local-only/pages/`, outside the web root. Historical descriptions of these
pages below refer to the local tools, not the public service. Shared parsing
engines remain available for supported user-owned browser imports and local
CLI tools; no private dataset is published. User-owned imports are processed
in the browser, not uploaded to the server. The public data gateway exposes
only its existing permitted sources.

## Local account and workspace sync

Run `node services/accounts/server.mjs` with Node 24 and open
`http://127.0.0.1:8789/`. The service is a separate process and binds only to
`127.0.0.1`. Choose **我的交易** from the chart, select a browser wallet, sign the
EIP-4361 login message, then press save or load. The same verified EOA signer
address is the identity used by PolyEase; Charts issues its own domain-bound
session and stores workspaces separately. Polygon (137) is the default SIWE
chain. Existing password accounts remain accessible; production password
registration is disabled. Mobile visitors without an injected provider can open Charts inside MetaMask, Coinbase Wallet or Trust Wallet. WalletConnect pairing reuses the PolyEase 2.26.0 transport and is loaded only on demand. It requests identity signing, with optional typed-data signing for an explicitly confirmed Hyperliquid referral; it does not request transaction permissions. The reused public Project ID is authorized for `https://chats.polyease.app` (live relay pairing verified 2026-11-26). WalletConnect is enabled by default for that production origin; set `CHARTS_WALLETCONNECT_ENABLED=0` to disable the default, or configure an independently authorized public ID using `CHARTS_WALLETCONNECT_PROJECT_ID`. Without an enabled ID, the pairing entry is hidden and the mobile wallet app links remain available. The public deployment uses an explicit HTTPS reverse proxy mode. A static-only installation requires the separate account service for sync.

The My Trades entry explains personal fills, cloud sync, notification setup and optional CHATS referral benefits without blocking guest charts. Signed-in Google users may associate one verified wallet with the same account; an already-associated wallet is rejected, not merged. Wallet sign-in and Google sign-in then access that account. Referral claims require an explicit user action and official attribution verification; higher-volume eligibility is not assumed. First-party growth events distinguish browser activity from server-verified signatures, account associations and official referral records. No historical conversion events are fabricated.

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
Broader PineTS compatibility, full indicator and strategy catalog, full historical data coverage, historical wallet positions and Alpha research, public AI and data permissions, live multi-market feeds, scale testing for the public account service and broader gateway integration remain incomplete. Portfolio research supports long-only equal-starting allocations and independent OOS folds, not a continuous live portfolio. Derivatives funding, partial execution and liquidity models remain unsupported. Browser-only features do not establish public redistribution authorization. Performance targets require formal tests.

KLineChart is distributed under its included upstream Apache-2.0 license. Application source is released under MITNC-1.0 (MIT + NO CLAUDE, `LicenseRef-MITNC-1.0`), except the local Pine runner files that are combined with AGPL-3.0-only PineTS; see LICENSE, LICENSING.md and upstream dependency notices. Market data and third-party marks are not included in that grant.

## Additional V1.1 implementation
- /wallets/: local frozen candidate-pool snapshots, actual capture-time membership only. Source can be revised; prior knowledge cannot be reconstructed retrospectively.
- /archive/: bounded local Hyperliquid observed-market recorder and replay. Not complete exchange history. Run only for permitted use: node services/archive/record.mjs BTC 30 /path/archive.json --permitted-local-use.
- /data/: source and usage-right registry, fail-closed policy and tested process-local weighted scheduler. Only the explicitly approved ECB daily reference CSV route is enabled for public redistribution; other sources remain denied.
- /markets/: local explicit-identity OHLCV import. Optional Alpaca IEX export uses locally supplied API credentials; actual account test pending. Calendars and adjustment semantics not independently verified.
- /fundamentals/: SEC Company Facts local file importer and dated facts viewer.
- /portfolio/: bounded long-only equal allocation, independent walk-forward folds, manual paper ledger.
- /source/: source archive download and local setup.
- Stability export and local AI: configure CHARTS_STABILITY_URL and CHARTS_OLLAMA_URL on your own machine. Never publish private endpoints, data or credentials.

## Evidence and remaining V1.1 items
The project is a working increment, not full Premium/Ultimate equivalence. Public data rights, live non-Crypto feeds, full indicator and Pine/strategy parity, chart-to-alert public workflows, persistent centralized data/permission gateway, historical wallet positions/Alpha, public AI, full production multi-user deployment and performance targets remain incomplete. Pine indicator and bounded native market-order strategy simulation remain local-only; the public account and ECB gateway services use isolated loopback processes. No actual trade execution is enabled.

## Public reverse proxy deployment

The account service accepts `NODE_ENV=production` and `CHARTS_ACCOUNTS_PUBLIC_ORIGIN=https://<your-site>` behind a trusted HTTPS reverse proxy. Bind only loopback, forward the exact public Host, and overwrite X-Charts-Client-IP with the trusted proxy-resolved client IP. Never expose the backend port directly. The public service stores verified wallet addresses, short-lived single-use SIWE challenges, sessions, user-selected chart workspaces, and legacy password hashes. The two sites do not share session cookies or trading permissions.

The ECB reference-data gateway is available with `CHARTS_ECB_ENABLED=1 node services/data/gateway.mjs`. It serves only the seven fixed ECB-published daily reference series, validates source and public status, preserves raw CSV and all metadata, caches for one hour and provides provenance headers. Other sources are not enabled. Reverse proxy /gateway/ to its loopback port 8797. Source: ECB statistics; reference rates are informational, not executable prices.

The professional view adds observed time/price footprint and cumulative delta. Coverage is limited to locally observed trades and the bounded retention window.

## Additional remaining-work increment
Shared indicator engine v1.1.0 adds eight algorithms with prefix and chart consistency tests. VWAP is UTC-day HLC3 weighted by bar volume; OBV starts at zero per contiguous segment. These are explicit project definitions, not verified complete TradingView parity.

With CHARTS_REFERENCE_ALERTS_ENABLED=1, public account service supports one-shot daily ECB reference alerts and a persistent account inbox. Rules only consider observation dates strictly after creation UTC date; polling every 15 minutes uses the shared hourly gateway cache. No external push, no intraday trade price, no retrospective point-in-time release claims.

PineTS strategy mode supports only default-emulator long market entry and close; next-open fixture verified, broader broker settings/TradingView parity remain unverified.

## SEC official facts and bounded public AI
The public gateway can serve SEC Company Facts by ten-digit CIK, subject to the SEC public filing reuse policy and Fair Access guidance. It retains raw JSON with digest, caps concurrency and caches eight company files for up to 24 hours. Configure CHARTS_SEC_ENABLED and CHARTS_SEC_USER_AGENT with a monitored contact. The public production SEC route is disabled until that contact is confirmed.

/ai/ uses a separate Qwen2.5-0.5B-Instruct Q4_K_M (Apache-2.0) local model via llama.cpp, loopback port 8794. The model only proposes one of latest/change/range/unknown. The user chooses currency and observation count and confirms before deterministic calculation on verified public ECB data. This is a limited public AI workflow, not general financial advice or full research-agent parity. No private files, wallet records, account context or credentials are sent. Configure CHARTS_AI_ENABLED and CHARTS_GATEWAY_PUBLIC_ORIGIN; inference bounded to one active call and 20 calls/minute.

## Frozen observation archive
- /chain/ imports read-only local `tools/chain_snapshot.py` snapshots for BTC/ETH/SOL. Set CHARTS_STABILITY_URL locally. Source status and observed times are preserved; unavailable values stay null, and research availability starts at actual capture, not the provider date. No Alpha or Stability score mixing, no public upload.
- With CHARTS_ECB_ARCHIVE_ENABLED=1 the shared gateway collects the seven permitted reference series hourly, saves immutable raw CSV revisions by SHA-256 and records capture times. /reference-history/ queries snapshots as of actual capture time. A 256 MiB unique raw-data cap stops new raw storage rather than deleting history. This is not exchange tick history; no crypto public redistribution is enabled.

## Local multi-segment capture and wallet positions
- `node services/archive/collect.mjs BTC 300 12 /private/archive --permitted-local-use` captures up to 12 separate five-minute local observation files. Explicitly permitted private use only. A single directory lock, append-only segment journal, and 1 GiB conservative storage budget bound each invocation. Restart or disconnect intervals are not backfilled. A hard crash may leave an incomplete segment and a lock requiring operator verification before removal. /archive/ accepts up to 24 verified segment files, reports boundary gaps and overlap, and replays each independently. No public crypto redistribution or continuously running collector is enabled by this release.
- `python3 tools/wallet_positions.py --out /private/positions.json` exports the existing candidate pool and latest main-venue own-wallet position observations in a read-only transaction. /wallet-positions/ handles those files locally with network requests disabled. Empty records remain unverified; the current scan table is mutable and does not establish historical positions. Only actual capture times determine availability. Comparisons require two different scan times with the same observed asset. No Alpha score, strategy change, or trade.

## Expanded strategy and confirmed AI research
Single-asset replay backtests now support SMA and EMA crossovers, RSI crossing back above 30 / below 70, and a close crossing the previous Donchian channel. They share the versioned indicator engine, execute at the next open, retain existing explicit costs and OHLC ambiguity policies, and never place orders. RSI and Donchian use the slow period only. The multi-asset walk-forward module retains its original SMA candidate set. These are project strategy definitions, not full TradingView strategy parity.

The AI page also supports confirmed latest/change/range research on completed Hyperliquid BTC/ETH/SOL/HYPE 1h/4h/1d candle closes. Data requests go directly from the user's browser to Hyperliquid, not through a public server redistribution route. Incomplete or gapped inputs are rejected; range means close-price range. No wallet or chart data is sent to the model. Historical availability is not independently verified.

## Multi-asset strategy families
Portfolio engine v1.2.0 uses the same closed-bar strategy signal function as single-asset replay. The original SMA candidate pairs and default remain unchanged. EMA uses the same three pairs; RSI 30/70 and prior-channel Donchian use the slow period (8, 13, 21). ALL mode ranks 12 fixed candidates using the training window only, records all scores and applies the selected family and parameters to the next independent out-of-sample window. No carry-over exposure or compounding across folds. Results are research, not actual trading returns or verified external TradingView parity.

## Extended self-hosted alerts and archive reserve
Self-hosted alert authoring now derives every supported output field from the shared indicator definitions (14 distinct algorithms, plus close price). Both UI and server reject mismatched fields and invalid parameters. The chart link transfers the selected pane's actual market and timeframe. Public Crypto alerts remain disabled pending applicable data rights. External notification transport remains opt-in.
The private segmented market collector retains its 1 GiB archive budget and additionally checks available disk space before every segment, reserving 10 GiB plus the next segment allowance by default. It reports the stop reason and never deletes historical files. Two independent short live captures verified restart and segment-gap reporting; no permanent collector was enabled.

## Extended Pine and local IEX quote snapshots
The isolated Pine runner supports bounded native long/short market entries, fixed literal quantities, initial capital and percentage commission. Ten-series comparison against the shared indicator engine passes a synthetic eight-bar fixture in v5/v6; no TradingView external equivalence claim. Limits, stops, slippage and timing changes remain unsupported. The IEX quote CLI reads a user-configured private account, batches up to 30 symbols, retains raw response, source time and age; no credentials are written and no public redistribution is enabled. Real account testing remains pending.

The bounded Pine runner additionally accepts a single literal limit or stop entry or exit for one trade. v5/v6 fixtures verify trigger and gap-open prices; combined conditional entries/exits, stop-limit combinations and bracket orders remain excluded. These are local synthetic tests, not a claim of complete TradingView equivalence.

## Confirmed research statistics
The AI planner and deterministic research calculator also support peak-to-subsequent-trough maximum drawdown, nonannualized sample standard deviation of adjacent log returns, and least-squares slope on observation index (with R-squared where defined). They use the same explicitly selected window of ECB observations or completed Crypto candle closes. They do not imply intrabar risk, regular elapsed-day spacing for ECB, a forecast, or a trading instruction. The user confirms the proposed operation; the model receives no data file and supplies no numbers.

## Self-hosted alert workflow
The local reminder service supports rule stopping, preserved events and a link back to the exact captured trigger candle on a dedicated frozen chart. A same-version numerical replay and input SHA-256 check precede the trigger verification display. Older engine versions are not silently substituted. No public Crypto backend is enabled; local notifications are stored in the outbox unless the administrator configures a transport.

## Local account synchronization and archive audit
The allowlisted local account service accepts versioned static asset URLs used by the chart entry. Workspace save/load is verified across two independent browser contexts with a disposable local account and no production writes. The manual synchronization semantics are unchanged.
For a private segmented capture directory, `node services/archive/audit.mjs /private/archive` verifies the append-only journal and segment hashes, reports gaps, overlaps, repeated trade IDs, orphan files and failures, without rewriting source files. Exchange sequence completeness remains unverified. Long-running collection must respect applicable local-use terms and the existing disk and archive budgets; no public redistribution is enabled.

## Shared indicator engine v1.2.0
AO, BIAS, BBI, MTM, PSY and Williams %R now use the common versioned calculation engine in charts, replay and self-hosted alerts. Default periods retain the previous chart conventions; PSY counts the first segment bar as a non-up bar, and Williams %R returns zero for a flat high/low range. Gaps reset warm-up instead of bridging missing data. Earlier shared algorithms are unchanged. Older frozen trigger evidence retains its original version and is not numerically re-verified with the new engine. This is project-level consistency, not external TradingView parity.

## Shared indicator engine v1.3.0 and snapshot screening
DMA and TRIX join the shared catalog, with the existing default parameters and TRIX first initialized triple-EMA output of zero retained. All 22 distinct shared algorithms and close price are selectable in the frozen snapshot screener, with explicit output fields, parameters, threshold conditions and ascending/descending sorting. Missing values remain missing, are excluded from numerical threshold matches, and are shown last in unfiltered mode. Default screening remains descending RSI(14); no new data requests occur when applying the filter. This is project-level consistency, not verified complete TradingView equivalence.

## Shared indicator engine v1.4.0
BRAR, DMI, KDJ, VR and SAR now use the common calculation engine in the chart, snapshot screening, replay and local alerts. Default parameters and KLineChart 9.8.12 continuous-series numerical conventions are retained, including DMI smoothing with the first period and ADXR lag of the second period minus one, KDJ's initial K/D of 50, zero-denominator conventions for BRAR/VR, and the library's asymmetric SAR reversal initialization. SAR acceleration settings are bounded to positive integer percentages with start and step no greater than maximum, and maximum at most 100. Gaps reset the calculation. A local browser comparison on 160 synthetic bars compared 1,708 finite output values against the installed original KLineChart implementation with no mismatches at relative/absolute tolerance 1e-8. This is not external TradingView parity. AVP requires actual turnover data, while PVT, CR and EMV remain native chart-only pending explicit numerical convention verification. Earlier shared algorithms are unchanged.

## Shared indicator engine v1.5.0
AVP, PVT, CR and EMV now share the chart, screener, replay and local alert engine. AVP needs actual quote turnover; missing turnover yields no value and resets its cumulative window. Hyperliquid candles lack turnover, so AVP is unavailable on that feed. The existing PVT divisor, CR per-bar ratio and EMV volume scale are explicitly labeled legacy KLineChart conventions; the second EMV parameter is retained but inert. These formulas are not certified TradingView equivalents. A 180-bar complete synthetic fixture matched all 1,298 finite outputs of the original KLineChart implementation within tolerance 1e-8. The 31 shared algorithms use the same versioned engine.

Private source archive: run `node tools/publish-source.mjs` from a clean committed checkout to create revision-addressed internal archives and checksums in `private-source-archives/` outside the web root. Public downloads are suspended. Existing licenses remain unchanged.

Frozen Stability research v2: one to five explicit AND conditions over the existing five numeric fields, per-field missing coverage, and mandatory as-of cutoff no earlier than actual snapshot retrieval. Imported local AI plans populate the form but require explicit confirmation before query execution. The result export includes input digest, cutoff, conditions, coverage and output digest. Source timestamps are not historical availability; no Alpha score, return inference, or trading is added.

Paper broker adapter: the portfolio page uses a common account-read/manual-fill interface over the existing local ledger and Web Locks. The adapter declares paper-only capabilities and rejects live order placement and cancellation. It is not a connected exchange broker. The existing HTTPS webhook transport has been exercised against a local TLS receiver with a process-scoped trusted test certificate, a 503 followed by 200, stable idempotency key, durable sent state and no third attempt. Telegram transport acknowledgement is tested with a fixture; actual Telegram delivery still requires explicitly configured credentials.

The AI research page also accepts a private local multi-asset OHLCV bundle and confirms either an indicator screen or existing portfolio walk-forward operation. All 31 shared indicator definitions and four existing strategy families are reused. Import time is the established availability time; the raw-input digest, exact snapshot metadata, settings, and underlying complete report can be exported locally. The model only proposes the operation and never receives the file. Full-sample descriptive ranking is not used to select historical backtest assets. This is a bounded research workflow, not general AI or verified Alpha profitability.

Browser live-gap repair: observed gaps within the bounded 500-bar refresh scope trigger a coalesced history refresh no more frequently than once per minute per series. Previously observed bars, returned history, and live messages received while repairing merge in that order; the 600-bar retained window is unchanged. No synthetic candles are inserted, and remaining gaps and repair failures are explicitly shown. A 16-pane fixture with one shared market/timeframe verified one initial REST request and one candle subscription, followed by one repair request and zero remaining gaps. Rendering timing is diagnostic only; the 60 FPS acceptance threshold remains unverified.

## Alpha-only frozen observations
Use `python3 tools/alpha_snapshot.py --source /private/pipeline_observations.jsonl --out /private/alpha.json` to freeze explicitly logged `true_alpha_score` and trap flags, never recomputing or mixing Alpha with Stability, rank, or wallet scores. The exporter reads a bounded byte prefix, records the source digest, excludes incomplete trailing bytes, and writes a new file only. /alpha/ validates the payload digest, enforces actual capture availability, and provides local-only descriptive filtering and evidence export. Raw observation addresses and other fields are not included. Historical model version and decision-time availability are not verified; return inference remains INSUFFICIENT_DATA. This does not replace the existing learning snapshots or modify the source trading project.

Duplicate normalized candles (including volume and optional turnover) refresh observation status without recalculating the chart. Opt-in local browser fragment `#diagnostics=1` records at most 512 synchronous `charts-candle-dispatch` performance measures (duplicate versus changed); it sends no telemetry. In a 16-pane, same-series controlled 500-bar fixture with 120 pushes, 59 changed messages had P95 6.3 ms and 61 duplicates P95 0.2 ms; one REST request and one subscription, no JS errors. This timing is synchronous processing only, not asynchronous paint or public gateway end-to-end latency. Observed frame rate 56.93 FPS, blank baseline 48.53 FPS; the 60 FPS target remains unpassed.

Internal acceptance diagnostics: incremental quote updates retain watchlist DOM nodes and only update values/timestamps. A controlled 16-series fixture (500 bars each, 320 changed candle messages and 80 allMids updates) measured synchronous dispatch P95 1.0 ms, dispatch-to-second-rAF proxy P95 46.6 ms, max 50.5 ms, no errors, and retained every watchlist row. Actual frame rate 54.21 FPS, blank baseline 46.84 FPS; 60 FPS remains unpassed. This is not public-server or true paint timing. The existing 1440-segment BTC run can be checked read-only using `node services/archive/audit.mjs /private/archive --acceptance-24h`: it requires all planned verified segments, at least 24 hours actual capture span, no integrity errors, abnormal ends or overlap, and no collector lock or uncommitted files. It reports exchange-sequence completeness as unverified.

Real public 16-series browser acceptance (Mac mini, headed Chrome, 1440x900, 30s sample): BTC/ETH/SOL/HYPE × 1m/5m/15m/1h, all 16 history requests HTTP 200, one WebSocket, 16 subscriptions, 236 actual updates across all 16 series, no JS errors, request failures or disconnect. Synchronous dispatch P95 1.2 ms, second-rAF proxy P95 43.4 ms, max 55.1 ms. Frame rate 49.61 FPS (blank 48.33 FPS), 60 FPS remains unpassed. The measurement is browser receipt/dispatch and callback proxy, not full server fanout or screen paint.

Shared indicators v1.6.0 add HMA, Supertrend, causal aligned Ichimoku cloud, Keltner, MFI and independent-period ADX (37 distinct algorithms plus MA alias). HMA uses floor(n/2) and round(sqrt(n)); Supertrend initializes bearish at first Wilder ATR, with strict band crossings; Ichimoku cloud uses past span values displaced by the explicit period and omits future projection and backward Chikou research fields; Keltner uses seeded close EMA and Wilder ATR; MFI uses typical price times base volume and neutral 50 for zero positive/negative sums; ADX has separate DI and ADX Wilder periods and does not alter legacy DMI. Hand calculations, causal prefixes, gap resets, and frozen screen/replay/alert evidence are tested. These are explicit project conventions, not external TradingView parity.
The local /markets/ viewer supports solid, hollow, OHLC, area and display-only Heikin Ashi. For declared 24x7 UTC Crypto trade history, 1m input can derive 5m/15m/1h/4h/1d/1w bars (weekly UTC Monday). Only complete aligned buckets are exported, with raw input digest and incomplete/missing bucket counts; turnover is present only if every source bar has it. Original market identity is retained. Synthetic Heikin Ashi prices are never used for research/alerts/fills. This is local file aggregation, not yet a persistent public history gateway or verified exchange-calendar implementation.

Compound indicator screening and self-hosted alerts: one primary and up to four extra conditions use the same shared calculations and explicit AND/OR selection. Missing observations are not true; OR requires at least one true known condition and AND requires all true. Crossings require contiguous prior bars. Screening keeps the primary field as sort key, reports per-condition missing coverage, and uses immutable elapsed snapshots. Alerts retain per-condition value, previous value and hit state in the original frozen event; replay verifies each and the combination, and existing single-rule records retain their format. No public Crypto alert collection is enabled.

Portfolio v1.3.0 optionally models hourly funding with an explicit complete per-asset settlement array aligned to elapsed 1h candles. Each settlement has timestamp, fractional rate, and markPrice; the full array is separately hashed with the OHLCV snapshot ID. Positions carried into the hour settle before any new next-open fill (long funding P/L = -quantity × markPrice × rate). Fees accrue to equity, realized trade net and marked open positions. Training and independent test windows and benchmark use the same rules; no historical rates are guessed or filled, no liquidation/margin simulation, and exhausted equity is rejected. The default remains funding off. Fixture results validate arithmetic, timestamps, missing rates and future-test independence; supplied rates are not exchange verified.

Local immutable history: `node tools/local_history.mjs /private/history.sqlite import FILE`, `list`, `export SERIES ASOF_MS OUT`, or `aggregate SERIES ASOF_MS PERIOD OUT`. SQLite deduplicates raw SHA-256, preserves source identity and versions, enforces actual first local import time, verifies retrieval integrity, caps stored raw bytes at 128 MiB, and exports new files only. The series key returned by list is an exact JSON array of identity fields and period. Complete UTC aggregation is computed from the selected historical version. Local use only; no collection/public distribution rights implied.

Archive observed price charts and replay: tick line, fixed observed-range bars, fixed-box single-brick-reversal Renko, reversal legs (Kagi) and grid reversal columns (Point & Figure) use receipt-order trades in one verified segment. No incomplete column/leg/range is exported as a completed item; display is bounded. These are explicit project variants, not proprietary chart parity. The threshold-crossing replay uses the next observed trade as a price proxy, with fixed quantity and both-side fees, and retains unfilled signals/open quantity; it does not model marketable liquidity or claim executable returns. No cross-segment interpolation or invented trades.

Private cross-type screen (/chain/joint.html): imports frozen multi-asset completed OHLCV, chain observation snapshots and verified observed archive segments. It retains separate technical, flow and derivative values, provider timestamps, capture timestamps and input digests. The explicit cutoff and maximum age exclude future/expired observations, and unknown fields never match. AND/OR are descriptive threshold filters only, without Alpha/Stability blending or trading. Full local evidence and input files can be exported. Archive context timestamps represent browser receipt, not exchange publication; the workflow does not establish historical point-in-time availability before capture or implement continuous cross-market background delivery.

Portfolio v1.4.0 adds opt-in continuous OOS simulation alongside unchanged independent-window reports. Initial capital is allocated once; cash, positions, accrued funding and pending next-open signals carry across consecutive test windows. Each parameter choice still comes from its preceding training window only. A prior-window close signal is executed at the next open before the new strategy's signals; no forced rebalancing or liquidation. Tests verify one-fold equality, boundary fills, benchmark continuity and causal prefixes. The portfolio page exports the full report locally.

Local joint alerts: `node tools/joint_alerts.mjs /private/joint.sqlite add RULE.json`, `poll BUNDLE.json`, `watch BUNDLE.json`, or `events`. Rules specify assets, assetMode (all/any), maxAgeMs, technical/chain/derivative threshold conditions, and mode (all/any). Bundle contains prices (raw multi-asset history JSON string), chains and archives (arrays of raw frozen JSON strings). The explicit watch command polls a local file every minute without a browser, and stores one event per distinct rule, including raw input, observation evidence, actual evaluation time and SHA-256. No source collection or outbound delivery is enabled; operator must supply refreshed local bundles. Cross-process fixture tests verify persistence and deduplication.

The optional read-only shared history endpoint runs only on 127.0.0.1:8796 via `node services/data/local-history-server.mjs /private/history.sqlite`. GET /history/list returns exact series keys, /history/asof?series=...&asof=... returns the original available version and digest, and /history/aggregate adds period=5m (or another supported complete-bucket period). No write API, cross-origin access, new market source or public redistribution is enabled.

Multi-venue local history conversion (/markets/): supports Binance Vision Spot CSV, user-declared Binance USD-M perpetual CSV, and Coinbase Exchange six-field candle JSON. Explicit source symbol, quote, period, timestamp unit and permitted-local-use confirmation are required. Binance spot microsecond timestamps (from 2025) and millisecond timestamps are handled separately; the inclusive source close is checked before conversion to milliseconds. Coinbase seconds are converted and rows sorted, with no fabricated missing candles or quote turnover. Converted output preserves raw SHA-256, venue, quote, declared identity and gap count. Source documentation: https://github.com/binance/binance-public-data/ and https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles . This is local-file conversion, not exchange-connected streaming or commercial redistribution.

Local AI comprehensive research report combines the existing frozen indicator screen, independent and continuous walk-forward portfolio reports and Pearson correlation of aligned completed log returns (constant series unavailable). It exports exact input, digest, settings and report without sending the private bundle to the model. Current descriptive ranking does not select historical assets. Local synthetic browser fixture: three assets, 224 aligned return observations, five independent windows, 120 continuous test bars; no external requests or JS errors.

Optional MCP stdio entrypoint: `node services/mcp/research.mjs /private/study.json`. Explicitly loaded local bundle only; newline-delimited JSON-RPC using legacy MCP 2025-11-25 initialize lifecycle. Eight read-only tools: snapshot_summary, indicator_screen, walk_forward, correlation, research_report, search_markets (loaded frozen study only), get_market_snapshot (last completed imported bar, not a live quote), open_chart (fixed public CHATS URLs for BTC, ETH, SOL and HYPE; no execution). Tested with a subprocess protocol fixture, not an installed third-party host or 2026 stateless protocol. No arbitrary file tool, network access, trading or public HTTP endpoint. The client receiving the report is responsible for subsequent data handling.

The joint alert CLI additionally accepts poll-history and watch-history with an explicit JSON config containing historyDatabase, series (exact local history keys), chainFiles and archiveFiles. The bridge reads the actual stored as-of versions and keeps source raw input, digest and local availability in frozen alert evidence; it rejects non-Hyperliquid/USD/perpetual/trade markets rather than relabeling them. Existing explicit local input files must still be refreshed by an authorized producer. No new collection, live background service or notification credentials are enabled.

Local joint-data producer: `node services/alerts/joint-producer.mjs PRIVATE_DIR BTC_ARCHIVE_DIR --permitted-local-use` runs one bounded cycle. It obtains up to 120 elapsed hourly candles per BTC/ETH/SOL from the existing Hyperliquid Info source, reuses already imported current-hour history, captures read-only chain observations through the existing local Stability adapter (CHARTS_STABILITY_URL configured locally), and verifies the latest journal-committed BTC context segment. It atomically writes a latest local bundle and status, and evaluates persisted user-specified rules without outbound delivery. BTC archive is the only continuous derivatives archive presently configured; unavailable/expired ETH/SOL context is never fabricated. History is capped at 128 MiB raw data with no deletion, and a producer lock prevents overlapping cycles. First real cycle: 360 completed bars, chain observed BTC 8/9 ETH 2/9 SOL 2/9, BTC archive verified; second cycle reused all three histories without new candle requests. Operator can schedule this one-shot process locally; no user rules are invented, no trading, public data redistribution or external notification is enabled.

# VPS wallet research service

Uses only the published address universe in the committed snapshot and official Hyperliquid endpoints. No private database, home LAN, tunnel to a Mac, or shadow process is needed for browsing or refreshing these addresses.

- Run both units as a dedicated static system user named charts-wallet-research.
- StateDirectory=charts-wallet-research, mode 0755; generated public JSON is mode 0644. Point public/wallet-research/live at /var/lib/charts-wallet-research (ignored by git).
- Hourly official leaderboard refresh and daily 24h delayed simulation at 01:15 UTC (with bounded jitter); persistent timers start after server reboot.
- Seed state with committed snapshot.json and delay.json. Write through a temporary file and atomic rename. An incomplete board or wholly unavailable replay never replaces the last successful state. UI falls back to the packaged snapshot if runtime files are inaccessible, and reports actual capture timestamps.
- The local shadow process is not used for ongoing updates. Changes to membership of the 29-address published universe require updating the committed snapshot; existing wallet rankings and simulations remain independently refreshable on the VPS.

Profile refresh: install and enable charts-wallet-profiles.timer alongside the existing timers. It reads official public portfolio, recent fills and clearinghouse state for the published wallet universe and atomically writes profiles.json. Hourly refresh retains a section's previous timestamped data if an upstream call fails. The main perpetual account and HIP-3 venues identified from the recent top markets are queried; no completeness claim for other venues or subaccounts. Recent fills are a 24-hour sample with API cap (2,000), latest 50 displayed. The pre-rendered initial curves and packaged JSON remain accessible if the runtime snapshot is unavailable.

### Public trade research and daily delay comparisons

- Install and enable `charts-wallet-study.timer` with its service. It publishes
  `study.json` daily from the same published address universe, independently
  of the local shadow database. On first deployment seed the runtime file
  from the committed real study snapshot; the collector retains a prior
  successful wallet section when its next request fails.
- Replace the existing `charts-wallet-delay.service` with the new unit. It
  publishes aligned daily experiments and rolling 1/7/30-day arithmetic sums
  in `delay-windows.json`; actual official PnL sampling endpoints are rounded
  down to minute boundaries for candles (less than one minute difference).
  The model adds the configured 1bp builder charge to the existing fee,
  slippage and funding assumptions. Days with no new positions and missing
  or noncontiguous samples are distinguished. Longer windows require
  contiguous valid observed days, not estimates. The committed same-model
  daily seed can initialize the history without re-querying that day. The collector attempts at most two recent missing days using the same model and verifies the fill-history horizon through the current time. Missing historical candles, capped fills and unavailable equity boundaries remain insufficient samples.
- Position cycles start at zero and finish at zero; flips split the actual
  fill and fee. Unknown openings, ambiguous markets and API coverage gaps
  are excluded or marked as partial samples. Cycle PnL deducts trading
  fees but not funding. Monthly PnL uses the last actual sample before each
  month boundary (up to eight days earlier). Equity drawdown is sampled
  account equity and includes the effect of external cash flows.
- `observation.json` is an exported public research observation-start
  snapshot only, not the first-ever qualification date or a copy rating.
  It contains no shadow strategy, eligibility flags or sizing configuration.
- Follow preferences are private account data. Weekly messages require an
  explicit subscription and existing Telegram link, and use the existing
  account notification queue. Unlinking Telegram disables weekly consent.
- Regenerate public research pages with `tools/public_wallet_research.py`
  and static localized summaries with `tools/build-wallet-research-seo.py`.
  The static copies show timestamped public data and link to live research.

### Copy replication

- Install and enable `charts-wallet-replication.timer` with its service (daily
  03:20 UTC, after the 02:30 study). It reads the live `study.json`, takes up to
  the 30 most recent closed cycles per wallet and writes `replication.json` to the
  state directory atomically. The candle cache `replication-candles.json` lives in
  the same directory so each run only fetches new cycles. Hyperliquid serves the
  latest 5,000 bars per interval, so 1m is used for about 3.4 days and 5m/15m
  before that; the resolution is recorded per cycle. A partial run (rate limits,
  budget) keeps the previous complete file. Seed with the committed
  `public/wallet-research/replication.json` and an existing cache if available.

### Incremental research data (VPS)
The research jobs share `/var/lib/charts-wallet-research/.raw/research.sqlite3`
(private directory, SQLite WAL). Verified coverage intervals, fills, closed
candles, funding rates and canonical daily portfolio boundaries survive process
restarts. The active-wallet timer protects high-volume wallets from the upstream
10,000-fill horizon. Delay and replication timers resume incomplete wallets
hourly; historical requests use the same shared weight budget with a reserve for
live ingestion. Delay recovery older than the recent backfill window uses
verified local data only; it does not repeatedly request expired 1m history.
No synthetic fills or candles are created. The 30-day continuity requirement
remains unchanged. The existing public JSON formats remain compatible, with
additional pending/failed coverage fields. Per-day request, returned item,
estimated API weight, cache-hit and 429 counters are in the private database
`metrics` table. Raw records are retained for 35 days.

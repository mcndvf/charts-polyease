# Financial Series V1 — internal foundation

This module extends the existing CHATS data registry and scheduler. The production gateway exposes explicitly confirmed CBOE:VIX daily history and four public-domain BLS economic observation series. The gateway also exposes ECB EUR/USD reference observations and three U.S. Treasury CMT yields. ECB values are unchanged; the full original series metadata are linked via the original CSV source. The workspace uses the registered VIX symbol as a read-only index; daily, elapsed weekly and calendar monthly chart views and standard Pine indicator contexts are supported.

## Contract

- Register each provider in `public/data/registry.mjs`. The existing `checkEntitlement` must allow the exact operation's intended use before enabling network requests. Unknown rights remain disabled. Public/derived redistribution must be reviewed separately.
- Register each supported series in `SERIES`: canonical ID, source ID, native frequency, kind (`scalar` or `ohlc`), unit, and verified aliases. Aliases must represent the same data definition; they are not approximate substitutions.
- Add a trusted provider job: `sourceId`, `intervalMs`, `seriesIds`, and scheduler `profile` with the `financialSeries` operation. The adapter returns `{sourceId, visibility, data: { [canonicalId]: rows }}`. No caller-supplied URLs.
- Scalar observations: `{period,value}`, optional `status: "preliminary"`; explicit missing observations use `{period,value:null,status:"missing"}`. OHLC observations: `{period,open,high,low,close}`. Official inconsistent OHLC rows are retained with `status:"invalid_ohlc"` and must not be rendered as valid candles. V1 accepts daily ISO dates and monthly ISO periods; additional native frequencies require explicit normalization, not fabricated bars.
- The module validates the complete provider result before atomic capture, deduplicates snapshot content, retains prior versions, enforces a storage cap, and keeps the last successful capture if updates fail.
- `history(id,{asOf,from,to,limit})`, `latest(id)`, `status()` and `resolveSeries(id)` are internal read interfaces. `asOf` means the capture was already retrieved by that time; it is not a reconstructed historical publication timestamp. Do not use a latest revised snapshot as if it were historically known.
- The host owns a single periodic updater, using an explicit persistent SQLite path; consumers read shared snapshots rather than triggering provider calls. The current intervals are conservative host configuration, not provider guarantees.

## Example internal host

```js
import {createFinancialSeries} from './services/data/financial-series.mjs';

const series = createFinancialSeries({database: '/private/path/financial-series.sqlite'});
await series.start({checkMs: 60_000});
// Keep the hosting process running. The timer is unref'ed.
const current = series.latest('FRED:UNRATE');
const history = series.history('FRED:UNRATE', {limit: 24});
const status = series.status();
// On host shutdown: await series.close();
```

## V1 adapters and state

| Provider | Data | Cadence | State |
| --- | --- | --- | --- |
| ECB | EUR/USD official reference rate, 365 observations | 6 hours | Internal enabled |
| BLS public API v1 | CPI (NSA and SA), unemployment rate, nonfarm payroll level; one batched call, ten calendar years | 24 hours | Public, attributed BLS series |
| Cboe historical CSV | VIX daily OHLC | 6 hours | Enabled for VIX daily history only, as confirmed by the project owner |

The BLS definitions correspond to FRED:CPIAUCSL, FRED:UNRATE and FRED:PAYEMS. The source remains BLS. The ECB rate is a reference series, not a tradeable FX candle. CBOE:VIX is an official-series identifier; TVC:VIX is intentionally not yet an alias.

## Additional researched providers (not yet implemented)

- Cboe: VIX9D, VIX3M, VVIX, SKEW, OVX, GVZ; historical coverage and use permission per series.
- U.S. Treasury: daily par and real yield curves; source of 2Y/10Y/30Y reference rates.
- FRED/ALFRED: DGS2, DGS10, T10Y2Y, T10Y3M, DFII10, T10YIE, IORB, FEDFUNDS, DTWEXBGS, WALCL, WTREGEN, RRPONTSYD, WRESBAL, M2SL, PCEPI and GDP. Review the original publisher's rights and revision/vintage coverage per series.
- New York Fed: SOFR and other reference rates; review API terms.
- OFR financial stress index; Chicago Fed NFCI; CFTC COT; BEA macroeconomic data.
- Deribit DVOL, exchange funding/open interest, and licensed market cap/dominance indices.

References: [Cboe historical data](https://www.cboe.com/tradable-products/vix/vix-historical-data), [Treasury XML](https://home.treasury.gov/treasury-daily-interest-rate-xml-feed), [FRED API](https://fred.stlouisfed.org/docs/api/fred/), [NY Fed markets API](https://markets.newyorkfed.org/static/docs/markets-api.html), [BLS API](https://www.bls.gov/developers/), [BLS copyright](https://www.bls.gov/opub/copyright-information.htm), [CFTC COT](https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm).

## Future CHATS consumers

Pine must resolve verified original TradingView symbol identifiers through the data registry, then request the appropriate native series. Chart bars, scalar economic observations, data revisions, exchange calendars, availability timestamps and barmerge semantics must remain distinguishable. The existing BLS monthly history is supplemented with official ALFRED historical vintages from 2016 onward; exact intraday release times are not inferred. Scalar data remains scalar, and arbitrary intraday index data is not supported.

## Gateway activation

Set `CHARTS_FINANCIAL_ENABLED=1` and `CHARTS_FINANCIAL_DB` to a persistent private SQLite path in the gateway service environment. The host starts the periodic updater; read-only consumer requests do not cause upstream network calls.

- GET `/gateway/financial/catalog`: registered public analysis symbols, latest/previous observations and capture timestamp.
- GET `/gateway/financial/history?id=CBOE%3AVIX&limit=10000`: native daily observations with explicit anomalies, source metadata, digest and capture timestamp. The same history route supports the four registered BLS series, ECB EUR/USD and the three Treasury CMT yields and the five registered CBOE extensions, with scalar observations, missing/preliminary status and the original source identity.
- The catalog and history routes return 503 until enabled; the history route also returns 503 before the first successful capture.

The project owner confirmed on 2026-12-02 the public use of the six registered historical CBOE volatility series (VIX, VIX3M, VVIX, VIX9D, VIX6M, VIX1Y). This records the project scope, not an independently verified vendor license; real-time feeds and other series remain excluded.

## Workspace and MCP consumer limits

The public symbol registry exposes CBOE:VIX as an index analysis symbol and BLS:CUUR0000SA0, BLS:CUSR0000SA0, BLS:LNS14000000, BLS:CES0000000001 as economic observations, UST:US02Y, UST:US10Y, UST:US30Y as daily yield observations and ECB:EURUSD as a daily reference exchange rate. It has no exchange order route, live ticks, executable price or volume. Charts use valid official daily OHLC observations, preserve calendar gaps and omit rows marked invalid_ohlc; elapsed Monday-anchored weekly aggregation omits weeks containing flagged source rows. Weekly view uses only observed days, not fabricated weekend candles. Elapsed calendar months use real calendar boundaries, not a fixed duration. Intraday index data are not supported.

Standard indicator-mode Pine v5/v6 (including compatible legacy conversions) can request the five CBOE OHLC indexes at daily, weekly or calendar monthly resolution with default lookahead-off and forward carry across non-observation days. The historical mapping uses the end of each UTC day as an approximation of historical availability, not a verified per-day CBOE publication timestamp. It does not establish exact TradingView parity. No volume is synthesized; volume is unavailable. Financial contexts in strategy, observed execution, and Resin are rejected until verified. Other request options are not implemented. The standard indicator runtime also supports literal request.economic("US", "UR") using official archived vintage-date observations before the first live capture, followed by actual captured observations, with default gaps-off carry. No values before the available archived vintages are supplied. US:CPI uses unadjusted CPI-U (CUUR0000SA0); US:NFP uses the change in adjacent months of seasonally adjusted payroll employment in persons, derived at each actual capture. Adjusted CPI and payroll employment level remain separate series. Historical vintage dates are sourced from ALFRED, not inferred from the observation month. MCP search and market data access return the registered reference identity and the existing shared public gateway URL, without new upstream requests from MCP.

BLS data are published as public-domain government statistics with BLS attribution. BLS chart views use monthly observation dates and scalar values (line only), not synthetic open/high/low/volume. The latest revised snapshot must not be used as point-in-time release history. GET `/gateway/financial/timeline?id=BLS%3ALNS14000000` returns the archived vintage-date and recorded capture availability timeline, deduplicated across unchanged observations. MCP supports the explicit `observations` operation for scalar series. Scalar charts do not run OHLCV-dependent built-in indicators, backtests, or Pine on fabricated candles.

Shared financial endpoints discard only standard UTM tracking parameters before strict query validation. Standard Pine examples include VIX Z-score, VIX five-trading-day ROC, price-based Williams Vix Fix, unadjusted US CPI and US payroll change. The existing confirmed scan/reminder expression editor supports a financial-series operand as a shared reference condition for a selected crypto market. This uses the captured observation and its source, not a simulated exchange bar; stale/missing data returns unknown. Crossings, candle-count history, and forming-candle evaluation are not inferred for this operand. Background monitoring uses the local shared gateway, without additional requests to external financial providers.

## Daily rates and direct financial alerts

Treasury's official annual par-yield-curve CSVs for the current and preceding calendar years are read together every six hours. The three registered columns are original official CMT values in percent; the data are not executable bond quotes or intraday Treasury yield feeds. No aliases to TVC live yield symbols are asserted. ECB EUR/USD uses the original daily reference observations in USD per EUR, with the source and raw CSV URL exposed. Both are daily line-only scalar analysis symbols, with no synthetic OHLCV.

Direct financial alerts use the same financial operand and existing account rule store. A direct financial rule is restricted to one registered reference symbol, confirmed observation thresholds on that same series and constants. It can be opened from the chart alert entry on desktop or mobile. The background poll bypasses the exchange catalogue and loader for this rule; a rule can continue to evaluate even if the exchange universe fails. No real-time or historical crossover reconstruction is implied. Delivery uses existing account inbox and explicitly enabled notification consent.

VVIX official CSV provides only an index value, not OHLC. Daily scalar reference contexts (VVIX, Treasury CMTs and ECB EUR/USD) support explicit standard Pine request.security(..., "D", close), including numeric close-based expressions. Open/high/low/volume are unavailable (na), never fabricated. Historical day-end availability is an approximation; it does not promise original TradingView quote-source identity or exact publication timing. All six CBOE files are captured by one scheduled job every six hours. Original inconsistent OHLC rows retain invalid_ohlc status and are excluded from chart/Pine calculations. The standard examples include VIX/VIX3M, VVIX/VIX and UST:US10Y minus UST:US02Y.

## Economic point-in-time history (2026-12-02)

Four original BLS series were downloaded from the Federal Reserve Bank of St. Louis ALFRED public series download forms, using the official Observations by Real-Time Period export. The retained version files in \`alfred-vintages/\` cover observation months 2015-12 through 2026-10 and selected vintage dates 2016-01-01 through 2026-12-02. Manifest SHA-256 checksums, original source, series identity, and download date are retained. These are BLS observations archived by ALFRED; CHATS does not claim endorsement or certification by the Federal Reserve Bank of St. Louis.

The economic timeline evaluates each vintage using only rows whose real-time period contains that vintage date. NFP uses adjacent-month levels from that same vintage, not the currently revised previous month. Missing source observations remain missing. Historical points use the following conservative day-level cutoff: 08:00 UTC the next calendar day, with the original vintage date separately returned. This is not an exact intraday release timestamp. Historical points strictly precede the first actual CHATS capture; actual capture events subsequently take precedence and remain independently time-stamped. The static backfill avoids repeated archive downloads and does not change the ordinary BLS update schedule. The supplied historical coverage exceeds the approximately ten-year native BLS snapshot window but does not claim all historical observations since series inception.

## Publication-aware refresh

Production checks the scheduled jobs every ten seconds. Daily reference sources use local civil times (DST-aware): ECB 16:00–17:00 Europe/Berlin at one minute; U.S. Treasury 15:30–18:00 America/New_York and CBOE 16:00–19:00 America/New_York at two minutes while today's observation is absent, then a slower revision/catch-up cadence. The windows are scheduling targets, not guaranteed official release times. Outside them ordinary checks are hourly on weekdays, with slower weekend checks. The BLS public release calendar selects CPI and Employment Situation windows: one minute for the first eight minutes, then five minutes until 45 minutes after the scheduled release. If the calendar is unavailable, use the conservative weekday 08:30 ET fallback. BLS financial-series requests share one batched POST for all four observations, capped at twelve attempts in any rolling 24-hour period, persisted across restart; this reserves capacity for the existing macro-results path. The budget may defer a poll. Failed requests retain last good observations and retry after five minutes (one hour for rate-limit errors).
Public financial endpoints and browser catalog/financial-reference reader use 15-second caching. A shared cached catalog snapshot is invalidated on capture. History content digests allow unchanged histories to be reused without re-downloading full files; only changed series and elapsed aggregation boundaries require chart refresh. Official daily rows can display as soon as captured; the existing conservative Pine UTC day-end alignment is unchanged. BLS timeline evaluation continues to use actual capture times. High-frequency checks do not create new economic publication events when the original snapshot digest is unchanged.

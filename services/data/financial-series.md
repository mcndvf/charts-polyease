# Financial Series V1 — internal foundation

This module extends the existing CHATS data registry and scheduler. The module has a production gateway integration for the explicitly confirmed CBOE:VIX daily history only. Other series remain internal. The workspace uses the registered VIX symbol as a read-only index; daily, elapsed weekly and calendar monthly chart views and standard Pine indicator contexts are supported.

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
| BLS public API v1 | CPI (SA), unemployment rate, nonfarm payroll level; one batched call, ten calendar years | 24 hours | Internal enabled |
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

Pine must resolve verified original TradingView symbol identifiers through the data registry, then request the appropriate native series. Chart bars, scalar economic observations, data revisions, exchange calendars, availability timestamps and barmerge semantics must remain distinguishable. The V1 module does not implement Pine time alignment, a historical as-of release calendar, OHLC conversion of scalar data, weekly/monthly aggregation, arbitrary intraday requests or public distribution beyond the scoped VIX history route.

## Gateway activation

Set `CHARTS_FINANCIAL_ENABLED=1` and `CHARTS_FINANCIAL_DB` to a persistent private SQLite path in the gateway service environment. The host starts the periodic updater; read-only consumer requests do not cause upstream network calls.

- GET `/gateway/financial/catalog`: registered public VIX analysis symbol, latest/previous observations and capture timestamp.
- GET `/gateway/financial/history?id=CBOE%3AVIX&limit=10000`: native daily observations with explicit anomalies, source metadata, digest and capture timestamp. No other symbol is exposed.
- Both routes return 503 until enabled; the history route also returns 503 before the first successful capture.

The user has confirmed VIX direct use in the context of the CHATS public data integration. This does not confer permission for other CBOE series, real-time feeds or other vendors.

## Workspace and MCP consumer limits

The public symbol registry currently exposes only CBOE:VIX as an index analysis symbol. It has no exchange order route, live ticks, executable price or volume. Charts use valid official daily OHLC observations, preserve calendar gaps and omit rows marked invalid_ohlc; elapsed Monday-anchored weekly aggregation omits weeks containing flagged source rows. Weekly view uses only observed days, not fabricated weekend candles. Elapsed calendar months use real calendar boundaries, not a fixed duration. Intraday index data are not supported.

Standard indicator-mode Pine v5/v6 (including compatible legacy conversions) can request CBOE:VIX at daily, weekly or calendar monthly resolution with default lookahead-off and forward carry across non-observation days. The historical mapping uses the end of each UTC day as an approximation of historical availability, not a verified per-day CBOE publication timestamp. It does not establish exact TradingView parity. No volume is synthesized; volume is unavailable. Financial contexts in strategy, observed execution, and Resin are rejected until verified. Other request options and request.economic are not implemented by this adapter. MCP search and market data access return the registered reference identity and the existing shared public gateway URL, without new upstream requests from MCP.

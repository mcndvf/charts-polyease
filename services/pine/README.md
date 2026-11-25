# Pine indicator migration

After `npm ci`, run `node services/pine/server.mjs` and open [the local Pine runner](http://127.0.0.1:8799/pine/). Use **Verify SMA/RSI fixture** for a baseline or select an OHLCV file and paste a native Pine indicator. The local server serves static assets over loopback. The browser reads the file and sends the source and data to a dedicated Worker. The server receives neither input.

## Input and results

Use a UTF-8 JSON file without a BOM. The [synthetic fixture](../../public/pine/fixture.json) shows the format. Set `datasetId`, `source`, `symbol`, and `timeframe` explicitly. Identity fields are supplied by the file author. The SHA-256 in the result identifies the input bytes.

- The file can contain up to 512 KiB and 2,000 rows. Each row requires `timestamp` (UTC opening time in epoch milliseconds), `open`, `high`, `low`, `close`, and `volume` as JSON numbers. Supply completed bars in ascending, non-overlapping order. Gaps are preserved.
- Pine timeframes are `1`, `5`, `15`, `30`, `60`, `240`, and `1D`. The runner derives close times using those fixed durations. Data that relies on session-specific close times or exchange metadata is outside this workflow.
- Source is limited to 16,384 characters. Start with `//@version=5` or `//@version=6` and an `indicator(...)` declaration. This workflow supports the local data series and up to 12 numeric plots. Imports, `request.*`, timeframe overrides and alerts are excluded from indicator mode. Separate strategy mode supports the explicit market-order subset below.
- Parse reports whether PineTS prepared the native source. Execution reports whether that source ran on the supplied bars and produced a bounded result. Export the timestamped numeric plots as JSON. `null` means a plot value is unavailable.
- Numerical verification compares the built-in fixture’s three-bar SMA and RSI with the same shared indicator implementation used by the chart and alerts. It checks timestamp alignment, warm-up, and numerical values at every bar using an absolute tolerance of 1e-8. The fixture result applies to those two series on those bars. User indicators, alerts and broader Pine compatibility remain unverified. Strategy fixtures separately verify next-open fills.

## Isolation

The dedicated loopback server delivers the complete Worker code in one response. That response’s Content Security Policy blocks connections, script loads, and child Workers. It permits the PineTS transpiler to compile generated code inside the Worker. The Worker disables network APIs and has no data provider or import resolver. The page terminates the Worker on completion, error, or the five-second deadline. The ordinary static site cannot run the feature because it has no protected Worker endpoint.

## Source and license

PineTS comes from [LuxAlgo/PineTS](https://github.com/LuxAlgo/PineTS). The lockfile pins the exact [pinets 0.13.1 distribution](https://registry.npmjs.org/pinets/-/pinets-0.13.1.tgz), whose npm manifest identifies the license as AGPL-3.0-only. The loopback server uses the npm package’s browser bundle and serves its upstream license at `/pine/PineTS-LICENSE` and upstream source map with embedded source at `/pine/PineTS.min.browser.js.map`. The fixture and sample Pine source were written for this repository. This feature is scoped to local use. The application source is distributed under AGPL-3.0-only; the protected execution environment remains local-only.

## Native strategy subset
Choose strategy mode and provide native Pine v5/v6 with `strategy("title")`, `strategy.entry("id", strategy.long)`, and `strategy.close("id")`. Continuous candles only. Default PineTS broker-emulator settings are used except for the explicitly supported literal settings; long and short, optional literal fixed quantity, initial capital and percentage commission are supported; slippage, limits, stops, pyramiding settings and execution-timing changes remain excluded. Export includes the actual emulator settings, simulated fills, open and pending counts. The fixed test verifies next-open timestamps and prices in both v5 and v6. No external TradingView results were compared. No orders are sent.

The extended fixture verifies ten output series on eight synthetic bars in both v5 and v6: SMA, RSI, WMA, EMA, ATR, ROC, CCI, Bollinger upper, Donchian upper and Stochastic K. This compares PineTS against project calculations, not TradingView itself. The long/short cost fixture verifies signed size, next-open fills, commission and PnL.

## Single conditional order subset
The local runner permits a single literal positive price limit or stop on entry (long or short) or a single limit or stop exit with explicit from_entry, but not both conditional entry and exit. Conditional scripts have one entry statement, at most one closing statement, and at most one observed trade. Fixtures cover next-bar activation, trigger and gap-open fills, delayed fills and pending orders in Pine v5/v6. Recorded times are bar timestamps, not exact intrabar execution timestamps. Combined stop/limit, brackets, multiple conditional trades, slippage, custom timing and external TradingView parity remain outside verified scope.

Market-order slippage accepts integer ticks from 0 to 1000. Nonzero slippage requires explicit numeric `tickSize` in the local dataset, continuous candles aligned to the declared price grid, and market entries/closes only. The isolated in-memory provider supplies the declared tick size and no network data. The tick size is user supplied, not exchange verified; it is included in the hashed input and result. Tests cover v5/v6, long/short, tick sizes 0.05 and 0.25, and fees. Conditional-order slippage, brackets, stop-limit combinations, and external TradingView parity remain unverified.

A narrowly bounded bracket subset accepts one market entry at an explicit bar_index and one later matching strategy.exit with literal positive stop and limit. An independent OHLC check verifies the fill timestamp, price, size and pending-order state; ambiguous bars touching both legs after an opening price between them are rejected. The bracket subset uses the existing array-provider 0.01 price grid, zero slippage and one trade only. This is not general bracket scripting or TradingView parity. Stop-limit entries remain unsupported.

Stop-limit entries: one explicit bar_index entry with literal stop and limit, followed by one later matching market close, zero slippage, 0.01 emulator grid. An independent OHLC check verifies activation, fills, next-open close, and untriggered/triggered pending states. Already-triggered stops at placement, unknown intrabar trigger/limit ordering, and fills after the scheduled close signal are rejected. This is a restricted subset, not full TradingView equivalence.

Historical alert replay: explicit alert-replay mode uses native PineTS alertcondition() and alert() with setAlertMode('all') on continuous elapsed local candles. Returned event bar indexes, timestamps, IDs and messages are validated and bounded; output carries both source and dataset SHA-256. It delivers no notifications and does not imply realtime or TradingView parity. The ordinary indicator mode continues to reject alert calls. Both Pine v5 and v6 match hand-calculated bullish-bar alerts, including all prefixes of the fixed eight-bar fixture.

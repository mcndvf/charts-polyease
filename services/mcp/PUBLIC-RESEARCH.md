# Public read-only MCP
Public endpoint: https://chats.polyease.app/mcp (Streamable HTTP). Guide: https://chats.polyease.app/mcp-guide/. Privacy notice: https://chats.polyease.app/mcp-privacy/.

The official MCP SDK serves the 2025-era and 2026-07-28 stateless protocols. Thirteen read-only tools: product_guide, search_markets, list_markets, list_market_sources, get_market_info, open_chart, list_indicators, get_indicator_info, get_indicators, get_indicators_batch, scan_markets, get_market_data_access, get_reference_rates. Tool results provide structuredContent and text.

The market catalog reuses the existing website routing/artwork snapshots (Hyperliquid 2026-11-26 and Binance 2026-11-27), 2,603 known identities at this release. They are not a current verified exchange listing. Use list_market_sources and provider discovery directly to identify current markets, including all current HIP-3 venues. The caller can merge a bounded normalized catalog (up to 500 entries per request), or use catalogMode=caller_only to exclude every static snapshot entry, marked unverified; no server-side provider metadata collection or new redistribution is enabled. OANDA and Alpaca remain browser-authorized only. Search/list pages have at most 50 results and support category, market type, provider and offset.

All 503 distinct shared algorithms (504 names including MA/SMA aliases) are discoverable and callable through the existing engine. Use list_indicators and get_indicator_info for parameter defaults, accepted parameter types and output fields. A request accepts up to 500 completed contiguous OHLCV bars, optionally actual turnover; AVP requires turnover. Public custom parameters have a magnitude bound of 500, up to 8 elements, and must satisfy the original engine validation. Null or missing status denotes no finite current value, warm-up, missing data or an unconfirmed event; never assume zero. The batch tool computes up to eight specifications, deduplicating identical calculations on one snapshot. scan_markets accepts at most 8 markets, 1,200 candles total (also subject to the 192,000-byte request limit), 4 threshold/crossing conditions and all/any mode, and preserves unknown condition results. It does not fetch candles.

The data-access tool returns fixed request descriptors for the direct provider endpoints used by the browser; an HTTP-capable caller executes them itself, respecting provider rights and quota. No exchange quote, historical exchange OHLCV, or order-book redistribution is enabled: the data-rights registry has not established permission for these sources.

The isolated MCP process has no external network access and never loads the private frozen-study file used by research.mjs. It reads only its own bundled program and seven fixed ECB reference snapshots. The separate hourly refresh unit fetches only the existing local public ECB gateway, checks source metadata and SHA-256, writes atomically, and never receives MCP request arguments. Snapshots older than three hours are rejected rather than treated as current. ECB data is daily reference observations, not executable prices. No private files, account data, wallet data, credentials, arbitrary filesystem paths, arbitrary network destinations or trading execution are accessible.

Local tests: node --test research-tests/mcp-public.test.mjs research-tests/mcp-research.test.mjs test/deeplink.test.mjs test/market-catalog.test.mjs.
Bundle: node_modules/.bin/esbuild services/mcp/public-research.mjs --bundle --platform=node --format=esm --target=node24 --outfile=public-research.mjs (outside the webroot).
Production deployment uses configurations under deploy/: systemd socket activation, DynamicUser, private network namespace, restricted filesystem permissions, read-only system files, request body bounds, rate limits, trusted reverse proxy headers, and separate verified ECB refresher.
Provider-specific approval and registry publication require verified account/domain ownership. Public access does not imply approval.

Website/MCP traffic: the existing ECB gateway and cache are shared; MCP refresh reads that gateway and not ECB directly. Website exchange data remains browser-direct; the shared history service fails closed for unauthorized providers. Direct request descriptors do not shift or pool caller IP quotas. MCP ingress limits remain separate from upstream quotas until capacity evidence supports a change.


Caller-side discovery: `node tools/mcp-catalog-client.mjs` performs the same fixed exchange discovery as the website (no VPS relay). It strips irrelevant Spot permission-set payload, validates empty HIP-3 venues, caches and coalesces within a client for five minutes, stops that provider on 429/418, and reports incomplete source coverage. `catalogBatches(entries)` creates bounded `catalogMode: caller_only` requests, avoiding stale static entries. Callers are responsible for provider rights and network quota; no provider data is persisted or distributed by this helper.

Client setup (HTTPS, no authentication for this read-only MCP):
- Claude Code: `claude mcp add --transport http polyease-charts https://chats.polyease.app/mcp`.
- Codex: `codex mcp add polyease-charts --url https://chats.polyease.app/mcp`.
- ChatGPT: use the custom MCP connection in an eligible web account/workspace, subject to account permissions. This is not an assertion that the service is already in the ChatGPT plugin directory.
- Registry: `services/mcp/server.json` is remote-only metadata prepared for official publication; it does not establish namespace ownership or registration.

Service diagnostics emit fixed JSON mcp_request and mcp_tool events to the systemd journal. Tool failures are distinguished from HTTP 200 responses, including internal_error, without storing payloads, raw client names, IDs, addresses, or raw errors. Client family is self-declared on initialization, not authenticated identity or visitor attribution.

# Public read-only MCP candidate
This is a separate, stateless HTTP transport. It never loads the private frozen-study file used by research.mjs. It does not access wallet, accounts, production database, live provider APIs, credentials, arbitrary filesystem paths, arbitrary network destinations or trading execution. The only computation uses caller-supplied public OHLCV; no live price or market catalog is represented as verified.
Local test: `node --test research-tests/mcp-public.test.mjs`.
Run locally: `node services/mcp/public-research.mjs`. Default bind: 127.0.0.1:8804. Public /mcp routing is not yet enabled.
Before any public release: run under a dedicated restricted service user, deny access to private files, credentials and databases; disable outbound network; terminate HTTPS via the existing reverse proxy with request rate/size limits; verify actual endpoint and provider review. Never expose the private research.mjs process.
Submission information (draft; not submitted):
- Display name: PolyEase Charts Research.
- Description: Read-only chart guides, chart shortcuts, and descriptive indicator calculations on caller-provided OHLCV.
- Tools: product_guide, search_markets, open_chart, get_indicators. All readOnlyHint=true; no side-effect tools.
- Test cases: list tools; product_guide(features); search_markets("gold"); open_chart(BTC,1h); calculate SMA on supplied completed candles; reject private or unexpected fields and unsupported tool names.
- Privacy disclosure: request bodies are processed in memory, not persisted by this service. The caller should submit only non-personal market OHLCV; no wallet address or account credentials. Hosting/proxy access logs and actual retention must be confirmed before publishing a privacy policy. The linked chart site has its own optional account and wallet features; no account or transaction actions are exposed through this MCP.
- Prerequisites remaining: production HTTPS endpoint, provider-specific connectivity and review, verified developer account and published accurate privacy policy. Do not claim provider approval or public availability before these checks pass.

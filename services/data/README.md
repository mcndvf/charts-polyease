# V1.1 data sources

Serve the existing `public/` directory to open `/data/`. The page shows the dated provider registry and its source links, and can be filtered by provider or market. It loads registry metadata only.

`public/data/registry.mjs` is shared by the UI and the scheduler. `checkEntitlement(sourceId, purpose)` grants only the exact source and purpose marked `allowed`. Missing, unknown, prohibited, and conditional rights fail closed. The ECB entry records conditional public reuse terms. This release enables zero public redistribution routes.

## Self-hosted scheduler

`createScheduler()` in `scheduler.mjs` has no configured adapters and performs no network I/O. Instantiate it in a trusted, single-process, single-tenant host. Provide a profile and adapter for each selected source using its registry ID. `ECB_INTERNAL_CONFIG` is a conservative example for the ECB's public reference-rate series. Its token settings are local limits.

- Each provider specifies independent token buckets (`capacity` and `refillPerSecond`), named operation weights, concurrency, FIFO queue length, cache count and TTL. A weight can be a trusted estimator for a validated request. Use conservative weights for operations whose cost depends on response size. All buckets must have enough budget before dispatch. Rate budgets are process-local. Provider limits shared with other processes, connection/subscription limits, or calendar-day quotas need separate accounting before an adapter is connected.
- Submit a request with `request({ sourceId, purpose, operation, params })`. Purpose and source must come from the host's trusted routing context. Params are operation-specific JSON. Adapters should validate their own parameter schema and source payload. This interface takes no URL, credential, account, or proxy configuration.
- Call `drain()` after enqueueing, after each promise in its returned `started` array settles, and at `nextWakeAt` when present. Times use the scheduler's monotonic millisecond clock. Adapters own upstream timeouts and should surface throttling as an error. The scheduler spends tokens on failed calls and leaves any retry to the host.
- Cached results and pending requests are keyed by source, purpose, operation and normalized parameters. Adapters return `{ sourceId, visibility: "public", data }` only for verified public inputs. Tests may return `visibility: "mock"` for internal requests. The scheduler rejects ambiguous source identity and other visibility values.
- Keep the internal scheduler and results behind the host's private process boundary. A result's upstream visibility and its downstream redistribution entitlement are separate.

For a mock-only running example, see `data-tests/scheduler.test.mjs`.

## EDGAR local import

On Node 24+, supply a Company Facts JSON file obtained separately from the [SEC's Company Facts API](https://www.sec.gov/search-filings/edgar-application-programming-interfaces):

```sh
node tools/sec_companyfacts.mjs /path/to/companyfacts.json > /path/outside/public/companyfacts.normalized.json
```

The CLI reads the file and emits normalized JSON to stdout. Keep the input and output private. Records preserve accession, filing form, units, reporting periods, amendments and the SEC `filed` date at day precision. A filing day alone cannot determine when a fact became available intraday. Values are exact numeric strings to preserve SEC JSON precision. Public redistribution rights and the supplied file's provenance remain unverified.

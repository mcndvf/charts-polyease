# Charts · PolyEase

Phase 1 preview of the V1.1 design. Independent static browser application using KLineChart 9.8.12 (Apache-2.0). Hyperliquid public API is contacted directly by the user's browser only after explicit connection; no platform-side redistribution, API credentials or order execution. Data-use permission and public deployment status still require verification. Workspaces are saved locally, not cross-device. Chart indicators use the chart engine only; shared authoritative computation, alerts, backtests, additional data adapters, independent cursor/range sync and production load tests are not implemented. No changes to existing PolyEase applications.

To run locally: npm ci; mkdir -p public/vendor; cp node_modules/klinecharts/dist/umd/klinecharts.min.js public/vendor/; python3 -m http.server 8080 -d public.


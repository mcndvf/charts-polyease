# VPS wallet research service

Uses only the published address universe in the committed snapshot and official Hyperliquid endpoints. No private database, home LAN, tunnel to a Mac, or shadow process is needed for browsing or refreshing these addresses.

- Run both units as a dedicated static system user named charts-wallet-research.
- StateDirectory=charts-wallet-research, mode 0755; generated public JSON is mode 0644. Point public/wallet-research/live at /var/lib/charts-wallet-research (ignored by git).
- Hourly official leaderboard refresh and daily 24h delayed simulation at 01:15 UTC (with bounded jitter); persistent timers start after server reboot.
- Seed state with committed snapshot.json and delay.json. Write through a temporary file and atomic rename. An incomplete board or wholly unavailable replay never replaces the last successful state. UI falls back to the packaged snapshot if runtime files are inaccessible, and reports actual capture timestamps.
- The local shadow process is not used for ongoing updates. Changes to membership of the 29-address published universe require updating the committed snapshot; existing wallet rankings and simulations remain independently refreshable on the VPS.

Profile refresh: install and enable charts-wallet-profiles.timer alongside the existing timers. It reads official public portfolio, recent fills and clearinghouse state for the published wallet universe and atomically writes profiles.json. Hourly refresh retains a section's previous timestamped data if an upstream call fails. The main perpetual account and HIP-3 venues identified from the recent top markets are queried; no completeness claim for other venues or subaccounts. Recent fills are a 24-hour sample with API cap (2,000), latest 50 displayed. The pre-rendered initial curves and packaged JSON remain accessible if the runtime snapshot is unavailable.

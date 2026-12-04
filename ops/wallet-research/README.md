# VPS wallet research service

Uses only the published address universe in the committed snapshot and official Hyperliquid endpoints. No private database, home LAN, tunnel to a Mac, or shadow process is needed for browsing or refreshing these addresses.

- Run both units as a dedicated static system user named charts-wallet-research.
- StateDirectory=charts-wallet-research, mode 0755; generated public JSON is mode 0644. Point public/wallet-research/live at /var/lib/charts-wallet-research (ignored by git).
- Hourly official leaderboard refresh and daily 24h delayed simulation at 01:15 UTC (with bounded jitter); persistent timers start after server reboot.
- Seed state with committed snapshot.json and delay.json. Write through a temporary file and atomic rename. An incomplete board or wholly unavailable replay never replaces the last successful state. UI falls back to the packaged snapshot if runtime files are inaccessible, and reports actual capture timestamps.
- The local shadow process is not used for ongoing updates. Changes to membership of the 29-address published universe require updating the committed snapshot; existing wallet rankings and simulations remain independently refreshable on the VPS.

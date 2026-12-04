# CHATS growth phase 2 — distribution (start)

First implementation: the weekly observation-period X report. Uses the same
published Hyperliquid wallet universe, observation starts and official PnL
series as wallet research. No external data provider, private strategy,
ranking score, trade execution, or new upstream requests.

- Every published address is included in JSON, including missing observations
  or insufficient samples; missing is never zero.
- The weekly interval is the preceding seven UTC days ending at the most
  recent Monday 00:00 UTC for scheduled reports. Select two actual samples
  within that interval and on/after each current observation start from one
  consistent official PnL series. Keep the earliest eligible first point and
  latest available last point within the same series; no interpolation or
  splicing across independently rebased series. Actual endpoints differ.
- Also record available sampled PnL since the current observation start;
  neither metric is exact first-ever admission performance.
- The report lists positive, negative, zero and unavailable counts; the
  X drafts show both extremes when available, actual sample endpoints, public
  wallet research links and explicit source/limitations.
- Tagged URLs use the existing X first-touch classification
  (`utm_source=x`). `utm_campaign=wallet_weekly` is a URL label, not a
  separately measured dimension yet. Do not use Q01–Q16 question IDs for X.
- The proposed weekly timer creates private review drafts only. It does not
  post to X. Install only with production deployment approval; the service
  requires the existing runtime snapshots and the published observation file.

Manual run from the repository root:

```sh
python3 tools/wallet_weekly_report.py \
  --snapshot public/wallet-research/snapshot.json \
  --observation public/wallet-research/observation.json \
  --profiles public/wallet-research/profiles.json \
  --end-date 2026-12-04 --out local-only/wallet-weekly-reports
```

Prefer the VPS runtime snapshot and profiles paths for current data.
The output directory should remain outside the public web root.

Test: `python3 -m unittest discover -s tools -p 'test_wallet*.py'`.

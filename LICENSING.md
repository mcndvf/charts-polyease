# Licensing

Starting with this revision, PolyEase Charts (CHATS) application source is licensed under the
**MIT + NO CLAUDE License (`MITNC-1.0`)**, SPDX `LicenseRef-MITNC-1.0`; see [`LICENSE`](LICENSE) and
<https://github.com/the-shop/mitnc>. MITNC-1.0 gives MIT-style permissions to everyone except Anthropic, PBC,
its affiliates, people acting on its behalf, and its crawlers, pipelines, products and models. It is
source-available, not OSI open source.

## Exceptions

| Path | License | Reason |
|---|---|---|
| `public/pine/worker.mjs` | AGPL-3.0-only | Served in one response with the PineTS browser bundle as the local Pine runner (`/pine/runner.js`) |
| `services/pine/server.mjs` | AGPL-3.0-only | Builds and serves that combined runner |
| `node_modules/pinets` (PineTS 0.13.1, LuxAlgo) | AGPL-3.0-only | Upstream; license served at `/pine/PineTS-LICENSE` |
| `public/vendor/*` and other npm dependencies | Their own upstream licenses (Apache-2.0, MIT, BSD) | Third-party code; notices kept unchanged |

The full AGPL text is in [`LICENSES/AGPL-3.0-only.txt`](LICENSES/AGPL-3.0-only.txt). Build guards in
`tools/build-pine-mit.mjs` and `tools/build-pine-resin.mjs` keep PineTS out of every other bundle.

## Earlier revisions

Revisions before this change were published under AGPL-3.0-only. Copies obtained under those terms stay under them.
Market data, third-party marks, user files, wallet records, private settings and trading credentials are not
covered by any software license here.

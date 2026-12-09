# CHATS daily X publication

The scheduled Mac mini job prepares up to two reviewed image posts per UTC daily package and reconciles visible verified original posts. It never presses Post. A human confirms each actual publication in the authorized Chrome account. It uses no paid X API.

- `daily`: automatically checks the queue, resumes an interrupted PREPARING item, verifies a prepared composer or reconciles a visible original post; only prepares new items after 15:40 UTC.
- `check`: read-only queue check.
- `prepare CONTENT`: explicitly prepare a selected eligible package item.
- `send CONTENT`: explicit operator-confirmed submission, never used by the timer.
- `record CONTENT`: reconcile an already published original post without clicking Post.

A PREPARING reservation may resume before submission. AWAITING_CONFIRMATION stays pending until actual approval. SUBMITTING means the click may have occurred; never resend it automatically. Confirmed receipts are idempotent. If the original post is not visible, bring the corresponding X post or profile into the active browser tab and use the read-only reconciliation path. No new draft is opened while a delivery is unresolved.

Install the LaunchAgent via `ops/wallet-research/install-x-editorial-launchagent.sh` in the logged-in Mac mini GUI session. The timer checks every 15 minutes; SSH, Chrome login and accessibility permissions must be available. Logs are in `~/Library/Logs/chats-editorial-x{,.err}.log`.

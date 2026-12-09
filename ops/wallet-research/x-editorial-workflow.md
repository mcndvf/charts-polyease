# CHATS daily X publication

The scheduled Mac mini job prepares up to two reviewed image posts per UTC daily package and reconciles visible verified original posts. It never presses Post. A human confirms each actual publication in the authorized Chrome account. It uses no paid X API.

- `daily`: automatically checks the queue, resumes an interrupted PREPARING item, verifies a prepared composer or reconciles a visible original post; only prepares new items after 15:40 UTC.
- `check`: read-only queue check.
- `prepare CONTENT`: explicitly prepare a selected eligible package item.
- `send CONTENT`: explicit operator-confirmed submission, never used by the timer.
- `record CONTENT`: reconcile an already published original post without clicking Post.

A PREPARING reservation may resume before submission. AWAITING_CONFIRMATION stays pending until actual approval. SUBMITTING means the click may have occurred; never resend it automatically. Confirmed receipts are idempotent. If the original post is not visible, bring the corresponding X post or profile into the active browser tab and use the read-only reconciliation path. No new draft is opened while a delivery is unresolved.

Install the LaunchAgent via `ops/wallet-research/install-x-editorial-launchagent.sh` in the logged-in Mac mini GUI session. The timer checks every 15 minutes; SSH, Chrome login and accessibility permissions must be available. Logs are in `~/Library/Logs/chats-editorial-x{,.err}.log`.

The installer creates a fixed native helper at `~/Applications/CHATS Editorial Review.app` for the normal macOS Accessibility consent flow. If the scheduled job logs `ACCESSIBILITY_PERMISSION_REQUIRED`, explicitly authorize that app under System Settings → Privacy & Security → Accessibility, then re-run the existing LaunchAgent. Do not modify TCC databases, disable security protections, or treat a missing permission as successful publication. If Apple Events/Automation permission is separately requested by macOS during draft preparation, it must also be granted through the system UI.

The LaunchAgent directly starts the named native application, which runs the fixed daily workflow as its child. This keeps macOS responsibility attribution on the authorized application rather than a general-purpose Python interpreter. Rebuilding the ad-hoc signed application may require the operator to renew its macOS permission.

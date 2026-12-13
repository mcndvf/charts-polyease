# CHATS daily X publication

The scheduled Mac mini job prepares and submits up to two verified image posts per UTC daily package in the authorized Chrome account, as explicitly requested on 2026-12-13. It verifies the actual post and records its receipt before closing only its own tab. It uses no paid X API.

- `daily`: automatically checks the queue, resumes an interrupted PREPARING item, verifies and submits a prepared composer once or reconciles a visible original post; only prepares new items after 15:40 UTC.
- `check`: read-only queue check.
- `prepare CONTENT`: explicitly prepare a selected eligible package item.
- `send CONTENT`: submit a verified prepared item once.
- `record CONTENT`: reconcile an already published original post without clicking Post.

A PREPARING reservation may resume before submission. AWAITING_CONFIRMATION is a prepared item eligible for the authorized daily submission; the durable SUBMITTING transition precedes the single Post action. SUBMITTING means the click may have occurred; never resend it automatically. Confirmed receipts are idempotent. If the original post is not visible, reconcile in the tracked tab using the official account profile. Only close the tracked tab after a verified receipt; leave an unresolved item for review. Existing untracked generic browser tabs are not closed. No new draft is opened while a delivery is unresolved.

Install the LaunchAgent via `ops/wallet-research/install-x-editorial-launchagent.sh` in the logged-in Mac mini GUI session. The timer checks every 15 minutes; SSH, Chrome login and accessibility permissions must be available. Logs are in `~/Library/Logs/chats-editorial-x{,.err}.log`.

The installer creates a fixed native helper at `~/Applications/CHATS Editorial Review.app` for the normal macOS Accessibility consent flow. If the scheduled job logs `ACCESSIBILITY_PERMISSION_REQUIRED`, explicitly authorize that app under System Settings → Privacy & Security → Accessibility, then re-run the existing LaunchAgent. Do not modify TCC databases, disable security protections, or treat a missing permission as successful publication. If Apple Events/Automation permission is separately requested by macOS during draft preparation, it must also be granted through the system UI.

The LaunchAgent directly starts the named native application, which runs the fixed daily workflow as its child. This keeps macOS responsibility attribution on the authorized application rather than a general-purpose Python interpreter. Rebuilding the ad-hoc signed application may require the operator to renew its macOS permission.

For a legacy AWAITING_CONFIRMATION record whose tab was closed, an operator may explicitly invoke the server reprepare operation only after verifying the official account has not published the item and no submission was reserved. The recovery preserves the immutable package and records the recovery time. It is forbidden for SUBMITTING or PUBLISHED items. The next daily run prepares and submits normally.

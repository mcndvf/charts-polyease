#!/usr/bin/env bash
# Run from the target checkout on the VPS before restarting charts-accounts.
# Read-only: fail on inaccessible runtime files; never change permissions or ownership.
set -euo pipefail
cd "${1:-/srv/charts-polyease}"
service=charts-accounts
user=$(systemctl show "$service" -p User --value)
test -n "$user" && test "$user" != root
command -v runuser >/dev/null
git ls-files -z -- services public |
 runuser -u "$user" -- bash -c '
  failed=0
  while IFS= read -r -d "" file; do
   if [[ ! -r "$file" ]]; then
    printf "Unreadable runtime file: %s\n" "$file" >&2
    failed=1
   fi
  done
  exit "$failed"
 '
runuser -u "$user" -- /usr/local/bin/node --check services/accounts/server.mjs
printf 'PASS: %s can read tracked runtime files and parse the entry point.\n' "$user"

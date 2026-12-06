#!/bin/bash
set -euo pipefail
umask 027
out=$(mktemp /var/lib/polyease-operations/.charts-mcp-daily.XXXXXX)
trap 'rm -f "$out"' EXIT
/usr/bin/python3 /usr/local/lib/polyease-seo/collect-mcp-daily.py > "$out"
chown root:polyease_reports "$out";chmod 0640 "$out"
mv -f "$out" /var/lib/polyease-operations/charts-mcp-daily.json

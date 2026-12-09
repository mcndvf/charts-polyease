#!/bin/bash
# Run on the authorized Mac mini as its logged-in GUI user. Scheduled runs
# prepare/reconcile posts; pressing Post still requires operator confirmation.
set -eu
repo="$(cd "$(dirname "$0")/../.." && pwd)"
state="$HOME/.local/share/polyease/chats-editorial-x"
label=com.polyease.chats-editorial-x
plist="$HOME/Library/LaunchAgents/$label.plist"
domain="gui/$(id -u)"
python="$(command -v python3)"
umask 077
mkdir -p "$state/bin" "$HOME/Library/LaunchAgents" "$HOME/Library/Logs"
install -m 0600 "$repo/tools/wallet_x_browser.py" "$state/bin/wallet_x_browser.py"
install -m 0600 "$repo/tools/wallet_x_browser.swift" "$state/bin/wallet_x_browser.swift"
"$python" - "$plist" "$state" "$python" "$label" <<'PY'
import pathlib,plistlib,sys
p,state,python,label=sys.argv[1:]
d=dict(Label=label,ProgramArguments=[python,state+'/bin/wallet_x_browser.py','daily'],WorkingDirectory=state,StartInterval=900,RunAtLoad=False,LimitLoadToSessionType='Aqua',StandardOutPath=str(pathlib.Path.home()/'Library/Logs/chats-editorial-x.log'),StandardErrorPath=str(pathlib.Path.home()/'Library/Logs/chats-editorial-x.err.log'),EnvironmentVariables={'PATH':'/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin'})
pathlib.Path(p).write_bytes(plistlib.dumps(d))
PY
plutil -lint "$plist"
if launchctl print "$domain/$label" >/dev/null 2>&1; then
 launchctl bootout "$domain/$label"
fi
launchctl bootstrap "$domain" "$plist"
launchctl enable "$domain/$label"
launchctl print "$domain/$label" | grep -E 'state =|program =|run interval =|last exit code ='

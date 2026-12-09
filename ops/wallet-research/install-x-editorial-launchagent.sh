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
app="$HOME/Applications/CHATS Editorial Review.app"
helper="$app/Contents/MacOS/CHATS-Editorial-Review"
mkdir -p "$app/Contents/MacOS"
# A fixed, named native helper for the normal macOS Accessibility authorization UI.
# Never modify TCC or grant this permission programmatically.
"$python" - "$app/Contents/Info.plist" <<'PYAPP'
import pathlib,plistlib,sys
pathlib.Path(sys.argv[1]).write_bytes(plistlib.dumps(dict(CFBundleIdentifier='app.polyease.chats.editorial-review',CFBundleName='CHATS Editorial Review',CFBundleDisplayName='CHATS Editorial Review',CFBundleExecutable='CHATS-Editorial-Review',CFBundlePackageType='APPL',CFBundleVersion='1',CFBundleShortVersionString='1.0',LSUIElement=True)))
PYAPP
source_hash="$(shasum -a 256 "$repo/tools/wallet_x_browser.swift" | awk '{print $1}')"
if [ ! -x "$helper" ] || [ "$(cat "$state/bin/ax-source.sha256" 2>/dev/null || true)" != "$source_hash" ]; then
 swiftc -O -o "$helper" "$repo/tools/wallet_x_browser.swift"
 codesign --force --sign - "$app"
 printf '%s\n' "$source_hash" > "$state/bin/ax-source.sha256"
fi
codesign --verify "$app"

install -m 0600 "$repo/tools/wallet_x_browser.py" "$state/bin/wallet_x_browser.py"
install -m 0600 "$repo/tools/wallet_x_browser.swift" "$state/bin/wallet_x_browser.swift"
"$python" - "$plist" "$state" "$python" "$label" "$helper" <<'PY'
import pathlib,plistlib,sys
p,state,python,label,helper=sys.argv[1:]
d=dict(Label=label,ProgramArguments=[python,state+'/bin/wallet_x_browser.py','daily'],WorkingDirectory=state,StartInterval=900,RunAtLoad=False,LimitLoadToSessionType='Aqua',StandardOutPath=str(pathlib.Path.home()/'Library/Logs/chats-editorial-x.log'),StandardErrorPath=str(pathlib.Path.home()/'Library/Logs/chats-editorial-x.err.log'),EnvironmentVariables={'PATH':'/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin','CHATS_EDITORIAL_AX_HELPER':helper})
pathlib.Path(p).write_bytes(plistlib.dumps(d))
PY
plutil -lint "$plist"
if launchctl print "$domain/$label" >/dev/null 2>&1; then
 launchctl bootout "$domain/$label"
fi
launchctl bootstrap "$domain" "$plist"
launchctl enable "$domain/$label"
launchctl print "$domain/$label" | grep -E 'state =|program =|run interval =|last exit code ='

#!/bin/sh
# webOS Quick Menu on TVs before webOS 26. ../install.sh comes here by itself on such a TV.
# LG's menu is not an app here, so there is nothing to lay the menu over. Instead the menu is installed as an app of its own,
# a loopback bridge (see bridge.js) is started at every boot because LG refuses its settings to apps that are not part of the
# system, and the Settings button of the remote opens the app (see key.js).
# usage: sh install.sh [on | off | remove | status]   (page and report are in ../install.sh)
exec </dev/null   # luna-send says nothing when its input is a closed pipe, as with "ssh tv sh install.sh"
ID=io.github.lucianogert.quickmenu.panel   # not the installer app's id: that one stays installed next to it
APPS=/media/developer/apps/usr/palm/applications
DATA=/var/lib/webos-quick-menu; HOOK=/var/lib/webosbrew/init.d/50-quick-menu
SCRIPT=$DATA/settings-key.js   # what the window manager runs for the button
KEYS=/home/root/.config/lginputhook/keybinds.json
CUT=$DATA/state/unfinished   # there while the app is replaced, with the folder it comes from: after a loss of power the hook goes on from there
KEY=139   # the Settings button, as LG Input Hook names it
HERE=$(cd "$(dirname "$0")" && pwd); MINE=$APPS/$ID/mine
luna() { luna-send -w 25000 -n 1 "luna://$1" "$2" 2>&1; }
# Packs ../app as an IPK, as ares-package does: an ar of debian-binary, control.tar.gz and data.tar.gz.
pack() {
  T=$(mktemp -d); V=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$HERE/appinfo.json")
  mkdir -p "$T/data/usr/palm/applications/$ID" "$T/data/usr/palm/packages/$ID" "$T/control"
  cp -R "$HERE/../app/." "$T/data/usr/palm/applications/$ID/" && cp "$HERE/appinfo.json" "$T/data/usr/palm/applications/$ID/"
  echo "{\"app\":\"$ID\",\"id\":\"$ID\",\"loc_name\":\"Quick Menu\",\"package_format_version\":2,\"vendor\":\"quick-menu\",\"version\":\"$V\"}" > "$T/data/usr/palm/packages/$ID/packageinfo.json"
  printf 'Package: %s\nVersion: %s\nSection: misc\nPriority: optional\nArchitecture: all\nInstalled-Size: 2000000\nMaintainer: N/A <nobody@example.com>\nDescription: Quick Menu\nwebOS-Package-Format-Version: 2\nwebOS-Packager-Version: x.y.x\n' "$ID" "$V" > "$T/control/control"
  echo 2.0 > "$T/debian-binary"
  (cd "$T/control" && tar czf ../control.tar.gz control) && (cd "$T/data" && tar czf ../data.tar.gz usr) &&
    (cd "$T" && node "$HERE/ipk.js" app.ipk debian-binary control.tar.gz data.tar.gz) && echo "$T/app.ipk"
}
# Your logos and what the menu remembers are inside the app, and go with it when it is removed: $DATA/mine is their copy.
# After an installation that was cut off, that copy is the good one.
keep() { [ -d $MINE ] || return 0; [ -s $CUT ] && [ -d $DATA/mine ] && return 0; rm -rf $DATA/mine.new; mkdir -p $DATA && cp -R $MINE $DATA/mine.new && rm -rf $DATA/mine && mv $DATA/mine.new $DATA/mine; }
# The TV answers before the app is really gone, and what is half gone must not be copied or installed over.
take_off() { luna com.webos.appInstallService/dev/remove "{\"id\":\"$1\"}" >/dev/null; for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do [ -d $APPS/$1 ] || break; sleep 1; done; sleep 1; }
stop_bridge() { [ -e /tmp/qm-bridge.pid ] && kill "$(cat /tmp/qm-bridge.pid)" 2>/dev/null; rm -f /tmp/qm-bridge.pid; }
# The Settings button in LG Input Hook, which this menu needed before: "on" or "off", and only if it is ours. Other buttons stay as they are.
hook() { [ "$1" = on ] || [ -s $KEYS ] || return 0; mkdir -p "$(dirname $KEYS)"; [ -s $KEYS ] || echo '{}' > $KEYS
  node -e 'var a=process.argv,s=require("fs"),k=JSON.parse(s.readFileSync(a[1],"utf8")),o=k[a[2]];if(a[4]==="on")k[a[2]]={action:"launch",id:a[3]};else if(o&&o.id===a[3])delete k[a[2]];else process.exit();s.writeFileSync(a[1],JSON.stringify(k))' $KEYS $KEY $ID $1; }
# LG Input Hook is only for a TV without the list of key.js, and next to Home Chooser, which stops working when somebody else changes that list.
button() {
  rm -f $DATA/state/button; WHY="Home Chooser is installed"
  [ ! -d $APPS/org.webosbrew.homechooser ] && { WHY=$(node $DATA/webos5/key.js on $ID $DATA/token $SCRIPT) && { hook off; return 0; }; }
  node $DATA/webos5/key.js off $SCRIPT; hook on; [ -d $APPS/org.webosbrew.inputhook ] || return 1
  echo "with LG Input Hook, because ${WHY:-our script could not be written}" | tee $DATA/state/button | sed 's/^/Settings button: /; s/$/. If it does not open the menu, open LG Input Hook once/'
}
# SAM keeps the manifest of the first installation, so an update is a removal and an installation.
install_app() {
  IPK=$(pack) || { echo "could not pack the app"; return 1; }
  keep || { echo "copy failed, is the TV's storage full?"; return 1; }
  mkdir -p $DATA/state; (cd "$HERE/.." && pwd) > $CUT; sync
  take_off $ID
  # Whether it worked is seen from the list of apps, not from the progress it prints. The menu is gone now, so a failure gets a second try.
  DONE=; for TRY in 1 2; do
    luna-send -w 25000 -n 12 luna://com.webos.appInstallService/dev/install "{\"id\":\"$ID\",\"ipkUrl\":\"$IPK\",\"subscribe\":true}" >/dev/null 2>&1
    for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
      [ -s "$APPS/$ID/index.html" ] && luna com.webos.applicationManager/dev/listApps '{}' | grep -q "\"id\": *\"$ID\"" && { DONE=1; break; }; sleep 1
    done
    [ -n "$DONE" ] && break
  done
  rm -rf "$(dirname "$IPK")"; [ -n "$DONE" ] || { echo "installation failed"; return 1; }
}

case "${1:-on}" in
  on|all|menu|panel|no-glasshouse)   # panel: what an update from the installer app asks for
    [ -s "$HERE/../app/index.html" ] || { echo "the project is incomplete, download it again"; exit 1; }
    which node >/dev/null 2>&1 || { echo "this needs node on the TV"; exit 1; }
    # The first version of this script used the installer app's id. The installer app carries the project, that version did not.
    OLD=${ID%.panel}; [ -d $APPS/$OLD ] && [ ! -d $APPS/$OLD/project ] && take_off $OLD
    stop_bridge   # or it would load the menu again while that is being replaced. An update brings its own bridge
    install_app || { rm -f $CUT; [ -s $HOOK ] && QM_INSTALL=1 sh $HOOK; exit 1; }
    mkdir -p $DATA/state $MINE; [ -d $DATA/mine ] && cp -R $DATA/mine/. $MINE/
    # The rest lies as on webOS 26, so the logo page and the tools are the same ones.
    if [ "$(cd "$HERE/.." && pwd)" != $DATA ]; then
      rm -rf $DATA/webos5 $DATA/logo-page $DATA/tools $DATA/app $DATA/bridge.js
      cp -R "$HERE" "$HERE/../logo-page" "$HERE/../tools" $DATA/ && cp "$HERE/../install.sh" "$HERE/../LICENSE" "$HERE/../VERSION" $DATA/ && ln -s $APPS/$ID $DATA/app
    fi
    node $DATA/tools/tv-logos.js; node $DATA/tools/inputs.js; chmod -R a+rX $MINE
    [ -s $DATA/token ] || head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n' > $DATA/token
    chmod 600 $DATA/token
    cat > $HOOK <<'HOOKEOF'
#!/bin/sh
# webOS Quick Menu: bridge for the menu page. Undo: sh /var/lib/webos-quick-menu/install.sh off
D=/var/lib/webos-quick-menu
APP=/media/developer/apps/usr/palm/applications/io.github.lucianogert.quickmenu.panel
# The power went out during an installation: once more, when the TV has started. If what it came from is gone, at least the logos are put back
P=$(cat $D/state/unfinished 2>/dev/null)
if [ -z "$QM_INSTALL" ] && [ -n "$P" ]; then
  [ -s "$P/install.sh" ] && { (setsid sh -c 'sleep 20; sh "$0/install.sh" panel' "$P" </dev/null >/dev/null 2>&1 &); exit 0; }
  [ -d "$APP" ] && mkdir -p "$APP/mine" && cp -R $D/mine/. "$APP/mine/"; rm -f $D/state/unfinished
fi
# Without the menu, the Settings button is LG's again
[ -d "$APP" ] || { [ -f $D/settings-key.js ] && node $D/webos5/key.js off $D/settings-key.js; exit 0; }
mkdir -p "$APP/mine"
# residency close: a hidden overlay keeps the keyboard focus and freezes the app under it (Luma, for one). The bridge loads it again
printf 'window.QM_BRIDGE={port:1843,token:"%s"};\nif (window.MENU_CONFIG) MENU_CONFIG.residency = "close";\n' "$(cat $D/token)" > "$APP/mine/bridge.js"
[ -e /tmp/qm-bridge.pid ] && kill -0 "$(cat /tmp/qm-bridge.pid)" 2>/dev/null && exit 0
(setsid node $D/webos5/bridge.js $D/token "$APP/mine/memory.js" "${APP##*/}" > /tmp/qm-bridge.log 2>&1 & echo $! > /tmp/qm-bridge.pid)
# The TV remembers the button, unless its software was updated
[ -z "$QM_INSTALL" ] && [ -f $D/settings-key.js ] && (setsid node $D/webos5/key.js on "${APP##*/}" $D/token $D/settings-key.js >/dev/null 2>&1 &)
exit 0
HOOKEOF
    chmod 755 $HOOK
    QM_INSTALL=1 sh $HOOK
    echo panel > $DATA/state/parts
    echo "Your logos: sh $DATA/install.sh page"
    button; B=$?; rm -f $CUT
    [ $B = 0 ] || { echo "The Settings button needs LG Input Hook: install it from Homebrew Channel, and open it once"; exit 1; }
    node $DATA/tools/button.js; echo "on" ;;
  status)
    [ -f $DATA/state/parts ] || { echo "not installed"; exit 0; }
    echo "version: $(cat $DATA/VERSION)"; echo "parts: $(cat $DATA/state/parts)"
    echo "menu: $([ -d $APPS/$ID ] && echo on || echo off), bridge $(kill -0 "$(cat /tmp/qm-bridge.pid 2>/dev/null)" 2>/dev/null && echo on || echo off)"
    node $DATA/tools/button.js ;;
  off|remove)
    sh "$HERE/../install.sh" page off; keep
    node "$HERE/key.js" off $SCRIPT; hook off; stop_bridge; rm -f $HOOK $DATA/state/parts $CUT
    take_off $ID
    echo "Removed. $DATA is no longer used, it still has your logos."
    echo "off" ;;
  *) echo "usage: $0 on|off|status|page|button|report   (only the menu itself is there on this TV)"; exit 1 ;;
esac

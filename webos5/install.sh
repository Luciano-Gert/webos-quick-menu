#!/bin/sh
# webOS Quick Menu on TVs before webOS 26. Run as root on the TV, from the unpacked project: sh install.sh  (also: sh ../install.sh)
# LG's menu is not an app here, so there is nothing to lay the menu over. Instead the menu is installed as an app of its own,
# a loopback bridge (see bridge.js) is started at every boot because LG refuses its settings to apps that are not part of the
# system, and the Settings button of the remote opens the app.
# usage: sh install.sh [on | off | remove | status]
exec </dev/null   # luna-send says nothing when its input is a closed pipe, as with "ssh tv sh install.sh"
ID=io.github.lucianogert.quickmenu.panel   # not the installer app's id: that one stays installed next to it
APPS=/media/developer/apps/usr/palm/applications
DATA=/var/lib/webos-quick-menu; HOOK=/var/lib/webosbrew/init.d/50-quick-menu
KEYS=/home/root/.config/lginputhook/keybinds.json
KEY=139   # the Settings button, as lginputhook names it
HERE=$(cd "$(dirname "$0")" && pwd)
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
# SAM keeps the manifest of the first installation, so an update is a removal and an installation.
install_app() {
  IPK=$(pack) || { echo "could not pack the app"; return 1; }
  luna com.webos.appInstallService/dev/remove "{\"id\":\"$ID\"}" >/dev/null; sleep 2
  # Whether it worked is seen from the list of apps, not from the progress it prints.
  luna-send -w 25000 -n 12 luna://com.webos.appInstallService/dev/install "{\"id\":\"$ID\",\"ipkUrl\":\"$IPK\",\"subscribe\":true}" >/dev/null 2>&1
  DONE=; for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
    [ -s "$APPS/$ID/index.html" ] && luna com.webos.applicationManager/dev/listApps '{}' | grep -q "\"id\": *\"$ID\"" && { DONE=1; break; }; sleep 1
  done
  rm -rf "$(dirname "$IPK")"; [ -n "$DONE" ] || { echo "installation failed"; return 1; }
}

case "${1:-on}" in
  on|all|menu|no-glasshouse)
    [ -s "$HERE/../app/index.html" ] || { echo "the project is incomplete, download it again"; exit 1; }
    which node >/dev/null 2>&1 || { echo "this needs node on the TV"; exit 1; }
    # The first version of this script used the installer app's id. The installer app carries the project, that version did not.
    OLD=${ID%.panel}; [ -d $APPS/$OLD ] && [ ! -d $APPS/$OLD/project ] && luna com.webos.appInstallService/dev/remove "{\"id\":\"$OLD\"}" >/dev/null
    install_app || exit 1
    mkdir -p $DATA/state && cp "$HERE/bridge.js" $DATA/bridge.js && cp "$HERE/../VERSION" $DATA/VERSION
    [ -s $DATA/token ] || head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n' > $DATA/token
    chmod 600 $DATA/token
    cat > $HOOK <<'HOOKEOF'
#!/bin/sh
# webOS Quick Menu: bridge for the menu page. Undo: sh /var/lib/webos-quick-menu/install.sh off
D=/var/lib/webos-quick-menu
APP=/media/developer/apps/usr/palm/applications/io.github.lucianogert.quickmenu.panel
[ -d "$APP" ] || exit 0
mkdir -p "$APP/mine"
# residency close: a hidden overlay keeps the keyboard focus and freezes the app under it (Luma, for one)
printf 'window.QM_BRIDGE={port:1843,token:"%s"};\nif (window.MENU_CONFIG) MENU_CONFIG.residency = "close";\n' "$(cat $D/token)" > "$APP/mine/bridge.js"
[ -e /tmp/qm-bridge.pid ] && kill -0 "$(cat /tmp/qm-bridge.pid)" 2>/dev/null && exit 0
(setsid node $D/bridge.js $D/token > /tmp/qm-bridge.log 2>&1 & echo $! > /tmp/qm-bridge.pid)
HOOKEOF
    chmod 755 $HOOK; cp "$HERE/install.sh" $DATA/install.sh
    sh $HOOK
    # The remote's Settings button now opens the menu. Other bindings stay.
    mkdir -p "$(dirname $KEYS)"; [ -s $KEYS ] || echo '{}' > $KEYS
    node -e 'var f=process.argv[1],k=JSON.parse(require("fs").readFileSync(f,"utf8"));k[process.argv[2]]={action:"launch",id:process.argv[3]};require("fs").writeFileSync(f,JSON.stringify(k))' $KEYS $KEY $ID
    echo panel > $DATA/state/parts
    echo "on" ;;
  status)
    [ -f $DATA/state/parts ] || { echo "not installed"; exit 0; }
    echo "version: $(cat $DATA/VERSION)"; echo "parts: $(cat $DATA/state/parts)"
    echo "menu: $([ -d $APPS/$ID ] && echo on || echo off), bridge $(kill -0 "$(cat /tmp/qm-bridge.pid 2>/dev/null)" 2>/dev/null && echo on || echo off)" ;;
  off|remove)
    node -e 'var f=process.argv[1],k=JSON.parse(require("fs").readFileSync(f,"utf8"));delete k[process.argv[2]];require("fs").writeFileSync(f,JSON.stringify(k))' $KEYS $KEY 2>/dev/null
    [ -e /tmp/qm-bridge.pid ] && kill "$(cat /tmp/qm-bridge.pid)" 2>/dev/null; rm -f /tmp/qm-bridge.pid $HOOK $DATA/state/parts
    luna com.webos.appInstallService/dev/remove "{\"id\":\"$ID\"}" >/dev/null
    echo "off" ;;
  *) echo "usage: $0 on|off|status   (only the menu itself is there on this TV)"; exit 1 ;;
esac

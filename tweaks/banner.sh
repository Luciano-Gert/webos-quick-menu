#!/bin/sh
# Hides LG's input banner ("HDMI 4 / Switch 2") when an input starts; pressing OK still shows it.
# LG's file is not changed: a modified copy is mounted over it. Undo: banner.sh off
# After a firmware update with another version of the file nothing is mounted, and the banner is simply back.
F=/usr/palm/applications/com.webos.app.inputcommon/qml/UserInterfaceLayer/Containers/MainViewLayer/InputBanner/SimpleBanner.qml
D=$(cd "$(dirname "$0")/.." && pwd)/state; KNOWN=d8856e02ed6452f390f7009d9ea64af1
mounted() { grep -q " $F " /proc/mounts; }
# Only one refresh runs: those that an earlier installation started are ended.
others() { for c in $(grep -l 'banner\.sh' /proc/[0-9]*/cmdline 2>/dev/null); do p=${c#/proc/}; p=${p%/*}; [ "$p" != $$ ] && grep -q refresh "$c" 2>/dev/null && kill "$p" 2>/dev/null; done; }
if [ "$1" = off ]; then others; while mounted; do umount "$F" || break; done; echo "banner back"; exit 0; fi
# Inputs that were started before this still run LG's version. Each is closed once, as soon as it is not on screen;
# it starts again by itself when it is chosen.
ask() { luna-send -w 3000 -n 1 "luna://com.webos.applicationManager/$1" "$2" 2>/dev/null; }
stale() {
  # The TV knows which process an input really runs in: the first one after a restart sits in a shared one.
  ask running '{}' | tr -d '\r\n ' | sed 's/{/\n/g' | grep -E '"id":"com.webos.app.hdmi[1-4]"' | while read l; do
    a=$(echo "$l" | grep -oE 'com\.webos\.app\.hdmi[1-4]' | head -1); p=$(echo "$l" | grep -oE '"processid":"[0-9]+' | grep -oE '[0-9]+$')
    [ -n "$p" ] || continue
    t=$(sed 's/.*) //' /proc/$p/stat 2>/dev/null | cut -d' ' -f20)   # started, in 1/100 s since the restart
    [ -n "$t" ] && [ $((t/100)) -lt "$(cat $D/applied 2>/dev/null || echo 0)" ] && echo $a
  done
}
refresh() {
  n=0
  while [ $n -lt 2000 ]; do
    L=$(stale); [ -z "$L" ] && return
    FG=$(ask getForegroundAppInfo '{}' | grep -oE 'com\.webos\.app\.[a-z0-9]+' | head -1)
    # nothing is closed unless it is certain what is on screen
    [ -n "$FG" ] && for a in $L; do
      [ $a = "$FG" ] || { ask closeByAppId "{\"id\":\"$a\"}" >/dev/null; echo "$(date '+%F %T') banner: closed $a once (in front: $FG)" >> $D/log; }
    done
    n=$((n+1)); sleep 30
  done
}
[ "$1" = stale ] && { stale; exit 0; }
[ "$1" = refresh ] && { others; refresh; exit 0; }
mounted && { echo "already applied"; exit 0; }
[ "$(md5sum < "$F" | cut -d' ' -f1)" = "$KNOWN" ] || { echo "other version of the file: not applied"; exit 1; }
mkdir -p $D
sed 's|^    height: styleSheet.banner.zappingBannerHeight$|&\n    opacity: interfaces[C.NAME_INBANNER] \&\& interfaces[C.NAME_INBANNER].isLaunchingBanner ? 0 : 1|' "$F" > $D/SimpleBanner.qml
[ "$(grep -c 'isLaunchingBanner ? 0 : 1' $D/SimpleBanner.qml)" = 1 ] || { echo "patch did not fit: not applied"; exit 1; }
chmod 644 $D/SimpleBanner.qml
mount --bind $D/SimpleBanner.qml "$F" && cut -d. -f1 /proc/uptime > $D/applied && echo "banner hidden"

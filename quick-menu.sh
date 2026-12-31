#!/bin/sh
# Replaces LG's Quick Settings with the app next to this script. Nothing of LG's is modified:
# the folder is bind-mounted over the original, so "off" or a reboot without the boot hook undoes it.
# usage: quick-menu.sh on | off | reload | again | status
exec </dev/null   # luna-send says nothing when its input is a closed pipe, as with "ssh tv sh quick-menu.sh"
ID=com.webos.app.quicksettings
TARGET=/usr/palm/applications/$ID
APP=$(cd "$(dirname "$0")" && pwd)/app
SAM=luna://com.webos.applicationManager
STOPPED=/tmp/webos-quick-menu.stopped   # we closed it ourselves, and take care of the rest

luna() { luna-send -w 5000 -n 1 "$1" "$2" 2>&1; }
mounted() { grep -q " $TARGET " /proc/mounts; }
kind() { luna $SAM/getAppInfo "{\"id\":\"$ID\"}" | grep -oE '"type": *"[a-z]+"' | grep -oE '[a-z]+"$' | tr -d '"'; }
unmount() { while mounted; do umount "$TARGET" || return 1; done; }
# The app manager rereads an app's manifest when it is blocked and released.
reread() {
  luna $SAM/blockSystemApp "{\"id\":\"$ID\",\"forceBlockSystemApp\":false}" >/dev/null
  for i in 1 2 3 4 5; do
    luna $SAM/releaseBlockSystemApp "{\"id\":\"$ID\"}" | grep -q '"returnValue": *true' && return 0
    sleep 1
  done
  return 1
}
restore() { unmount; reread; }
stop() { : > $STOPPED; luna $SAM/closeByAppId "{\"id\":\"$ID\"}" >/dev/null; }
load() { rm -f $STOPPED; luna $SAM/launch "{\"id\":\"$ID\",\"params\":{\"preload\":\"full\"},\"preload\":\"full\"}" >/dev/null; }   # out of sight

case "$1" in
  on)
    [ -s "$APP/index.html" ] && [ -s "$APP/appinfo.json" ] || { echo "app folder incomplete: $APP"; exit 1; }
    stop
    unmount && mount --bind "$APP" "$TARGET" || { restore; echo "mount failed, LG's menu restored"; exit 1; }
    reread; sleep 1
    [ "$(kind)" = web ] || { restore; echo "not picked up, LG's menu restored"; exit 1; }
    load
    echo "on" ;;
  reload)   # after new logos: the page is loaded again
    mounted || exit 0
    stop; sleep 1
    load ;;
  again)   # the TV closed the page, which asks for this with its last breath. Not if it was us, or if a press was faster
    for i in 1 2 3 4 5 6 7 8 9 10; do
      sleep .1
      [ -e $STOPPED ] && exit 0
      mounted || exit 0
      luna $SAM/running '{}' | grep -q "\"$ID\"" || { load; exit 0; }
    done ;;
  off)
    stop
    restore; sleep 1; echo "off ($(kind))" ;;
  status)
    mounted && echo "on ($(kind))" || echo "off ($(kind))" ;;
  *) echo "usage: $0 on|off|reload|again|status"; exit 1 ;;
esac

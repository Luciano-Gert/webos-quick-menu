#!/bin/sh
# Replaces LG's Quick Settings with the app next to this script, and LG's app for the Input button with its input menu, if that is on.
# Nothing of LG's is modified: a folder is bind-mounted over the original, so "off" or a reboot without the boot hook undoes it.
# usage: quick-menu.sh on | off | reload | status | inputs | again [inputs]
exec </dev/null   # luna-send says nothing when its input is a closed pipe, as with "ssh tv sh quick-menu.sh"
HERE=$(cd "$(dirname "$0")" && pwd); APP=$HERE/app
SAM=luna://com.webos.applicationManager

# Which of the two the rest is about. The input menu is the same app with another first page: a folder of links, and a manifest of its own.
menu() { ID=com.webos.app.quicksettings; FROM=$APP; about; }
inputs() { ID=com.webos.app.quickinputpicker; FROM=$HERE/inputs; about; }
about() { TARGET=/usr/palm/applications/$ID; STOPPED=/tmp/webos-quick-menu.stopped.$ID; }   # stopped: we closed it ourselves, and take care of the rest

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
there() { luna $SAM/running '{}' | grep -q "\"$ID\""; }
# After Glasshouse has changed a button it starts the TV's screen again, and every page is gone without a word. Loaded before the screen is back, a page would have no window.
missed() { [ ! -e $STOPPED ] && mounted && ! there; }
back() { for i in 1 2 3 4 5 6 7 8 9 10 11 12; do sleep 2; for which in menu inputs; do $which; if missed; then sleep 3; missed && load; fi; done; done; }
on() {
  stop
  unmount && mount --bind "$FROM" "$TARGET" || { restore; echo "mount failed, LG's menu restored"; return 1; }
  reread; sleep 1
  [ "$(kind)" = web ] || { restore; echo "not picked up, LG's menu restored"; return 1; }
  load
  echo "on"
}
off() { stop; restore; sleep 1; echo "off ($(kind))"; }
reload() { mounted || return 0; stop; sleep 1; load; }
# The input menu is on or off as it says in what the menu keeps, so an update, a new installation and a restart leave it as it is
wanted() { grep -qs '"inputMenu":"on"' "$APP/mine/memory.js" && [ -d "$TARGET" ]; }
follow() {
  inputs
  if wanted; then
    unmount; rm -rf "$FROM"; mkdir "$FROM" && ln -s "$APP"/* "$FROM/" && rm "$FROM/appinfo.json" &&
      sed 's/com.webos.app.quicksettings/com.webos.app.quickinputpicker/;s/index.html/inputs.html/;s/"title": "[^"]*"/"title": "Inputs"/;s/"west"/"south"/' "$APP/appinfo.json" > "$FROM/appinfo.json" && on
  elif mounted; then off; else echo "off"; fi
}

menu
case "$1" in
  on)
    [ -s "$APP/index.html" ] && [ -s "$APP/appinfo.json" ] || { echo "app folder incomplete: $APP"; exit 1; }
    on || exit 1
    follow >/dev/null ;;
  inputs)   # switched on or off in the menu. If Glasshouse gave the button another job, it is taken back, after the menu could say so
    follow
    if wanted && [ -n "$(node "$HERE/tools/button.js" input 2>/dev/null)" ]; then
      echo "glasshouse"; (sleep 4; wanted && node "$HERE/tools/button.js" take input && back) >/dev/null 2>&1 &
    fi ;;
  reload)   # after new logos: the page is loaded again
    reload; inputs; reload ;;
  again)   # the TV closed the page, which asks for this with its last breath. Not if it was us, or if a press was faster
    [ "$2" = inputs ] && inputs
    for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
      sleep .1
      [ -e $STOPPED ] && exit 0
      mounted || exit 0
      there || { load; exit 0; }
    done ;;
  off)
    off
    inputs; if mounted; then off >/dev/null; fi ;;
  status)
    mounted && echo "on ($(kind))" || echo "off ($(kind))" ;;
  *) echo "usage: $0 on|off|reload|status|inputs|again"; exit 1 ;;
esac

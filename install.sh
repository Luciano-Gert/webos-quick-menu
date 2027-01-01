#!/bin/sh
# Installs on the TV itself. Run it as root, from the unpacked project:
#   sh install.sh                  the menu
#   sh install.sh all              everything below as well
#   sh install.sh menu splash banner           only what you name
#   sh install.sh page             the logo page, until "page off" or 15 quiet minutes
#   sh install.sh button           the Settings button opens the menu again, if it was given another job in Glasshouse
#   sh install.sh update ...       downloads and installs a version with the parts that are there now: the menu's "Check for updates"
#   sh install.sh remove           takes everything out again      sh install.sh status
#   sh install.sh measure          a log of memory, storage, processes, apps and how fast the menu opens, for a phone to pick up
#   sh install.sh report           what a bug report needs: the TV, its software, and the log of the last installation
#     splash  black screen with a logo when changing inputs
#     banner  hides LG's "HDMI 1" banner when changing inputs
exec </dev/null   # luna-send says nothing when its input is a closed pipe, as with "ssh tv sh install.sh"
HERE=$(cd "$(dirname "$0")" && pwd); ROOT=/var/lib/webos-quick-menu; HOOK=/var/lib/webosbrew/init.d/94-quick-menu
G=/var/lib/tvweb; LOG=$ROOT/state/log; LAST=/tmp/webos-quick-menu.log; LGMENU=/usr/palm/applications/com.webos.app.quicksettings
say() { echo "$*"; [ -d $ROOT/state ] && echo "$(date '+%F %T') $*" >> $LOG; }
want() { grep -qx "$1" $ROOT/state/parts 2>/dev/null; }
# Up to 1.5.2 there was an option that added lines to Glasshouse's files: a design for its home, and our logo page. They stay as they
# are, and are no longer updated. Glasshouse keeps the logo page in its memory, so after an update of ours it has to read it again.
kept() {
  grep -qs WEBOS-QUICK-MENU $G/assets/home.html && say "Your Glasshouse Home design stays, but Quick Menu no longer updates it. If a Glasshouse update changes it, see https://rorygallagher2024.github.io/glasshouse/dashboard/inputs/"
  grep -qs "$ROOT/logo-page" $G/lib/routes.js && $G/tvwebctl restart >/dev/null 2>&1
}
glasshouse() {   # they go out when the menu is removed
  [ -f "$1/tools/glasshouse.js" ] && grep -qs WEBOS-QUICK-MENU $G/assets/home.html $G/assets/ui.html $G/lib/home.js $G/lib/routes.js || return 0
  R=$(node "$1/tools/glasshouse.js" 2>&1)
  case "$R" in *changed) $G/tvwebctl restart >/dev/null 2>&1; say "Glasshouse: our lines are out";; *) say "Glasshouse not changed: $R";; esac
}
apply() {
  want menu && say "menu: $(sh $ROOT/quick-menu.sh on 2>&1)"
  want splash && say "$(sh $ROOT/tweaks/splash.sh on 2>&1)"
  want banner && { say "banner: $(sh $ROOT/tweaks/banner.sh 2>&1)"; (setsid sh $ROOT/tweaks/banner.sh refresh </dev/null >/dev/null 2>&1 &); }
  (setsid sh $ROOT/install.sh watch </dev/null >/dev/null 2>&1 &)
}
tidy() { rm -rf "${ROOT:?}/new"; rm -rf "${ROOT:?}/old"; }
# An update keeps the version in use in "old" until it is done, and "new" goes away first. Both there: it was cut off,
# by a power failure for example. Then that version comes back, with your logos. (glasshouse: versions up to 1.5.2 have it.)
back() {
  [ -d $ROOT/old ] && [ -d $ROOT/new ] && {
    for d in app glasshouse logo-page tools tweaks; do [ -d $ROOT/old/$d ] && rm -rf "${ROOT:?}/$d" && mv $ROOT/old/$d $ROOT/; done
    [ -d $ROOT/old/presets ] && rm -rf $ROOT/splash/presets && mv $ROOT/old/presets $ROOT/splash/
    say "the last update was not finished: the version before it is back"
  }
  tidy
}
# The whole installation goes into a log as well, also when it ends early: "report" shows it.
logged() {
  N=$1; shift; rm -f $LAST; { date '+%F %T'; echo "$N"; } > $LAST; "$@" > $LAST.new 2>&1; R=$?
  cat $LAST.new; cat $LAST.new >> $LAST; rm -f $LAST.new; echo "ended with $R" >> $LAST; exit $R
}
# No addresses, serial numbers or names of the network in here: people post this in public.
report() {
  ask() { luna-send -w 3000 -n 1 "luna://$1" "$2" 2>/dev/null | tr -d '\r\n'; }; pick() { sed -n "s/.*\"$1\" *: *\"\([^\"]*\)\".*/\1/p" | head -n 1; }
  I=$(ask com.webos.service.tv.systemproperty/getSystemInfo '{"keys":["modelName","firmwareVersion","sdkVersion"]}'); A=/media/developer/apps/usr/palm/applications/org.webosbrew.hbchannel/appinfo.json
  echo "Quick Menu $(cat "$HERE/VERSION"), uid $(id -u), node $(node -v 2>&1 | head -n 1), Homebrew Channel $(cat $A 2>/dev/null | pick version)"
  echo "TV $(echo "$I" | pick modelName | cut -d. -f1), webOS $(echo "$I" | pick sdkVersion), firmware $(echo "$I" | pick firmwareVersion)"
  echo "LG menu: $([ -d $LGMENU ] && echo app || echo "no app") $(ask com.webos.applicationManager/getAppInfo '{"id":"com.webos.app.quicksettings"}' | pick type) $(ls -d /usr/lib/qt*/qml/QuickSettings 2>/dev/null), key filters $(ask com.webos.service.config/getConfigs '{"configNames":["com.webos.surfacemanager.keyFilters"]}' | grep -o '"handler"' | wc -l)"
  B=$([ -f $ROOT/settings-key.js ] && echo "own script" || cat $ROOT/state/button 2>/dev/null || echo "not changed here"); [ -d $LGMENU ] || B="$B ($(node "$HERE/webos5/key.js" status $ROOT/settings-key.js 2>/dev/null))"; [ -n "$(node "$HERE/tools/button.js" 2>/dev/null)" ] && B="set in Glasshouse"
  echo "Glasshouse $([ -f $G/lib/home.js ] && echo yes || echo no), Settings button: $B, installed: $(cat $ROOT/state/parts 2>/dev/null | tr '\n' ' ')$(cat $ROOT/VERSION 2>/dev/null), mounted $(cut -d' ' -f2 /proc/mounts | grep '^/usr/palm/applications' | grep -c 'quicksettings$\|quickinputpicker$\|_splash\|SimpleBanner')"
  node "$HERE/tools/missing.js" 2>/dev/null
  [ -s /tmp/qm-bridge.log ] && { echo "Bridge:"; tail -n 5 /tmp/qm-bridge.log; }
  echo "Last installation:"; cat $LAST 2>/dev/null || echo "none since the TV was turned on"
}
[ "$1" = report ] && { report; exit 0; }
[ "$(id -u)" = 0 ] || { echo "run this as root on the TV"; exit 1; }
# Asked by the menu itself: update <address> <checksum> <version> <message when done> <message when not>. It goes on alone, because the
# menu may be closed and is replaced meanwhile. Homebrew Channel downloads the app and compares its checksum, and the installation inside
# it does the rest.
if [ "$1" = update ] || [ "$1" = updating ]; then
  [ -s $ROOT/state/parts ] || { echo "not installed"; exit 1; }
  RUN=/tmp/quick-menu-update; I=0; PACK=/media/developer/apps/usr/palm/applications/io.github.lucianogert.quickmenu/project
  busy() { grep -q updating "/proc/$(cat $RUN.pid 2>/dev/null)/cmdline" 2>/dev/null; }
  if [ "$1" = update ]; then
    shift; busy || { rm -f $RUN.*; (setsid sh "$0" updating "$@" </dev/null >/dev/null 2>&1 &); }
    while [ ! -s $RUN.end ] && [ $I -lt 400 ]; do sleep 1; I=$((I+1)); done
    cat $RUN.end 2>/dev/null; exit 0
  fi
  busy && exit 0
  echo $$ > $RUN.pid; SAY=$6; END=failed; HAD=; [ -d ${PACK%/project} ] && HAD=1
  got() { [ "$(cat $PACK/VERSION 2>/dev/null)" = "$WANT" ]; }
  WANT=$4; THERE=0
  if ! got; then   # a try before this one may have got that far
    luna-send -i luna://org.webosbrew.hbchannel.service/install "{\"id\":\"io.github.lucianogert.quickmenu\",\"ipkUrl\":\"$2\",\"ipkHash\":\"$3\",\"subscribe\":true}" > $RUN.log 2>&1 & L=$!
    # It is over when Homebrew Channel says so, or when the new version has been there for a while
    while [ $I -lt 300 ] && [ $THERE -lt 20 ] && ! grep -qE '"finished": *true|"returnValue": *false' $RUN.log; do sleep 1; I=$((I+1)); got && THERE=$((THERE+1)); done
    kill $L 2>/dev/null; got || sleep 5
  fi
  if got; then
    sh $PACK/install.sh $(cat $ROOT/state/parts) && [ "$(cat $ROOT/VERSION)" = "$WANT" ] && sh $ROOT/install.sh status | grep -q '^menu: on' && SAY=$5 && END=done
  else say "update to $WANT: $(tail -n 1 $RUN.log)" >> $LAST; fi
  # Who had taken the app off the home screen does not get it back
  [ $END = done ] && [ -z "$HAD" ] && luna-send -w 25000 -n 1 luna://com.webos.appInstallService/dev/remove '{"id":"io.github.lucianogert.quickmenu"}' >/dev/null 2>&1
  luna-send -w 3000 -n 1 luna://com.webos.notification/createToast "{\"sourceId\":\"io.github.lucianogert.quickmenu\",\"message\":\"Quick Menu: $SAY\"}"
  echo $END > $RUN.end; rm -f $RUN.pid; exit 0
fi
# Older TVs: LG's menu is part of the system there and not an app, so it is not replaced. The menu is added next to it: see webos5/.
if [ ! -d $LGMENU ] && [ -d /usr/lib/qt5/qml/QuickSettings ] && [ -f "$HERE/webos5/install.sh" ]; then
  case "$1" in
    page|button|measure) ;;   # the same on every TV, further down
    ''|on|menu|panel|all|no-glasshouse)
      logged "webos5/install.sh $*" sh "$HERE/webos5/install.sh" "$@" ;;
    *) exec sh "$HERE/webos5/install.sh" "$@" ;;
  esac
fi
case "$1" in
  boot)   # from the start-up hook, in the background. First what an input needs before it starts
    back
    want splash && sh $ROOT/tweaks/splash.sh on >/dev/null 2>&1; want banner && sh $ROOT/tweaks/banner.sh >/dev/null 2>&1
    want splash && node $ROOT/tools/inputs.js boot >/dev/null 2>&1 &   # devices the menu has recognised since
    for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
      luna-send -w 3000 -n 1 luna://com.webos.applicationManager/getAppInfo '{"id":"com.webos.app.quicksettings"}' 2>/dev/null | grep -q '"returnValue": *true' && break; sleep 3
    done
    apply; tail -n 200 $LOG > $LOG.new && mv $LOG.new $LOG ;;
  watch)   # as long as the TV is on, from its start or from the installation. A newer one takes over from the one before
    echo $$ > $ROOT/state/watch
    # Names typed in Glasshouse belong in the menu as well.
    names() {
      [ -f $G/home.json ] || return 0; N=$(md5sum < $G/home.json); [ "$N" = "$SEEN" ] && return 0; SEEN=$N
      [ "$(node $ROOT/tools/inputs.js names 2>/dev/null)" = changed ] && want menu && sh $ROOT/quick-menu.sh reload >/dev/null 2>&1; return 0
    }
    names
    while sleep 60; [ -f $ROOT/state/parts ] && [ "$(cat $ROOT/state/watch)" = $$ ]; do
      names
    done ;;
  button) node $ROOT/tools/button.js take ;;
  page)
    HOW=$2; set -- "$2" $(cat $ROOT/state/page 2>/dev/null)   # what is asked, address, process
    [ -n "$3" ] && grep -q alone.js /proc/$3/cmdline 2>/dev/null && { [ "$1" = off ] || { echo "$2"; exit 0; }; kill $3; }
    rm -f $ROOT/state/page; [ "$1" = off ] && exit 0
    [ -d $ROOT/state ] && [ -f $ROOT/app/config.js ] || { echo "not installed"; exit 1; }
    (setsid node $ROOT/logo-page/alone.js $HOW </dev/null > $ROOT/state/page 2>/dev/null &)
    for i in 1 2 3 4 5 6 7 8; do [ -s $ROOT/state/page ] && break; sleep 1; done
    sed 's/ [0-9]*$//' $ROOT/state/page ;;
  measure)   # asked by the menu, with its last openings in base64: writes the log, and says where a phone can get it
    [ -d $ROOT/state ] || { echo "not installed"; exit 1; }
    { report; node "$HERE/tools/measure.js" "$2"; } > $ROOT/state/measure.txt 2>&1
    sh "$0" page off; sh "$0" page | sed 's#/?k=#/log?k=#' ;;
  status)
    [ -f $ROOT/state/parts ] || { echo "not installed"; exit 0; }
    echo "version: $(cat $ROOT/VERSION)"; echo "parts: $(tr '\n' ' ' < $ROOT/state/parts)"; echo "menu: $(sh $ROOT/quick-menu.sh status)"; node $ROOT/tools/button.js; tail -n 5 $LOG ;;
  remove)
    [ -d $ROOT ] || { echo "not installed"; exit 0; }
    glasshouse "$HERE"; sh $ROOT/tweaks/splash.sh off; sh $ROOT/tweaks/banner.sh off; echo "menu: $(sh $ROOT/quick-menu.sh off)"
    rm -f $HOOK $ROOT/state/parts
    echo "Removed. $ROOT is no longer used, it still has your logos. Restart the TV before deleting it." ;;
  *)
    [ -n "$LOGGED" ] || { export LOGGED=1; logged "install.sh $*" sh "$0" "$@"; }
    PARTS=; GONE=; for a in "$@"; do case $a in
        all|no-glasshouse) PARTS="menu splash banner" ;;
        menu|splash|banner) PARTS="$PARTS $a" ;;
        home|alone) GONE=1 ;;   # parts of the versions up to 1.5.2, an update from there still names them
        *) sed -n '2,15s/^# \{0,1\}//p' "$0"; exit 1 ;; esac; done
    [ -n "$PARTS" ] || { [ -z "$GONE" ] || { echo "the Glasshouse Home design is no longer part of this"; exit 1; }; PARTS=menu; }
    [ -s "$HERE/app/index.html" ] && [ -s "$HERE/quick-menu.sh" ] || { echo "the project is incomplete, download it again"; exit 1; }
    [ -d $LGMENU ] || { echo "not possible on this TV yet: LG's quick menu is not an app here, so there is nothing to replace"; exit 1; }
    mkdir -p $ROOT/state $ROOT/splash; back
    if [ "$HERE" != $ROOT ]; then
      # Everything is copied before anything in use is touched. Your logos (app/mine) stay.
      mkdir -p $ROOT/new $ROOT/app/mine && cp -R "$HERE/app" "$HERE/logo-page" "$HERE/tools" "$HERE/tweaks" "$HERE/splash/presets" "$HERE/quick-menu.sh" "$HERE/install.sh" "$HERE/LICENSE" $ROOT/new/ &&
        mkdir -p $ROOT/new/app/mine && cp -R $ROOT/app/mine/. $ROOT/new/app/mine/ && sync || { back; echo "copy failed, is the TV's storage full?"; exit 1; }
      grep -q " $LGMENU " /proc/mounts && sh "$HERE/quick-menu.sh" off >/dev/null
      cp -R $ROOT/app/mine/. $ROOT/new/app/mine/   # what was changed in the menu during the copy above
      mkdir $ROOT/old; mv $ROOT/app $ROOT/glasshouse $ROOT/logo-page $ROOT/tools $ROOT/tweaks $ROOT/splash/presets $ROOT/old/ 2>/dev/null
      mv $ROOT/new/presets $ROOT/splash/ && mv $ROOT/new/* $ROOT/ && sync || { back; [ -f $ROOT/state/parts ] && apply; echo "the new version could not be put in place"; exit 1; }
      tidy; rm -f $ROOT/state/seen; cp "$HERE/VERSION" $ROOT/
    fi
    mkdir -p $ROOT/app/mine; chmod -R a+rX $ROOT/app $ROOT/splash
    echo $PARTS | tr ' ' '\n' > $ROOT/state/parts
    if which node >/dev/null 2>&1; then node $ROOT/tools/tv-logos.js; node $ROOT/tools/inputs.js; else echo "no node on this TV: words instead of logos"; fi
    want splash || sh $ROOT/tweaks/splash.sh off >/dev/null; want banner || sh $ROOT/tweaks/banner.sh off >/dev/null
    want menu || sh $ROOT/quick-menu.sh off >/dev/null
    mkdir -p "$(dirname $HOOK)"   # a TV not restarted since it was rooted does not have it yet
    printf '#!/bin/sh\n# webOS Quick Menu. Undo: sh %s/install.sh remove\n(setsid sh %s/install.sh boot </dev/null >/dev/null 2>&1 &)\n' $ROOT $ROOT > $HOOK; chmod 755 $HOOK
    apply; kept
    echo "Your logos: sh $ROOT/install.sh page"
    ! want menu || echo "Updates: in the menu itself, the gear > Info > Check for updates"
    node $ROOT/tools/button.js 2>/dev/null; true ;;
esac

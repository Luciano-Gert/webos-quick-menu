#!/bin/sh
# A black screen with the device's logo when changing inputs, mounted over LG's grey one. usage: splash.sh on|off
D=$(cd "$(dirname "$0")/.." && pwd)/splash
each() { for i in 1 2 3 4; do for x in astc png; do src=$D/HDMI-${i}_splash.$x; dst=/usr/palm/applications/com.webos.app.hdmi$i/assets/HDMI-${i}_splash.$x; $1; done; done; }
mounted() { grep -q " $dst " /proc/mounts; }
off() { while mounted; do umount "$dst" || break; done; }
# Only where LG's picture has the same format and size (the first 16 bytes of an .astc say so).
on() {
  [ -f "$src" ] && [ -f "$dst" ] && ! mounted || return
  [ $x = png ] || [ "$(head -c 16 "$src" | md5sum)" = "$(head -c 16 "$dst" | md5sum)" ] || { echo "HDMI $i: other format, left alone"; return; }
  mount --bind "$src" "$dst" || echo "HDMI $i: $x not mounted"
}
count() { mounted && n=$((n+1)); }
case "$1" in off) each off; echo "splash off" ;; on) each on; n=0; each count; [ $n -gt 0 ] || { echo "splash off: none of the pictures could be mounted"; exit 1; }; echo "splash on" ;; *) echo "usage: $0 on|off"; exit 1 ;; esac

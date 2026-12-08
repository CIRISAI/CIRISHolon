#!/bin/bash
# BREAK-RANK-ONE-1 after D7a at N = 1 (on the dose law): D7a at N = 8, 64, 256, 512, then D7b at all five N, each a scheduler job
# (nice 19, 4 threads); every run's branch line printed. usage: d7rest.sh <br1ref binary> <data dir> <log dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); BR="$1"; D="$2"; L="$3"; mkdir -p "$L"
for x in D7a:8 D7a:64 D7a:256 D7a:512 D7b:1 D7b:8 D7b:64 D7b:256 D7b:512; do
  nm="${x%%:*}_N${x##*:}"; n="${x##*:}"
  ~/.local/bin/grace-sched run --owner holon --kind "c131 $nm" --peak 4 --priority low --timeout 86400 --wait 86400 -- nice -n 19 "$HERE/run.sh" d7 "$BR" "$D" "$nm" "$n" > "$L/$nm.txt" 2>&1
  grep -E "^BRANCH|^misses|REFUSED|RED" "$L/$nm.txt" | sed "s/^/$nm: /"
done

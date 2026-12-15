#!/bin/bash
# NU-DOSE-1: the gates in the stake's order, each a scheduler job on the processor (nice 19); a red gate or a plant not
# convicted stops the run before the next stage and no staked read is taken. Then the read.
# usage: run.sh <log dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; mkdir -p "$LOG"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$HERE/kernel/certified.wasm" 6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
chk "$HERE/kernel/fork.wasm" "$(cat "$HERE/kernel/FORK_SHA256")"
chk "$HERE/kernel/plant_fork.wasm" "$(cat "$HERE/kernel/PLANT_SHA256")"
chk "$HERE/nudose1.mjs" "$(cat "$HERE/HOST_SHA256")"
for st in fork replay ref cpt mode zero range read; do
  ~/.local/bin/grace-sched run --owner holon --kind "c118 nu-dose1 $st" --peak 2 --priority low --timeout 7200 --wait 86400 -- \
    nice -n 19 node "$HERE/nudose1.mjs" "$st" "$HERE/kernel" > "$LOG/$st.txt" 2>&1
  rc=$?
  grep -v '^grace-sched' "$LOG/$st.txt"
  if [ "$st" != read ]; then
    [ $rc -eq 0 ] && grep -q "GREEN; plant CONVICTED" "$LOG/$st.txt" || { echo "STOP at $st (rc $rc)"; exit 1; }
  else
    [ $rc -eq 0 ] || { echo "READ failed (rc $rc)"; exit 1; }
  fi
done
echo "DONE"

#!/bin/bash
# NU-DOSE-1 amendment 8 (NU_DOSE1_AMEND8.md): the stake's gates rerun in order (each a scheduler job),
# then stage amend8 twice, in order, compared byte for byte.
# usage: run5.sh <log dir> <timeout seconds per read stage>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; TO="${2:-3600}"; mkdir -p "$LOG"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$HERE/kernel/certified.wasm" 6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
chk "$HERE/kernel/fork.wasm" "$(cat "$HERE/kernel/FORK_SHA256")"
chk "$HERE/kernel/plant_fork.wasm" "$(cat "$HERE/kernel/PLANT_SHA256")"
chk "$HERE/nudose1.mjs" "$(cat "$HERE/HOST_SHA256")"
job() { ~/.local/bin/grace-sched run --owner holon --kind "c118 nu-dose1 a8 $1" --peak 2 --priority low --timeout "$2" --wait 86400 -- \
    nice -n 19 node "$HERE/nudose1.mjs" "$1" "$HERE/kernel" > "$LOG/$1.txt" 2>&1; }
for st in fork replay ref cpt mode zero range; do
  job "$st" 7200; rc=$?
  grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] && grep -q "GREEN; plant CONVICTED" "$LOG/$st.txt" || { echo "BRANCH: NOT-READ (gate $st, rc $rc)"; echo "FAILED"; exit 1; }
done
job2() { ~/.local/bin/grace-sched run --owner holon --kind "c118 nu-dose1 a8 amend8 read $1" --peak 2 --priority low --timeout "$TO" --wait 86400 -- \
    nice -n 19 node "$HERE/nudose1.mjs" amend8 "$HERE/kernel" > "$LOG/amend8_$1.txt" 2>&1; }
job2 1; rc1=$?; job2 2; rc2=$?
grep -v '^grace-sched' "$LOG/amend8_1.txt"
if cmp <(grep -v '^grace-sched' "$LOG/amend8_1.txt") <(grep -v '^grace-sched' "$LOG/amend8_2.txt"); then echo "read twice: the two reads equal byte for byte"; else echo "BRANCH: NOT-READ (the two reads differ)"; echo "FAILED"; exit 1; fi
[ $rc1 -eq 0 ] && [ $rc2 -eq 0 ] || { echo "FAILED (amend8 rc $rc1 $rc2)"; exit 1; }
echo "DONE"

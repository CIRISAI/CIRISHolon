#!/bin/bash
# NU-DOSE-1 amendment 5 (NU_DOSE1_AMEND5.md, frozen 82aaf723): the stake's gates rerun in order (each a scheduler job),
# then stage one (the ladder) and stage two (the octave), each one job; stage two's ladder is compared with stage one's.
# usage: run5.sh <log dir> <timeout seconds per read stage>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; TO="${2:-3600}"; mkdir -p "$LOG"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$HERE/kernel/certified.wasm" 6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
chk "$HERE/kernel/fork.wasm" "$(cat "$HERE/kernel/FORK_SHA256")"
chk "$HERE/kernel/plant_fork.wasm" "$(cat "$HERE/kernel/PLANT_SHA256")"
chk "$HERE/nudose1.mjs" "$(cat "$HERE/HOST_SHA256")"
job() { ~/.local/bin/grace-sched run --owner holon --kind "c118 nu-dose1 a5 $1" --peak 2 --priority low --timeout "$2" --wait 86400 -- \
    nice -n 19 node "$HERE/nudose1.mjs" "$1" "$HERE/kernel" > "$LOG/$1.txt" 2>&1; }
for st in fork replay ref cpt mode zero range; do
  job "$st" 7200; rc=$?
  grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] && grep -q "GREEN; plant CONVICTED" "$LOG/$st.txt" || { echo "BRANCH: NOT-READ (gate $st, rc $rc)"; echo "FAILED"; exit 1; }
done
job amend5a "$TO"; rc=$?; grep -v '^grace-sched' "$LOG/amend5a.txt"
[ $rc -eq 0 ] || { echo "FAILED (amend5a rc $rc)"; exit 1; }
if grep -q "^BRANCH:" "$LOG/amend5a.txt"; then echo "DONE"; exit 0; fi
job amend5b "$TO"; rc=$?; grep -v '^grace-sched' "$LOG/amend5b.txt"
cmp <(grep '^  rung' "$LOG/amend5a.txt") <(grep '^  rung' "$LOG/amend5b.txt") && echo "ladder replay: stage two's ladder equals stage one's byte for byte" || { echo "BRANCH: NOT-READ (ladder replay differs)"; echo "FAILED"; exit 1; }
[ $rc -eq 0 ] || { echo "FAILED (amend5b rc $rc)"; exit 1; }
echo "DONE"

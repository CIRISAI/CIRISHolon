#!/bin/bash
# KEPT-READ-1: the gates in order, each a scheduler job; a red gate stops the run (NOT-READ).
# usage: run_gates.sh <log dir> <referee binary> <scratch dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; REF="$2"; S="$3"; mkdir -p "$LOG" "$S"
NU="$HERE/../nu_dose1_run"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$HERE/kernel/certified.wasm" 6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
chk "$HERE/kr1.mjs" "$(cat "$HERE/HOST_SHA256")"
sha256sum "$HERE/kernel/fork.wasm" "$HERE/kernel/plant_read.wasm" "$HERE/kr1.mjs" "$REF"
job() { ~/.local/bin/grace-sched run --owner holon --kind "c118 kept-read1 $1" --peak 2 --priority low --timeout 3600 --wait 86400 -- \
    nice -n 19 "${@:2}" > "$LOG/$1.txt" 2>&1; }
for st in nu_fork nu_ref; do
  job "$st" node "$NU/nudose1.mjs" "${st#nu_}" "$NU/kernel"; rc=$?
  grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] && grep -q "GREEN; plant CONVICTED" "$LOG/$st.txt" || { echo "BRANCH: NOT-READ (gate $st, rc $rc)"; echo FAILED; exit 1; }
done
for st in fork beat series kept mix fresh replay mode range zero; do
  job "$st" node "$HERE/kr1.mjs" "$st" "$HERE/kernel" "$REF" "$S"; rc=$?
  grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] || { echo "BRANCH: NOT-READ (gate $st, rc $rc)"; echo FAILED; exit 1; }
done
echo GATES-DONE

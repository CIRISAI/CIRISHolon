#!/bin/bash
# HOP-READ-1: the gates in order, each a scheduler job; a red gate stops the run (NOT-READ). Then the read, twice.
# usage: run_gates.sh <log dir> <referee binary> <scratch dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; REF="$2"; S="$3"; mkdir -p "$LOG" "$S"
NU="$HERE/../nu_dose1_run"; KD="$HERE/../kept_read1/kernel"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$HERE/hr1.mjs" "$(cat "$HERE/HOST_SHA256")"
sha256sum "$KD/fork.wasm" "$HERE/hr1.mjs" "$REF"
job() { ~/.local/bin/grace-sched run --owner holon --kind "c118 hop-read1 $1" --peak 2 --priority low --timeout 3600 --wait 86400 -- \
    nice -n 19 "${@:2}" > "$LOG/$1.txt" 2>&1; }
for st in nu_fork nu_ref; do
  job "$st" node "$NU/nudose1.mjs" "${st#nu_}" "$NU/kernel"; rc=$?
  grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] && grep -q "GREEN; plant CONVICTED" "$LOG/$st.txt" || { echo "BRANCH: NOT-READ (gate $st, rc $rc)"; echo FAILED; exit 1; }
done
for st in hfork bit hop hseries hplace reset hmix replayk1 hmode hrange hzero; do
  job "$st" node "$HERE/hr1.mjs" "$st" "$KD" "$REF" "$S"; rc=$?
  grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] || { echo "BRANCH: NOT-READ (gate $st, rc $rc)"; echo FAILED; exit 1; }
done
echo GATES-DONE
for i in 1 2; do job "hread_$i" node "$HERE/hr1.mjs" hread "$KD" "$REF" "$S"; echo "hread $i rc=$?"; done
if cmp <(grep -v '^grace-sched' "$LOG/hread_1.txt") <(grep -v '^grace-sched' "$LOG/hread_2.txt"); then echo "read twice: byte-equal"; else echo "BRANCH: NOT-READ (the two reads differ)"; fi
grep -v '^grace-sched' "$LOG/hread_1.txt"
echo DONE

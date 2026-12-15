#!/bin/bash
# KEPT-READ-1 amendment 2: every gate stage rerun on the new host, G-PLACE (place2), then read twice; the replay gate
# G-REPLAY-K compares the new reads with logs/read_1.txt and the series log (without its G-PLACE lines) with logs/series.txt.
# usage: run_a2.sh <log dir> <referee binary> <scratch dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; REF="$2"; S="$3"; mkdir -p "$LOG" "$S"; OLD="$HERE/logs"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$HERE/kr1.mjs" "$(cat "$HERE/HOST_SHA256")"
echo "host before amendment 2: $(cat "$HERE/HOST_SHA256_A0")"; sha256sum "$HERE/kernel/fork.wasm" "$HERE/kr1.mjs" "$REF"
job() { ~/.local/bin/grace-sched run --owner holon --kind "c118 kept-read1 a2 $1" --peak 2 --priority low --timeout 3600 --wait 86400 -- \
    nice -n 19 node "$HERE/kr1.mjs" "$1" "$HERE/kernel" "$REF" "$S" > "$LOG/$2.txt" 2>&1; }
for st in bit fork beat series place2 kept mix fresh replay mode range zero; do
  job "$st" "$st"; rc=$?; grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] || { echo "BRANCH: NOT-READ (gate $st, rc $rc)"; echo FAILED; exit 1; }
done
job read read_1; job read read_2
strip() { grep -v '^grace-sched' "$1"; }
r=0
cmp <(strip "$LOG/read_1.txt") <(strip "$LOG/read_2.txt") || r=1
cmp <(strip "$LOG/read_1.txt") <(strip "$OLD/read_1.txt") || r=1
cmp <(strip "$LOG/series.txt" | grep -v 'G-PLACE') <(strip "$OLD/series.txt" | grep -v 'G-PLACE') || r=1
[ $r -eq 0 ] && echo "G-REPLAY-K: the two new reads equal each other and the recorded read byte for byte; the series log equal without its G-PLACE lines" || echo "G-REPLAY-K: DIFFERS; BRANCH: NOT-READ"
strip "$LOG/read_1.txt"
echo DONE

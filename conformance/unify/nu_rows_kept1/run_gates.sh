#!/bin/bash
# NU-ROWS-KEPT-1: every gate that comes before the reads, one at a time under nice -n 19. No staked read is taken here.
# A red gate stops its line, S or T (section 5); G-TABLE stops both. <log dir>/lines.txt carries each line's state and
# <log dir>/sha256.txt the instrument's, for run_read.sh.
# usage: run_gates.sh <log dir> <kr1ref> <nrk1ref> <scratch dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; RT="$2"; RS="$3"; S="$4"; mkdir -p "$LOG" "$S"
rm -f "${LOG:?}/lines.txt"
( cd "$HERE" && sha256sum -c --quiet HOST_SHA256 ) && ( cd "$HERE/kernel" && sha256sum -c --quiet SHA256SUMS ) || { echo "REFUSED: the host or a kernel is not the committed one"; exit 2; }
shas() { ( cd "$HERE" && sha256sum nrk1.mjs ../kept_read1/kernel/fork.wasm kernel/rows.wasm ); echo "$(sha256sum < "$RT" | cut -d' ' -f1)  kr1ref"; echo "$(sha256sum < "$RS" | cut -d' ' -f1)  nrk1ref"; }
shas | tee "$LOG/sha256.txt"
LS=GREEN; LT=GREEN
gate() { # <line: S | T | B> <stage> [axis]
  nice -n 19 node "$HERE/nrk1.mjs" "$2" "${3:-colour}" "$RT" "$RS" "$S" > "$LOG/$2.txt" 2>&1; local rc=$?
  cat "$LOG/$2.txt"
  if [ $rc -ne 0 ] || ! grep -q "GREEN; plant CONVICTED" "$LOG/$2.txt"; then
    echo "RED: gate $2, rc $rc"
    [ "$1" = S ] || LT=NOT-READ
    [ "$1" = T ] || LS=NOT-READ
  fi
}
gate B table
gate T tfork; gate T hreplay line
for g in axis turn hop hseries hplace reset hmix hmode hzero; do gate T "$g"; done
for g in rfork rbit rbeat rone rfirst rmode; do gate S "$g"; done
printf 'LINE S %s\nLINE T %s\n' "$LS" "$LT" | tee "$LOG/lines.txt"
echo "GATES-DONE; G-FAST and G-BAR are taken with the read"
[ "$LS$LT" = GREENGREEN ]

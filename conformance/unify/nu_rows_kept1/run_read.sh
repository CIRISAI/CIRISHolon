#!/bin/bash
# NU-ROWS-KEPT-1: the staked read, twice, in order, compared byte for byte. ON THE RESEARCH LEAD'S WORD ONLY.
# It wants run_gates.sh's log directory: the same instrument, and each line's state. A stopped line is not read.
# usage: run_read.sh <log dir> <kr1ref> <nrk1ref> <scratch dir> STAKED-READ
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; RT="$2"; RS="$3"; S="$4"
[ "${5:-}" = STAKED-READ ] || { echo "REFUSED: the read is taken on the research lead's word"; exit 2; }
[ -f "$LOG/lines.txt" ] || { echo "REFUSED: no gates in $LOG"; exit 2; }
shas() { ( cd "$HERE" && sha256sum nrk1.mjs ../kept_read1/kernel/fork.wasm kernel/rows.wasm ); echo "$(sha256sum < "$RT" | cut -d' ' -f1)  kr1ref"; echo "$(sha256sum < "$RS" | cut -d' ' -f1)  nrk1ref"; }
cmp <(shas) "$LOG/sha256.txt" || { echo "REFUSED: the instrument is not the one the gates ran"; exit 2; }
STOP=(); for l in S T; do grep -qx "LINE $l GREEN" "$LOG/lines.txt" || STOP+=("stop-$l"); done
for i in 1 2; do
  nice -n 19 node "$HERE/nrk1.mjs" read colour "$RT" "$RS" "$S" STAKED-READ ${STOP[@]+"${STOP[@]}"} > "$LOG/read_$i.txt" 2>&1; echo "read $i rc=$?"
done
if cmp "$LOG/read_1.txt" "$LOG/read_2.txt"; then echo "read twice: byte-equal"; cat "$LOG/read_1.txt"; else echo "BRANCH: every line NOT-READ (the two reads differ)"; exit 1; fi
echo DONE

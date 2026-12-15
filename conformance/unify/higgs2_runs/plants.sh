#!/bin/bash
# HIGGS-2 plants: each in gates mode; one log per plant; a marker line at the end.
set -u
B=/home/emoore/CIRISHolon/.claude/target-higgs/release/examples/higgs2
D="$(cd "$(dirname "$0")" && pwd)"
for p in P-EQ9 P-RGE-G P-RGE-L P-BENCH P-SBOT P-RK P-FN P-FN2 P-K P-EPS P-E8 P-CUT P-ROOTPIN P-SCANPIN P-RUN P-ITER P-ERR; do
  nice -n 19 "$B" gates --plant "$p" > "$D/PLANT_$p.txt" 2>&1
done
echo "PLANTS DONE" > "$D/PLANTS.status"

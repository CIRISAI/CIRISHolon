#!/bin/bash
# SPLIT-SPECTRUM-2 plants, each in gates mode, one log each, a marker at the end.
set -u
B=/home/emoore/CIRISHolon/.claude/target-higgs/release/examples/split_spectrum2
D="$(cd "$(dirname "$0")" && pwd)"
for p in P-SPLIT1 P-EREPLAY P-ROOT P-BEW P-BTWIN P-BMU P-SIGN P-QB P-BSTEP P-H2 P-CUT; do
  nice -n 19 "$B" gates --plant "$p" > "$D/PLANT_$p.txt" 2>&1
done
echo "PLANTS DONE" > "$D/PLANTS.status"

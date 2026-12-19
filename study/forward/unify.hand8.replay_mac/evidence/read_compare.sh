#!/bin/bash
# The reader on the Mac's lines, every section of the card's record (the read and its four plants), and the diff
# against the card's record (READ_F<f>_pass1.txt) from its first "## " line on.
# usage: read_compare.sh <form> <pass tag> <delta_f> <e_f>
set -u
F="$1"; P="$2"; DF="$3"; EF="$4"
R=/Users/macmini/hand8-recert-runs; D="$R/f$F"
W=/Users/macmini/CIRISHolon-wt/hand8-recert
RD="$R/target/release/examples/hand6_read"
L=("$D/main_$P.txt" "$D/np_$P.txt" "$D/npp_$P.txt" "$D/b34_$P.txt" "$D/half_$P.txt")
OUT="$R/READ_F${F}_$P.txt"
{
  echo "## the read (hand6_read read main np npp b34 half --delta-f $DF --e-f $EF)"
  "$RD" read "${L[@]}" --delta-f "$DF" --e-f "$EF"; echo "exit $?"
  for pl in --plant-zero-consts --plant-p6 --plant-p9 --plant-z5c; do
    echo "## the reader's plant $pl"
    "$RD" read "${L[@]}" --delta-f "$DF" --e-f "$EF" "$pl"; echo "exit $?"
  done
} > "$OUT" 2>&1
CARD="$W/conformance/unify/hand8_runs/READ_F${F}_pass1.txt"
if diff <(sed -n '/^## /,$p' "$CARD") "$OUT" > "$OUT.diff"; then
  echo "F$F $P: the reader's record equals the card's, every line of all five sections ($(wc -l < "$OUT") lines)"
else
  echo "F$F $P: the reader's record DIFFERS from the card's ($(wc -l < "$OUT.diff") diff lines, $OUT.diff)"
fi

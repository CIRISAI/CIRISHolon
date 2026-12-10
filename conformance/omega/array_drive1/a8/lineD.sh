#!/bin/bash
# ARRAY-DRIVE-1 amendment 8, line D: the echo. D0 (three SYNC captures an arm), the medians and settings, then DIAL.
cd ~/.local/share/holon/array_drive1/a8
E="${ARRAY_DRIVE1_BINDIR:?set ARRAY_DRIVE1_BINDIR to the directory holding the aw2 binaries}"/aw2-e
t() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
for arm in e100 e200; do
  for r in 1 2 3; do echo "### D0 $arm capture $r (card $(t) C before)"; timeout 180 $E run $arm z sync 45 0 d0_${arm}_$r | grep -E '^arm |^G-|^SUM'; done
  $E d0 $arm d0_${arm}_1.evw d0_${arm}_2.evw d0_${arm}_3.evw $arm.med | tee d0_$arm.txt
  read q50 q90 q99 <<< "$(grep "^D0 arm $arm:" d0_$arm.txt | sed -E 's/.*Q50 ([0-9]+) Q90 ([0-9]+) Q99 ([0-9]+).*/\1 \2 \3/')"
  for x in $(printf "%s\n" $q99 $q90 $q50 0 | awk '!s[$0]++'); do for ax in z x; do
    for r in 1 2 3; do echo "### DIAL $arm $ax excess>$x capture $r (card $(t) C before)"; timeout 240 $E run $arm $ax dial 45 0 dial_${arm}_${ax}_${x}_$r $arm.med $x | grep -E '^arm |^G-|^SUM|^READ back'; done
    echo "### OVERLAP $arm $ax excess>$x"; $E overlap dial_${arm}_${ax}_${x}_1.evf dial_${arm}_${ax}_${x}_2.evf dial_${arm}_${ax}_${x}_3.evf
  done; done
done

#!/bin/bash
# ARRAY-DRIVE-1 amendment 7, step 5: the DIAL captures. Six arms, two axes, each arm's settings from D0, three captures.
cd ~/.local/share/holon/array_drive1/dial
B="${ARRAY_WALK2_BIN:?set ARRAY_WALK2_BIN to the array-walk2 binary}"
t() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
for arm in c0 s n w f b; do
  read q50 q90 q99 <<< "$(grep "^D0 arm $arm:" step4.log | sed -E 's/.*Q50 ([0-9]+) Q90 ([0-9]+) Q99 ([0-9]+).*/\1 \2 \3/')"
  for x in $(printf "%s\n" $q99 $q90 $q50 0 | awk '!s[$0]++'); do for ax in z x; do
    for r in 1 2 3; do echo "### DIAL $arm $ax excess>$x capture $r (card $(t) C before)"; timeout 180 $B run $arm $ax dial 45 0 dial_${arm}_${ax}_${x}_$r $arm.med $x; done
    echo "### OVERLAP $arm $ax excess>$x"; $B overlap dial_${arm}_${ax}_${x}_1.evf dial_${arm}_${ax}_${x}_2.evf dial_${arm}_${ax}_${x}_3.evf
  done; done
done

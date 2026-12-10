#!/bin/bash
# ARRAY-DRIVE-1 amendment 7, step 4: D0, three SYNC captures an arm, then the medians and the settings.
cd ~/.local/share/holon/array_drive1/dial
B="${ARRAY_WALK2_BIN:?set ARRAY_WALK2_BIN to the array-walk2 binary}"
t() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
for arm in c0 s n w f b; do
  for r in 1 2 3; do echo "### D0 $arm capture $r (card $(t) C before)"; timeout 120 $B run $arm z sync 45 0 d0_${arm}_$r | grep -E '^arm |^G-D-|^SUM'; done
  $B d0 $arm d0_${arm}_1.evw d0_${arm}_2.evw d0_${arm}_3.evw $arm.med
done

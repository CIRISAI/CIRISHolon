#!/bin/bash
# ARRAY-DRIVE-1 amendment 8, line C: nothing driven and k8m2 at five sizes of position, taken in turn, five times.
cd ~/.local/share/holon/array_drive1/a8
t() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
for r in 1 2 3 4 5; do for c in 4 8 16 32 64; do for arm in c0 k8m2; do
  echo "### C $c $arm round $r (card $(t) C before)"; timeout 240 "${ARRAY_DRIVE1_BINDIR:?set ARRAY_DRIVE1_BINDIR to the directory holding the aw2 binaries}"/aw2-c$c run $arm z sync 45 0 c_${c}_${arm}_$r | grep -E '^arm |^G-D-|^SUM'; done; done; done

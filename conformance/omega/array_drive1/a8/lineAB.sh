#!/bin/bash
# ARRAY-DRIVE-1 amendment 8, lines A and B: fifteen arms in SYNC, taken in turn, five times.
cd ~/.local/share/holon/array_drive1/a8
B="${ARRAY_DRIVE1_BINDIR:?set ARRAY_DRIVE1_BINDIR to the directory holding the aw2 binaries}"/aw2-c16
t() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
for r in 1 2 3 4 5; do for arm in c0 k8m2 k16m2 k24m2 k28m2 k30m2 k31m2 k32m2 k33m2 k34m2 k36m2 k36m3 k36m4 k8m3 k8m4; do
  echo "### AB $arm round $r (card $(t) C before)"; timeout 180 $B run $arm z sync 45 0 ab_${arm}_$r | grep -E '^arm |^G-D-|^SUM|^cycles'; done; done

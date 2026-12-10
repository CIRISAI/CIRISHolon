#!/bin/bash
# ARRAY-DRIVE-1 amendment 7, step 3: SYNC in every arm, G-D-SPEC (iii), the plants. One hold of the device lock.
cd ~/.local/share/holon/array_drive1/dial
B="${ARRAY_WALK2_BIN:?set ARRAY_WALK2_BIN to the array-walk2 binary}"
t() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
run() { echo "### $* (card $(t) C before)"; timeout 120 $B run "$@"; echo "rc=$? (card $(t) C after)"; }
for arm in c0 s n w f b; do run $arm z sync 45 0 sync_$arm; done
for arm in c0 s n w f b; do for ax in z x; do run $arm $ax script 45 0 spec3_${arm}_$ax tenth 31; done; done
run c0 x script 0 0 hand hand 0
run c0 z sync 45 1 p1; run c0 z sync 45 2 p2; run c0 z sync 45 3 p3; run c0 z sync 45 4 p4
run c0 z script 45 5 p5 every 1; run c0 z script 45 6 p6 every 1; run c0 z script 45 8 p8 every 1
run s x script 45 5 p5s every 1

#!/bin/bash
# ARRAY-DRIVE-1 amendment 8, step 3: the new build's first check (amendment 7's six arms in SYNC), the scripted check
# against the referee in the new arms, the echo in SYNC, and the plants. One hold of the device lock.
cd ~/.local/share/holon/array_drive1/a8
D="${ARRAY_DRIVE1_BINDIR:?set ARRAY_DRIVE1_BINDIR to the directory holding the aw2 binaries}"; B=$D/aw2-c16; E=$D/aw2-e
t() { nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader; }
run() { bin=$1; shift; echo "### $* (card $(t) C before)"; timeout 180 $bin run "$@"; echo "rc=$? (card $(t) C after)"; }
for arm in c0 s n w f b; do run $B $arm z sync 45 0 sync_$arm; done
for arm in k8m3 k8m4 k36m2 k36m4; do for ax in z x; do run $B $arm $ax script 45 0 spec3_${arm}_$ax tenth 31; done; done
for ax in z x; do run $E e200 $ax script 45 0 spec3_e200_$ax tenth 31; done
run $E e200 z sync 45 0 sync_e200; run $E e100 z sync 45 0 sync_e100
run $B k36m4 z sync 45 1 p1; run $B k36m4 z sync 45 2 p2; run $B k36m4 z sync 45 3 p3; run $B k36m4 z sync 45 10 p10
run $E e200 z sync 45 11 p11

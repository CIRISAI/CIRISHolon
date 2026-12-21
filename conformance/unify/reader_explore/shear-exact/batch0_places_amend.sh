#!/bin/bash
# SPEC_READER Amendment 1 rerun: the out/ records that batch1.sh and batch2.sh do not make.
# Their arguments are read from out/RUNLOG.txt (N, L, T, mode, samples, seed, theta, box); each was
# checked to reproduce its banked JSON byte for byte (seconds aside) on the pre-amendment kernel
# (on_N2_L4_enum, on_N2_L6_enum, off_N2_L6_enum, free_N1_L4, free_N1_L4_fullbox, on_N2_L4_fullbox_enum).
# One heavy run at a time, nice 19, one worker thread.
cd "$(dirname "$0")"
run() { local out=$1; shift; timeout 118 nice -n 19 node shear.mjs "$@" > out_places_amend/$out.json 2> out_places_amend/$out.log; echo "$out exit=$? $(date +%T)"; }
for L in 4 6 8; do run free_N1_L$L corr 1 $L 12 enum 1 1; done
run free_N1_L4_fullbox corr 1 4 6 enum 1 1 1 0 full
run off_N2_L6_enum corr 2 6 12 enum 1 1 1 0
for L in 4 6 8; do run on_N2_L${L}_enum corr 2 $L 12 enum 1 1; done
run on_N2_L4_fullbox_enum corr 2 4 6 enum 1 1 1 0.1308996938995747 full
echo BATCH0 DONE

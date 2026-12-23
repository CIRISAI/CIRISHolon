#!/bin/bash
# One heavy run at a time, nice 19, at most 2 worker threads.
cd "$(dirname "$0")"
run() { local out=$1; shift; timeout 118 nice -n 19 node shear.mjs "$@" > out_places_amend/$out.json 2> out_places_amend/$out.log; echo "$out exit=$? $(date +%T)"; }
for L in 10 12 16; do run free_N1_L$L corr 1 $L 12 enum 1 1; done
run on_N2_L8_phase   corr 2 8 12 phase 64 11
run on_N2_L10_phase  corr 2 10 12 phase 64 12
run on_N2_L12_phase  corr 2 12 12 phase 64 13
run on_N3_L4_enum    corr 3 4 12 enum 1 1
run on_N3_L6_phase   corr 3 6 12 phase 32 21
run echo_N2_L4_enum  echo 2 4 1,2,3,4,6,8,12 enum 1 1
run echo_N2_L6_enum  echo 2 6 1,2,3,4,6,8,12 enum 1 1
run echo_N2_L8_enum  echo 2 8 1,2,4,8,12 enum 1 1
run echo_N2_L12_phase echo 2 12 1,2,4,8 phase 16 31
run echo_N3_L6_phase echo 3 6 1,2,4,8 phase 8 32
run on_N4_L4_phase   corr 4 4 12 phase 64 41
run on_N3_L8_phase   corr 3 8 8 phase 6 22 2
run echo_N2_L16_phase echo 2 16 1,2,4 phase 8 33 2
echo BATCH1 DONE

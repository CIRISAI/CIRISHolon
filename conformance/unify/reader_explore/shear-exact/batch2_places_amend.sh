#!/bin/bash
cd "$(dirname "$0")"
until grep -q "BATCH1 DONE" out_places_amend/batch1.progress; do sleep 3; done
run() { local out=$1; shift; timeout 118 nice -n 19 node shear.mjs "$@" > out_places_amend/$out.json 2> out_places_amend/$out.log; echo "$out exit=$? $(date +%T)"; }
run echo_N2_L10_phase echo 2 10 1,2,4,8 phase 16 35
run echo_N3_L4_phase  echo 3 4 1,2,4,8 phase 64 36
run echo_N2_L20_phase echo 2 20 1,2,4 phase 4 34 2
run on_N4_L6_phase    corr 4 6 6 phase 3 42 2
run echo_N3_L8_phase  echo 3 8 1,2,4 phase 3 37 2
echo BATCH2 DONE

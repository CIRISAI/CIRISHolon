#!/bin/sh
# SPEC_L2_AMEND3's lane runs on P (GPU-native layout). usage: lane_l2j.sh lj1 | lj2c | lj4 | lj7 | jp15 | jp6 <wasm>
# Records go to ../l2j_runs (LJ*) and ../l2_runs/L2G3_l2j*_P_L<k>.json (read by gatel2_record.mjs).
set -eu
cd "$(dirname "$0")"
BIN=${BIN:-build_native/l2gpu}; R=../l2j_runs; L=../l2_runs
run() { L2GPU_BIN=$BIN node l2gpu_run.mjs "$@" > /dev/null; }
case $1 in
  lj1)
    run 0 0 0 2 --seed 4321 --out $R/LJ1_lane_P_L2.json --parts $R/lane_parts_P_L2.bin
    run 0 0 0 9 --rule 9,10,0.125,10,9,10,5,2 --seed 4321 --out $R/LJ1_lane_P_rule9.json --parts $R/lane_parts_P_rule9.bin;;
  jp15)
    BIN=build_gp4/l2gpu run 0 0 0 2 --seed 4321 --out $R/JP15_lane_P_L2.json --parts $R/JP15_lane_parts_P_L2.bin;;
  lj2c)
    for k in "2 9,5,0.5,5,9,5" "3 12,6,0.25,6,12,6" "4 15,6,0.25,6,15,6"; do
      set -- $k
      run 0 0 0 $1 --rule $2,6,0 --seed 4321 --out $L/L2G3_l2jrule2_P_L$1.json
      run 0 0 0 $1 --prerule 9,10,0.125,10,9,10,5,2 --seed 4321 --out $L/L2G3_l2j_P_L$1.json
    done;;
  jp6)
    run 0 0 0 2 --prerule 9,10,0.125,10,9,10,5,2 --wasm "$2" --seed 4321 --out $R/JP6_lane_P_L2_level_after_fac2.json;;
  lj4)
    run 0 0 0 9 --rule 9,5,0.25,6,15,6,6,0 --seed 4321 --out $R/LJ4_arm_coarse.json
    run 0 0 0 9 --rule 9,5,0.125,8,15,8,6,0 --seed 4321 --out $R/LJ4_arm_refined.json
    run 0 0 0 12 --rule 12,8,0.25,6,12,6,6,0 --seed 4321 --out $R/LJ4_arm_dir8.json
    for m in 9 12 15 18; do node calrun.mjs 0 0 0 $m,6,0.25,6,$m,6,6,0 --bin $BIN --out $R/LJ4_cal_m$m.json > /dev/null; done;;
  lj7)
    for m in 15 18; do node calrun.mjs 0 0 0 $m,10,0.125,10,$m,10,5,2 --bin $BIN --out $R/LJ7_lane_cal_m$m.json > /dev/null; done;;
esac
echo "lane_l2j $1 done"

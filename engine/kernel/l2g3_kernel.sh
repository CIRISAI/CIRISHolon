#!/bin/sh
# L2G3's kernel rows (SPEC_L2 section 9): P at levels 2, 3, 4 and d6, d7, d9 at level 2, as their census names.
cd "$(dirname "$0")"
T=${L2_WORKERS:-12}
for row in "0 0 0 2 P_L2" "0 8 0 2 d6_L2" "0 20 0 2 d7_L2" "0 85 0 2 d9_L2" "0 0 0 3 P_L3" "0 0 0 4 P_L4"; do
  set -- $row
  [ -s l2_runs/L2G3_kernel_$5.json ] && continue
  node l2run.mjs $1 $2 $3 $4 --threads $T > l2_runs/L2G3_kernel_$5.json.tmp && mv l2_runs/L2G3_kernel_$5.json.tmp l2_runs/L2G3_kernel_$5.json
  echo "$5 done"
done

#!/usr/bin/env bash
# step 2's referee plants: each built with TS_PLANT into its own target dir, then the gate it must turn red
set -u
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
T=${TS_TGT:?set TS_TGT to the target dir holding tables/}
for pp in "TP9 a" "TP10 a" "TP21 b"; do
  set -- $pp
  D=${TS_PLANT_TGT:?set TS_PLANT_TGT to a separate target dir}
  TS_PLANT=$1 RUSTC_WRAPPER= CARGO_TARGET_DIR=$D CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref --example gatets_ref || { echo "PLANT $1 BUILD FAILED"; continue; }
  $D/release/examples/gatets_ref $T/tables $2 > $T/plant_$1.log 2>&1; rc=$?
  echo "PLANT $1 part $2 rc=$rc"; grep -E "plant:|differ|DIFFER|GREEN|RED" $T/plant_$1.log | grep -v ", 0 differ" | head -8
done

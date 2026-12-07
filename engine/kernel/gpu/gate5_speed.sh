#!/bin/sh
# L2G5-GPU (SPEC_L2_AMEND1 section 5), one scheduler job: on P and on d9 at level 2, the instrument's single-thread time
# a point on L2G2(b)'s 4096 points (gatel2_ref time, taskset -c $CORE, at least ten seconds, as l2g5.sh times it), then
# the GPU kernel over the full level-2 point set end to end (l2gpu_run.mjs: the fold search, every point, the per-direction
# partials, the host's combination; with L2G7's audit; the run is also the GPU's L2G3 row). The GPU must be otherwise
# idle for the whole run: nvidia-smi is sampled every second and every compute process seen is logged.
# usage: CORE=5 REF=<gatel2_ref> SEED=<s> gate5_speed.sh [bin]
cd "$(dirname "$0")"
REF=${REF:?REF}; CORE=${CORE:-5}; SEED=${SEED:-20261207}
BIN=${1:-$PWD/build/l2gpu}
O=../l2_runs
~/.local/bin/grace-sched status > $O/L2G5GPU_status_start.txt 2>&1
for w in "P Cc00o0 0" "d9 Cc55o0 85"; do
  set -- $w
  if [ -n "$(nvidia-smi --query-compute-apps=pid --format=csv,noheader)" ]; then echo "GPU busy before $1: resubmit"; exit 75; fi
  taskset -c $CORE $REF time $2 10 > $O/L2G5GPU_$1_instrument.log 2>/dev/null
  ( while :; do nvidia-smi --query-compute-apps=pid,process_name --format=csv,noheader; sleep 1; done ) > $O/L2G5GPU_$1_smi.log 2>&1 &
  SMI=$!
  L2GPU_BIN=$BIN node l2gpu_run.mjs 0 $3 0 2 --seed $SEED --bin $BIN --out $O/L2G3_gpu_$1_L2.json > /dev/null
  kill $SMI
done
~/.local/bin/grace-sched status > $O/L2G5GPU_status_end.txt 2>&1
node gate5_read.mjs

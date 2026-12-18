#!/bin/sh
# L2G5 (SPEC_L2 section 9): single thread, the kernel and the instrument alternated five times on one core (taskset -c $CORE),
# on L2G2(b)'s 4096 points of P and of d9, each pass at least ten seconds. Writes l2_runs/L2G5_<world>_{kernel,instrument}.log.
# usage: CORE=5 REF=<path to gatel2_ref> l2g5.sh
cd "$(dirname "$0")"
CORE=${CORE:-5}
for w in "Cc00o0 0 0 0" "Cc55o0 0 85 0"; do
  set -- $w
  pts=l2_runs/points_$1.txt
  [ -s $pts ] || $REF points $1 $pts
  : > l2_runs/L2G5_$1_kernel.log; : > l2_runs/L2G5_$1_instrument.log
  for i in 1 2 3 4 5; do
    taskset -c $CORE $REF time $1 10 >> l2_runs/L2G5_$1_instrument.log 2>/dev/null
    taskset -c $CORE node benchl2.mjs $2 $3 $4 $pts 10 >> l2_runs/L2G5_$1_kernel.log
  done
done
~/.local/bin/grace-sched status > l2_runs/L2G5_status_end.txt 2>&1

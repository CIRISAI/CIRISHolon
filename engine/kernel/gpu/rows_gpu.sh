#!/bin/sh
# The GPU's L2G3 rows (SPEC_L2 section 9: the lane makes all nine), each its own scheduler job (one slice: the whole
# row), with L2G7's audit; skips a row already on disk. Then L2G6 (integrals) and the record gate.
# usage: rows_gpu.sh [row ...]   rows: P_L2 d6_L2 d7_L2 d9_L2 P_L3 P_L4 d6_L3 d7_L3 d9_L3
cd "$(dirname "$0")"
O=../l2_runs
for row in ${*:-P_L2 d6_L2 d7_L2 d9_L2 P_L3 P_L4 d6_L3 d7_L3 d9_L3}; do
  [ -s $O/L2G3_gpu_$row.json ] && continue
  w=${row%_L*}; L=${row#*_L}
  case $w in P) m=0;; d6) m=8;; d7) m=20;; d9) m=85;; esac
  while :; do
    ~/.local/bin/grace-sched run --owner holon --kind "l2gpu L2G3 $w L$L slice 0" --peak 0.5 --priority low --timeout 7200 --wait 86400 -- \
      node l2gpu_run.mjs 0 $m 0 $L --seed $(date +%s) --out $O/L2G3_gpu_$row.json.tmp > /dev/null
    rc=$?
    [ $rc -eq 75 ] && { sleep 60; continue; }
    break
  done
  [ $rc -eq 0 ] && mv $O/L2G3_gpu_$row.json.tmp $O/L2G3_gpu_$row.json && echo "$row done"
done

#!/bin/bash
# From engine/kernel: bash water_runs/past/run.sh K, K from 1 to 8: this machine's four shares of thirty-two, one
# process each, some 1.8 GB a process. Each appends to water_runs/past/runs/past_<a>of32.jsonl
K=${1:?the number of this machine, 1 to 8}; D=water_runs/past; mkdir -p $D/runs
for s in 1 2 3 4; do a=$((4 * (K - 1) + s))
  nohup nice -n 5 node $D/threes.mjs $D/list.json $D/runs/past_${a}of32.jsonl $a/32 c > $D/runs/past_$a.log 2>&1 &
done
echo "four shares run, $((4 * (K - 1) + 1)) to $((4 * K)) of 32"

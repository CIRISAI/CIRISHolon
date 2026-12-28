#!/bin/bash
# From engine/kernel: bash water_runs/past/second.sh K OF: this machine's four shares of 4 times OF, K from 1 to OF.
# Each appends to water_runs/past/seconds/second_<a>of<b>.jsonl and goes on where it stood
K=${1:?the number of this machine}; OF=${2:?of how many}; D=water_runs/past; mkdir -p $D/seconds
for s in 1 2 3 4; do a=$((4 * (K - 1) + s)); b=$((4 * OF))
  nohup nice -n 5 node $D/seconds.mjs $D/second.json $D/seconds/second_${a}of$b.jsonl $a/$b > $D/seconds/second_$a.log 2>&1 &
done
echo "four shares run, $((4 * (K - 1) + 1)) to $((4 * K)) of $((4 * OF))"

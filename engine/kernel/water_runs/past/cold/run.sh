#!/bin/bash
# Fresh triples of the final law's liquid at 260 K, two volumes a draw, solved to second order by the kernel
# (kernel_s4l.wasm). From engine/kernel: bash water_runs/past/cold/run.sh K: list K, 1 to 4, in four processes.
# Each appends to water_runs/past/cold/solves/cold_<K>_<share>.jsonl and goes on where it stood
K=${1:?the number of the list}; D=water_runs/past; mkdir -p $D/cold/solves
for s in 1 2 3 4; do
  nohup nice -n 5 node $D/seconds.mjs $D/cold/cold_$K.json $D/cold/solves/cold_${K}_$s.jsonl $s/4 \
    > $D/cold/solves/cold_${K}_$s.log 2>&1 &
done
echo "list $K runs in four shares"

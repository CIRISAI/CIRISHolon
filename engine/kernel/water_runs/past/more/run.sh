#!/bin/bash
# Fresh triples of the liquid at 300 K (lists 1 to 8) and of ice at 240 K (lists ice1 to ice6), two volumes a draw,
# solved to second order by the kernel (kernel_s4l.wasm).
# From engine/kernel: bash water_runs/past/more/run.sh K: this machine's list, in four processes.
# Each appends to water_runs/past/more/solves/third_<K>_<share>.jsonl and goes on where it stood
K=${1:?the number of the list}; D=water_runs/past; mkdir -p $D/more/solves
for s in 1 2 3 4; do
  nohup nice -n 5 node $D/seconds.mjs $D/more/third_$K.json $D/more/solves/third_${K}_$s.jsonl $s/4 \
    > $D/more/solves/third_${K}_$s.log 2>&1 &
done
echo "list $K runs in four shares"

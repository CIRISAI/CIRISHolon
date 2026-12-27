#!/bin/bash
# one box after another through the queue: NAME RHO0 SEED
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces
for j in "zero_0 0.96 0" "mid_0 1.04 0" "hi_0 1.08 0" "zero_2 0.96 2" "mid_2 1.04 2" "hi_2 1.08 2"; do
  set -- $j
  /tmp/claude-0/s/584917408965/scratchpad/bin/slot node $D/box.mjs $2 $1 $3 10 8 >> $D/boxes.log 2>&1
done
echo "chain A ended $(date -u +%H:%M:%S)" >> $D/boxes.log

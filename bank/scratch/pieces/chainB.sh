#!/bin/bash
# one box after another through the queue: NAME RHO0 SEED
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces
for j in "hi_1 1.08 1" "zero_1 0.96 1" "mid_1 1.04 1" "hi_3 1.08 3" "zero_3 0.96 3" "mid_3 1.04 3"; do
  set -- $j
  /tmp/claude-0/s/584917408965/scratchpad/bin/slot node $D/box.mjs $2 $1 $3 10 8 >> $D/boxes.log 2>&1
done
echo "chain B ended $(date -u +%H:%M:%S)" >> $D/boxes.log

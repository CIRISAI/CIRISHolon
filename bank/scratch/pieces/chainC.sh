#!/bin/bash
# a second batch, one box after another through the queue, 20 ps kept each: NAME RHO0 SEED
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces
for j in "zero_4 0.96 4" "hi_4 1.08 4" "mid_4 1.04 4" "zero_5 0.96 5" "hi_5 1.08 5" "mid_5 1.04 5"; do
  set -- $j
  /tmp/claude-0/s/584917408965/scratchpad/bin/slot node $D/box.mjs $2 $1 $3 20 8 >> $D/boxes.log 2>&1
done
echo "chain C ended $(date -u +%H:%M:%S)" >> $D/boxes.log

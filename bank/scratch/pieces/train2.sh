#!/bin/bash
# after the second batch of boxes: the forming's doubt on the boxes not heard, then the arms' words on the six new boxes; one job at a time
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces; Q=/tmp/claude-0/s/584917408965/scratchpad/bin/slot
until grep -q "chain C ended" $D/boxes.log 2>/dev/null; do sleep 15; done
$Q node $D/doubt.mjs > $D/doubt2.log 2>&1
$Q bash $D/arms_job.sh arms2 40 zero_4 hi_4 mid_4 zero_5 hi_5 mid_5 > $D/arms2.log 2>&1
echo "train2 ended $(date -u +%H:%M:%S)" >> $D/train.log

#!/bin/bash
# one job of the queue: the arms' words on the six boxes of the second batch, then the forming's doubt on the boxes not yet heard
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces
bash $D/arms_job.sh arms2 40 zero_4 hi_4 mid_4 zero_5 hi_5 mid_5 > $D/arms2.log 2>&1
node $D/doubt.mjs > $D/doubt2.log 2>&1
echo "train2 ended $(date -u +%H:%M:%S)" >> $D/train.log

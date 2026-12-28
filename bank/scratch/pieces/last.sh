#!/bin/bash
# One job of the queue, one thread: (1) the arms answering all at once on 1,440 waters of the inner 150, the two end sets, the places
# as they stand; (2) the arms' words on the six boxes of the second batch; (3) the forming's doubt on the boxes not yet heard;
# (4) late.sh: the readings again and a last section of REPORT.md.
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces; PY=/tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python
A=0,5,7,12,14,19; B=2,8,14,20,26,32
echo "last started $(date -u +%H:%M:%S)" >> $D/train.log
$PY -B $D/four_mid.py Ci0 31 20 zero_0:$A hi_0:$A zero_1:$A hi_1:$A zero_2:$A hi_2:$A zero_3:$A hi_3:$A zero_4:$B hi_4:$B zero_5:$B hi_5:$B > $D/four_Ci0.log 2>&1
echo "four Ci0 ended $(date -u +%H:%M:%S)" >> $D/train.log
bash $D/arms_job.sh arms2 40 zero_4 hi_4 mid_4 zero_5 hi_5 mid_5 > $D/arms2.log 2>&1
echo "arms2 ended $(date -u +%H:%M:%S)" >> $D/train.log
node $D/doubt.mjs > $D/doubt2.log 2>&1
echo "doubt ended $(date -u +%H:%M:%S)" >> $D/train.log
bash $D/late.sh > $D/late.log 2>&1
echo "last ended $(date -u +%H:%M:%S)" >> $D/train.log

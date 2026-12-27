#!/bin/bash
# after the forming's doubt: the arms' words on the twelve boxes, then the arms answering all at once on 720 waters; one job at a time
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces; Q=/tmp/claude-0/s/584917408965/scratchpad/bin/slot; PY=/tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python
until grep -q "boxes heard under" $D/doubt.log 2>/dev/null; do sleep 15; done
$Q bash $D/arms_job.sh arms 20 zero_0 zero_1 zero_2 zero_3 mid_0 mid_1 mid_2 mid_3 hi_0 hi_1 hi_2 hi_3 > $D/arms.log 2>&1
$Q $PY -B $D/four_mid.py A 11 20 zero_0:3,10,17 zero_1:3,10,17 zero_2:3,10,17 zero_3:3,10,17 mid_0:3,10,17 mid_1:3,10,17 > $D/four_A.log 2>&1
$Q $PY -B $D/four_mid.py B 12 20 mid_2:3,10,17 mid_3:3,10,17 hi_0:3,10,17 hi_1:3,10,17 hi_2:3,10,17 hi_3:3,10,17 > $D/four_B.log 2>&1
echo "train1 ended $(date -u +%H:%M:%S)" >> $D/train.log

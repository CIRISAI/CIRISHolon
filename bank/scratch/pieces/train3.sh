#!/bin/bash
# more waters for the arms answering all at once, the places as they stand alone: 1,440 waters a job, one job at a time
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces; Q=/tmp/claude-0/s/584917408965/scratchpad/bin/slot; PY=/tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python
$Q $PY -B $D/four_mid.py C0 21 20 zero_0:1,6,12,18 zero_1:1,6,12,18 zero_2:1,6,12,18 zero_3:1,6,12,18 mid_0:1,6,12,18 mid_1:1,6,12,18 mid_2:1,6,12,18 mid_3:1,6,12,18 hi_0:1,6,12,18 hi_1:1,6,12,18 hi_2:1,6,12,18 hi_3:1,6,12,18 zero_4:2,12,22,32 hi_4:2,12,22,32 mid_4:2,12,22,32 zero_5:2,12,22,32 hi_5:2,12,22,32 mid_5:2,12,22,32 > $D/four_C0.log 2>&1
echo "four C0 ended $(date -u +%H:%M:%S)" >> $D/train.log
$Q $PY -B $D/four_mid.py D0 22 20 zero_0:0,8,14,19 zero_1:0,8,14,19 zero_2:0,8,14,19 zero_3:0,8,14,19 mid_0:0,8,14,19 mid_1:0,8,14,19 mid_2:0,8,14,19 mid_3:0,8,14,19 hi_0:0,8,14,19 hi_1:0,8,14,19 hi_2:0,8,14,19 hi_3:0,8,14,19 zero_4:7,17,27,37 hi_4:7,17,27,37 mid_4:7,17,27,37 zero_5:7,17,27,37 hi_5:7,17,27,37 mid_5:7,17,27,37 > $D/four_D0.log 2>&1
echo "train3 ended $(date -u +%H:%M:%S)" >> $D/train.log

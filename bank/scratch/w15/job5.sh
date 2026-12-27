#!/bin/bash
# one slot, in turn: the planted faults; the whole gate a first time; the arms on the kept frames
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel
E=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/electrons
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
echo "== plants $(date -u +%H:%M:%S)"
cd $K && node plants4i.mjs > $W/logs/plants.log 2>&1
echo "PLANTS DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/plants.log)"
echo "== the whole gate, a first time $(date -u +%H:%M:%S)"
cd $K && node gate4i.mjs --parts --workers 1 --runs $W/runs > $W/logs/gate_first.log 2>&1
echo "GATE DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/gate_first.log)"
echo "== arms on the frames $(date -u +%H:%M:%S)"
cd $W/copy && node $W/copy/arms.mjs $W/copy/arms_frames.jsonl $E/box_zero.json:zero $E/box_hi.json:hi \
  /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_1.json:slab1 /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_2.json:slab2 /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_3.json:slab3 \
  /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_4.json:slab4 /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_5.json:slab5 /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_6.json:slab6 \
  /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_7.json:slab7 /tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out/fr_q7_8.json:slab8 > $W/logs/arms.log 2>&1
echo "ARMS DONE $(date -u +%H:%M:%S) $(wc -l < $W/copy/arms_frames.jsonl) frames"

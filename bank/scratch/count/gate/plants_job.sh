#!/bin/bash
# the planted faults, one module at a time: without the walks, and with them where the gate's walks are kept whole
S=/tmp/claude-0/s/584917408965/scratchpad; W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count; K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_count/engine/kernel
export PATH=$S/bin:$PATH; cd $K || exit 1
echo "$(date -u +%H:%M:%S) the plants begin"
node plants5c.mjs --one > $W/gate/plants.txt 2>&1
echo "$(date -u +%H:%M:%S) the plants ended $?"
if grep -q '^S5c kernel gates: ' $W/gate/gate_walk.txt 2>/dev/null; then
  node plants5c.mjs --one --walks $W/fold7 $W/gate/heard.json > $W/gate/plants_walks.txt 2>&1
  echo "$(date -u +%H:%M:%S) the plants with the walks ended $?"
else echo "the gate's walks are not whole: the plants with the walks are not run"; fi

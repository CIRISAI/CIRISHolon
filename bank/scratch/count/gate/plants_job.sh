#!/bin/bash
# FS3's own next step, for G2 missed its bar on 60 ps: the gate with walks of 120 ps a step. Then the planted faults,
# one module at a time: without the walks, and with the walks that stand whole and green
S=/tmp/claude-0/s/584917408965/scratchpad; W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count; K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_count/engine/kernel
export PATH=$S/bin:$PATH; cd $K || exit 1
echo "$(date -u +%H:%M:%S) the gate with 120 ps a step begins"
node gate5c.mjs --walk $W/count7c.wasm --heard $W/gate/heard120.json --ps 120 --no-cost > $W/gate/gate_walk120.txt 2>&1
echo "$(date -u +%H:%M:%S) the gate with 120 ps a step ended $?"
echo "$(date -u +%H:%M:%S) the plants begin"
node plants5c.mjs --one > $W/gate/plants.txt 2>&1
echo "$(date -u +%H:%M:%S) the plants ended $?"
if grep -q '^S5c kernel gates: 6/6' $W/gate/gate_walk120.txt 2>/dev/null; then
  node plants5c.mjs --one --walks $W/fold7 $W/gate/heard120.json --ps 120 > $W/gate/plants_walks.txt 2>&1
  echo "$(date -u +%H:%M:%S) the plants with the walks of 120 ps ended $?"
else echo "the gate with the walks of 120 ps is not green: the plants with the walks are not run"; fi

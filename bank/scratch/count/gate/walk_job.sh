#!/bin/bash
# the gate with its walks on law 7's module with S5c's count, the walks' sums kept; then steam's and ice's rows
# heard again
S=/tmp/claude-0/s/584917408965/scratchpad; W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count; K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_count/engine/kernel
export PATH=$S/bin:$PATH; cd $K || exit 1
echo "$(date -u +%H:%M:%S) the gate begins"
node gate5c.mjs --walk $W/count7c.wasm --heard $W/gate/heard.json --no-cost > $W/gate/gate_walk.txt 2>&1
echo "$(date -u +%H:%M:%S) the gate ended $?"
for u in W1:0.03 R2:5:0; do
  $W/rehear/unit.sh $u > $W/rehear/log/${u//:/_}.log 2>&1
  echo "$(date -u +%H:%M:%S) $u ended $?"
done
$W/gate/plants_job.sh
$W/rehear/feeder.sh
echo "$(date -u +%H:%M:%S) the job ended"

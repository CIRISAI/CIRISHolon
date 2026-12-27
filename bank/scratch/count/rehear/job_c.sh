#!/bin/bash
# the hot fluid's units and two of ice's sides heard again, then the planted faults, one module at a time
S=/tmp/claude-0/s/584917408965/scratchpad; W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count; K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_count/engine/kernel
export PATH=$S/bin:$PATH; cd $K || exit 1
for u in "$@"; do
  $W/rehear/unit.sh $u > $W/rehear/log/${u//:/_}.log 2>&1
  echo "$(date -u +%H:%M:%S) $u ended $?"
done

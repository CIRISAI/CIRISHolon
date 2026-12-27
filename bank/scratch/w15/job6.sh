#!/bin/bash
# the second half of the 600 pairs
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
echo "== pairs 2/2 $(date -u +%H:%M:%S)"
node $K/run4i.mjs pairs 2/2 --places $W/places/liquid600.json --runs $W/runs > $W/logs/pairs_2of2.log 2>&1
echo "PAIRS 2/2 DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/pairs_2of2.log)"

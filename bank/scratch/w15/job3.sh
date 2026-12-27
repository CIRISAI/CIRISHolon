#!/bin/bash
# print the other scripts on the referee
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
for s in beside pair refuse bond; do
  /tmp/claude-0/s/584917408965/scratchpad/target_b_w15/release/examples/pin4i --print $s
  echo PRINT $s DONE $(date -u +%H:%M:%S)
done

#!/bin/bash
# build the pin writer, then print the water script on the referee
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
$W/cargo.sh build --release -j 2 -p holon-kernel-ref --example pin4i 2>&1 | grep -v "^warning\|^ *|\|^ *= \|^ *-->\|^$\|^ *[0-9]* |" | tail -40
echo BUILD DONE $(date -u +%H:%M:%S)
/tmp/claude-0/s/584917408965/scratchpad/target_b_w15/release/examples/pin4i --print water
echo PRINT DONE $(date -u +%H:%M:%S)

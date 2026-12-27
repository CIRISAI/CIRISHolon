#!/bin/bash
# the table and the pins of S4i by the referee, then the pins' own test
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
T=/tmp/claude-0/s/584917408965/scratchpad/target_b_w15
$W/cargo.sh build --release -j 2 -p holon-kernel-ref --example pin4i 2>&1 | grep -E "^error|Finished|warning: unused" | tail -5
$T/release/examples/pin4i
echo PINS WRITTEN $(date -u +%H:%M:%S)
$W/cargo.sh test --release -j 2 -p holon-kernel-ref --test kernel4i_ref -- --nocapture --test-threads 1 2>&1 | grep -E "^test |test result|numbers in|off|panicked|another" | tail -40
echo TESTS DONE $(date -u +%H:%M:%S)

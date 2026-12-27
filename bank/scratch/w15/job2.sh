#!/bin/bash
# the referee's own tests of S4i, but the pins'
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
$W/cargo.sh test --release -j 2 -p holon-kernel-ref --test kernel4i_ref -- --nocapture --test-threads 1 i0_the_fourth i2_ i0_no_set 2>&1 | grep -v "^warning\|^ *|\|^ *= \|^ *-->\|^$\|^ *[0-9]* |\|^help\|^note\|^\.\.\.\|^[0-9]* [-+]" | tail -60
echo TESTS DONE $(date -u +%H:%M:%S)

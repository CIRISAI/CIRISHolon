#!/bin/bash
# the referee: its build, the pins, its test, then the kernel against the pins
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/kept
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
"$D"/cargo_kept.sh build --release -j 1 -p holon-kernel-ref --example pin5g --test kernel5g_ref 2>&1 | grep -v "^warning: unused\|^   = note\|^  *|" | tail -80
[ "${PIPESTATUS[0]}" = 0 ] || { echo "BUILD FAILED"; exit 1; }
"$D"/cargo_kept.sh run --release -j 1 -p holon-kernel-ref --example pin5g 2>&1 | tail -30
[ "${PIPESTATUS[0]}" = 0 ] || { echo "PIN FAILED"; exit 1; }
"$D"/cargo_kept.sh test --release -j 1 -p holon-kernel-ref --test kernel5g_ref -- --nocapture --test-threads=1 2>&1 | tail -60
node "$D"/try/t0.mjs 2>&1 | tail -30
echo "job_ref ended"

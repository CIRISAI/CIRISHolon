#!/bin/bash
# the referee's own test and the pins, by cargo
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH CARGO_TARGET_DIR=/tmp/claude-0/s/584917408965/scratchpad/target_b_ring CARGO_PROFILE_RELEASE_DEBUG=0
cd /tmp/claude-0/s/584917408965/scratchpad/wt/b_ring/engine || exit 1
cargo run --release -j 2 -p holon-kernel-ref --example pin5i 2>&1 | tail -5
cargo test --release -j 2 -p holon-kernel-ref --test kernel5i_ref -- --nocapture --test-threads=1 2>&1 | tail -30
sha256sum kernel/pins5i.json

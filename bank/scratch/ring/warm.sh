#!/bin/bash
# warm the referee crate's build for line ring: an existing test compiled, not run
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
export CARGO_TARGET_DIR=/tmp/claude-0/s/584917408965/scratchpad/target_b_ring CARGO_PROFILE_RELEASE_DEBUG=0
cd /tmp/claude-0/s/584917408965/scratchpad/wt/b_ring/engine || exit 1
cargo test --release -j 2 -p holon-kernel-ref --test kernel5n_ref --no-run

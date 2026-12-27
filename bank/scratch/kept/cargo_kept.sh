#!/bin/bash
# cargo for the line kept: its own target folder, two jobs. usage: cargo_kept.sh ARGS...
export CARGO_TARGET_DIR=/tmp/claude-0/s/584917408965/scratchpad/target_b_kept CARGO_PROFILE_RELEASE_DEBUG=0
cd /tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine && exec cargo "$@"

#!/bin/bash
# cargo.sh ARGS...: cargo from the worktree's engine with this line's target folder
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
export CARGO_TARGET_DIR=/tmp/claude-0/s/584917408965/scratchpad/target_b_w15 CARGO_PROFILE_RELEASE_DEBUG=0
cd /tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine && exec cargo "$@"

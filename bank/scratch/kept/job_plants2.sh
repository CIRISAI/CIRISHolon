#!/bin/bash
# the planted faults, nine: the module with no fault, then each fault's module built and gated
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
cd /tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel && node plants5g.mjs
echo "job_plants2 ended, exit $?"

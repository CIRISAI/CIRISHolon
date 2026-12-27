#!/bin/bash
# the arms' words on every frame of the named boxes, with the push at still places: arms_job.sh OUT FRAMES BOX...
D=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces
out=$1; n=$2; shift 2
qs=$(seq -s, 0 $((n - 1)))
sp=""; [ "$out" = "arms" ] && sp="--spread"   # the push at still places is read on the first batch alone
for b in "$@"; do node $D/hear_arms.mjs $out $b $qs $sp; done
echo "arms job $out ended $(date -u +%H:%M:%S)"

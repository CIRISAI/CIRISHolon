#!/bin/bash
# the list twentytwo on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad; D=$S/tmp/draw3
for m in 1 2 3; do
  bash $S/tmp/machines/give15.sh $m twentytwo$m $S/tmp/machines/msg22.txt $D/triples_k1.json triples_k1.json $D/u4n_$m.json pairs4n/places.json \
    $D/host4n/run4n.mjs pairs4n/run4n.mjs $D/host4n/scripts4n.mjs pairs4n/scripts4n.mjs $D/host4n/scripts4l.mjs pairs4n/scripts4l.mjs \
    $D/host4n/run4b.mjs pairs4n/run4b.mjs $D/host4n/kernel_s4n.wasm pairs4n/kernel_s4n.wasm
done
echo given

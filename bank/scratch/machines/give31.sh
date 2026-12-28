#!/bin/bash
# the next space's solver, its places and the list thirtyone on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad; H=$S/tmp/draw3/host4h
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m thirtyone$m $S/tmp/machines/msg31.txt $S/tmp/machines/next31.sh next31.sh "$H/kernel_s4h.wasm" next/kernel_s4h.wasm "$H/run4h.mjs" next/run4h.mjs "$H/scripts4h.mjs" next/scripts4h.mjs "$H/scripts4l.mjs" next/scripts4l.mjs "$H/scripts4n.mjs" next/scripts4n.mjs "$H/run4b.mjs" next/run4b.mjs "$S/tmp/draw3/pairs_h.json" next/pairs_h.json "$S/tmp/draw3/moved_h.json" next/moved_h.json; done
echo given

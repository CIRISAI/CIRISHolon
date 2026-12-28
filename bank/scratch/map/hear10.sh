#!/bin/bash
# hear10.sh NAME...: a law of ten/ on the 32 slabs, its earlier reading moved aside
S=/tmp/claude-0/s/584917408965/scratchpad
for n in "$@"; do for p in ice240q liq300q; do o=$S/tmp/quiver/ten/hear_${p}_$n.jsonl; [ -e "$o" ] && mv "$o" "$o.old"; (cd $S/tmp/walks; nice -n 5 node hear.mjs $S/tmp/crowd/map/ten/$n.wasm $S/tmp/quiver/frames_$p.json 1/1 $o > /dev/null) & done; done; wait

#!/bin/bash
# the list twentyfive on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m twentyfive$m $S/tmp/machines/msg25.txt $S/tmp/draw3/triples_w_$m.json triples_w.json $S/tmp/arms1/laid1.mjs arms2/laid1.mjs $S/tmp/machines/next25.sh next25.sh; done
echo given

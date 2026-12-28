#!/bin/bash
# the list twentythree on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad; D=$S/tmp/draw3
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m twentythree$m $S/tmp/machines/msg23.txt $D/triples_m_$m.json triples_m.json $S/tmp/machines/next23.sh next23.sh; done
echo given

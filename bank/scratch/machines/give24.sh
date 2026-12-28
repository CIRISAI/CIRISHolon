#!/bin/bash
# the list twentyfour on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad; D=$S/tmp/arms1
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m twentyfour$m $S/tmp/machines/msg24.txt $D/arms1.mjs arms2/arms1.mjs $D/places_u.json arms2/places_u.json $S/tmp/machines/next24.sh next24.sh; done
echo given

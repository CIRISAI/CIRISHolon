#!/bin/bash
# the list twentynine on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m twentynine$m $S/tmp/machines/msg29.txt $S/tmp/machines/next29.sh next29.sh; done
echo given

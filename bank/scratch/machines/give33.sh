#!/bin/bash
# the list thirtythree on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad
for m in 1 2 3; do bash $S/tmp/machines/give16.sh $m thirtythree$m $S/tmp/machines/msg33.txt $S/tmp/machines/next33.sh next33.sh; done
echo given

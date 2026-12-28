#!/bin/bash
# the list twentysix on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m twentysix$m $S/tmp/machines/msg26.txt $S/tmp/machines/next26.sh next26.sh; done
echo given

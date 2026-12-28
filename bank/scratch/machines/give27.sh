#!/bin/bash
# the list twentyseven on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m twentyseven$m $S/tmp/machines/msg27.txt $S/tmp/machines/next27.sh next27.sh; done
echo given

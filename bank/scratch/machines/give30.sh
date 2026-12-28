#!/bin/bash
# the walk's new law and the list thirty on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad; B=$S/tmp/walks/b
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m thirty$m $S/tmp/machines/msg30.txt $S/tmp/machines/next30.sh next30.sh "$B/walk.mjs" walks/walk.mjs "$B/laws/map6.json" walks/laws/map6.json "$B/laws/n13_12.json" walks/laws/n13_12.json "$B/laws/d7sw.json" walks/laws/d7sw.json; done
echo given

#!/bin/bash
S=/tmp/claude-0/s/584917408965/scratchpad; M=$S/tmp/machines; G=$S/tmp/step/give/k; f=""; for x in $(ls $G); do f="$f $G/$x step/k/$x"; done
for m in 1 2 3; do bash $M/give16.sh $m thirtyeight$m $M/msg39.txt $M/next38.sh next38.sh $f; done

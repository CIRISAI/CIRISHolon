#!/bin/bash
# the walk's folder and the list twentyeight on each machine's branch
S=/tmp/claude-0/s/584917408965/scratchpad; B=$S/tmp/walks/b; P=()
while IFS= read -r f; do P+=("$B/$f" "walks/$f"); done < <(cd "$B" && find . -type f -not -path "./out/*" | sed 's|^\./||' | sort)
for m in 1 2 3; do bash $S/tmp/machines/give15.sh $m twentyeight$m $S/tmp/machines/msg28.txt $S/tmp/machines/next28.sh next28.sh "${P[@]}"; done
echo given

#!/usr/bin/env bash
# per fork: for each fragment, the i32 address globals >= 0x10000 and the page span they start in
for w in $(cat wts.txt) /home/emoore/CIRISHolon/.claude/wt-hand1d2/engine/kernel/h5; do
  n=$(basename $w); [ "$n" = h5 ] && { d=$w; n=h5; } || d=$w/engine/kernel/src
  for f in $d/*.wat; do
    grep -oE '\(global \$[A-Za-z0-9_]+ +i32 +\(i32\.const +(0x[0-9A-Fa-f]+|[0-9]+)\)\)' "$f" | sed -E 's/\(global \$([A-Za-z0-9_]+) +i32 +\(i32\.const +([0-9A-Fa-fx]+)\)\)/\1 \2/' | while read g v; do
      a=$((v)); [ $a -ge 65536 ] || continue; echo -e "$n\t$(basename $f)\t$g\t$a\t$((a>>16))"; done
  done
done

#!/bin/bash
# The warm line's face walks: the liquid's slab at 300 K, four slabs, 200 ps a walk, four at once. The push on the
# sides at every look of 0.05 ps from twins strained by 0.002; at every fifth look at 0.001 and 0.004 too.
# usage: bash face.sh classical|spread      (from engine/kernel)
mode="${1:?classical or spread}"
letter=fc; [ "$mode" = spread ] && letter=fs
here=water_runs/values/warm
for i in 1 2 3 4; do
  echo "${letter}300_${i} 300 200 $((9 + i)) --mode ${mode} --kind 1 --widths own --seed $((1000 + i))" \
    "--also 0.001,0.004 --out ${here}/walks"
done | xargs -P 4 -L 1 nice -n 19 node ${here}/face5g.mjs

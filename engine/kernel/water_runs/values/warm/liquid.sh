#!/bin/bash
# The warm line's liquid walks: baths of 320, 340 and 360 K, four slabs a bath, 100 ps a walk, four at once.
# usage: bash liquid.sh classical|spread      (from engine/kernel)
mode="${1:?classical or spread}"
letter=c; [ "$mode" = spread ] && letter=s
out=water_runs/values/warm/walks
for k in 320 340 360; do for i in 1 2 3 4; do
  echo "${letter}${k}_${i} ${k} 100 $((9 + i)) --mode ${mode} --kind 1 --widths own --seed $((1000 + i)) --out ${out}"
done; done | xargs -P 4 -L 1 nice -n 19 node walk5g.mjs

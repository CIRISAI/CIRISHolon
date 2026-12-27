#!/usr/bin/env bash
# Spread A's liquid slabs again (A6): walks of one hot start differ by the draws' seed alone, and the classical
# ones are then one walk. Slabs 2, 3 and 4 are walked from hot starts of 11, 12 and 13 ps. The walks of the one
# start are kept beside them: a/liquid_seed, a/liquid3_seed, a/liquid_twin.
# usage: bash water_runs/spread/queue_a2.sh    from engine/kernel, when queue_a.sh has ended
set -u
A=water_runs/spread/a
mkdir -p "$A/liquid_seed" "$A/liquid3_seed"
mv "$A"/liquid/sl300_[234].txt "$A/liquid_seed/"
mv "$A"/liquid3/sl300_2.txt "$A/liquid3_seed/"
L="--map map5g.json --widths own"
{
  for i in 2 3 4; do
    echo "cl300_$i 300 40 $((9 + i)) $L --mode classical --out $A/liquid"
    echo "sl300_$i 300 40 $((9 + i)) $L --kind 1 --out $A/liquid"
  done
  echo "sl300_2 300 40 11 $L --kind 2 --out $A/liquid3"
} | nice -n 19 xargs -P 4 -L 1 node walk5g.mjs

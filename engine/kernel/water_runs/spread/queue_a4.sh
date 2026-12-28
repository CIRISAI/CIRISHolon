#!/usr/bin/env bash
# Spread A's walks on edition 3b (a29303dc..., the four baths draw noise at 10 and 40 a ps): A11, the seeds'
# scatter on the control ice, then A6 and A4 on the published liquid.
# usage: bash water_runs/spread/queue_a4.sh    from engine/kernel
set -u
A=water_runs/spread/a
W="0.000908,0.02083,0.00776,0.01161"
{
  for i in 2 3 4; do
    for s in 220 223; do
      echo "sq240w${s}_$i 240 60 10 --ice --map map5g.json --widths $W --side ${s:0:2}.${s:2:1} --kind 1 --out $A/seeds3b"
    done
  done
  for i in 1 2 3 4; do
    echo "sl300_$i 300 40 $((9 + i)) --map map5g.json --widths own --kind 1 --out $A/liquid3b"
  done
  for i in 1 2; do
    echo "sl300_$i 300 40 $((9 + i)) --map map5g.json --widths own --kind 2 --out $A/liquid3b_three"
  done
} | nice -n 19 xargs -P 4 -L 1 node walk5g.mjs

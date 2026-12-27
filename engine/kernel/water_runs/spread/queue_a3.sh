#!/usr/bin/env bash
# Spread A's walks on the module's second edition (78735eee...): A9, the step on the control, and A6's four
# classical slabs again for their gap under their own widths.
# usage: bash water_runs/spread/queue_a3.sh    from engine/kernel
set -u
A=water_runs/spread/a
W="0.000908,0.02083,0.00776,0.01161"
I="--ice --map map5g.json --widths $W"
{
  for s in 220 223; do
    side="${s:0:2}.${s:2:1}"
    echo "sq240w${s}_1 240 30 10 $I --side $side --kind 1 --tau 1.25 --out $A/step125"
    echo "sq240w${s}_1 240 60 10 $I --side $side --kind 1 --tau 2.5 --out $A/step25"
  done
  for s in 220 223; do
    echo "sq240w${s}_1 240 60 10 $I --side ${s:0:2}.${s:2:1} --kind 2 --tau 2.5 --out $A/step25_three"
  done
  for i in 1 2 3 4; do
    echo "cl300_$i 300 40 $((9 + i)) --map map5g.json --widths own --mode classical --out $A/liquid_ed2"
  done
} | nice -n 19 xargs -P 4 -L 1 node walk5g.mjs

#!/usr/bin/env bash
# Spread A's long walks (notes/SPREADK.md, A3, A5, A6): four at once, one thread each, under nice -n 19.
# usage: bash water_runs/spread/queue_a.sh    from engine/kernel
set -u
A=water_runs/spread/a
W="0.000908,0.02083,0.00776,0.01161"
ICE="240 60 10 --ice --map map5g.json"
{
  for s in 220 219 221 223; do
    side="${s:0:2}.${s:2:1}"
    echo "sq240w${s}_1 $ICE --side $side --widths $W --kind 1 --out $A/coins"
    echo "sq240w${s}_1 $ICE --side $side --widths $W --kind 2 --out $A/three"
    echo "cq240w${s}_1 $ICE --side $side --widths $W --mode classical --out $A/coins"
  done
  for s in 220 223; do
    echo "sq240w${s}_1 $ICE --side ${s:0:2}.${s:2:1} --widths own --kind 1 --out $A/own"
  done
  for i in 1 2 3 4; do
    echo "sl300_$i 300 40 10 --map map5g.json --widths own --kind 1 --out $A/liquid"
    echo "cl300_$i 300 40 10 --map map5g.json --widths own --mode classical --out $A/liquid"
  done
  for i in 1 2; do
    echo "sl300_$i 300 40 10 --map map5g.json --widths own --kind 2 --out $A/liquid3"
  done
} | nice -n 19 xargs -P 4 -L 1 node walk5g.mjs

#!/bin/bash
# The part of law 7's quarter pass that falls to machine N: the clocks and the lattice, which are the same by bits on
# each machine, then the units of line N of units.txt, four at a time.
# usage: bash water_runs/sheet7/pass.sh N [SCALE]        from engine/kernel
n=$1; scale=${2:-0.25}; cd water_runs/sheet7/k || exit 1
node row5s.mjs pass --only "$(sed -n "${n}p" ../units.txt)" --out ../row --press ../press --places ../places5s.json \
  --wasm count7f.wasm --scale "$scale" --layings 2 --workers 4 --nice 0 --count > "../pass_$n.log" 2>&1
touch /tmp/passed7; tail -n 3 "../pass_$n.log"

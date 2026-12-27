#!/bin/bash
# The part of law 7's full pass that falls to machine N: the units of line N of units.txt, four at a time. The clocks
# and the lattice stand in row/. A unit whose file stands is passed over, so a pass that stopped is started again.
# usage: bash water_runs/sheet8/pass.sh N [SCALE]        from engine/kernel
n=$1; scale=${2:-1}; cd water_runs/sheet8/k || exit 1
node row5s.mjs pass --only "$(sed -n "${n}p" ../units.txt)" --out ../row --press ../press --places ../places5s.json \
  --fronts 260,275,290,305,320 --wasm count7.wasm --scale "$scale" --layings 2 --workers 4 --nice 0 --count \
  > "../pass_$n.log" 2>&1
tail -n 3 "../pass_$n.log"

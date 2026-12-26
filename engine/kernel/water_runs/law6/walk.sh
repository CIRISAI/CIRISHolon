#!/bin/bash
# one walk of law 6's water on a map with one part changed: bash water_runs/law6/walk.sh MAP HOT        from engine/kernel
here=water_runs/law6; m=$1; h=$2; mkdir -p "$here/maps" "$here/out"
export KDIR="$PWD/" OUT="$PWD/$here/out/"
case $m in
  base) f=$here/q6.json;;
  rigid) f=$here/q6n.json;;
  *) f=$here/maps/$m.json
     if [ ! -s "$f" ]; then t=$here/maps/t_${m}_$h; node "$here/vary.mjs" "$here/q6.json" "$here/q6n.json" "$t" "$m" && mv "$t/$m.json" "$f"; fi;;
esac
grep -q "ended" "$here/out/${m}_$h.txt" 2>/dev/null && exit 0
node "$here/run6.mjs" "${m}_$h" "$f" 300 75 "$h" 1 600

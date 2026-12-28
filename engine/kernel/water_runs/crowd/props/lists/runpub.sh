#!/bin/bash
# The published water of map5g.json (TIP4PQ/2005, the spread walk's control) in a thick slab of 1,200 waters, four
# walks at once, each under nice -n 19.
# usage, from engine/kernel: bash water_runs/crowd/props/lists/runpub.sh LIST
# A line of LIST is: NAME KELVIN PS HOT --seed N. The walk is the spread walk by coins on the fourth edition,
# kernel_s5g.wasm, and nothing of the kernel's own law enters it. Lines go to water_runs/crowd/props/pub/NAME.txt
set -u
one() {
  set -- $1
  nice -n 19 node walk5g.mjs "$@" --count 1200 --map map5g.json --widths own --kind 1 --out water_runs/crowd/props/pub
}
export -f one
mkdir -p water_runs/crowd/props/pub
grep -v '^#' "$1" | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'

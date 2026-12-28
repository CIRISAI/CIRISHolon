#!/bin/bash
# The walks of a list under a trial law, four at once, each under nice -n 19.
# usage, from engine/kernel: bash water_runs/crowd/law12/run12.sh LIST
# A line of LIST is: NAME KELVIN PS HOT [flags]. The walk hears law12.wasm: the final law's record (law10.wasm) with the
# near third's 748 numbers formed again on every solved triple, the 12,758 of the cold liquid with them, its sums on
# whole slabs of the liquid at 300 and 260 K and of ice at 240 K held at what the drawn triples say. On trial; no tier.
# Beside it the walk hears law10.wasm, the final law, at the same places.
set -u
export at=water_runs/crowd
one() {
  set -- $1
  mkdir -p "$at/law12/out"
  nice -n 19 node $at/props/props5g.mjs "$@" --wasm $at/law12/law12.wasm --other $at/law10.wasm --out "$at/law12/out"
}
export -f one
grep -v '^#' "$1" | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'

#!/bin/bash
# The walks of a list under the final law on trial, four at once, each under nice -n 19.
# usage, from engine/kernel: bash water_runs/crowd/props/run8.sh LIST
# A line of LIST is: eight NAME KELVIN PS HOT [flags]. eight is water_runs/crowd/law8.wasm: law 7 with the arms' words
# of S4s, the inner electrons' of S4i and the lag of S4g. Beside it the walk hears law8o.wasm, the same law with the
# triples' own word by the other form of their pull. Lines and counts go to water_runs/crowd/props/eight/NAME.*
set -u
export at=water_runs/crowd
one() {
  set -- $1
  law="$1"; shift
  [ "$law" = eight ] || { echo "no law $law"; exit 1; }
  mkdir -p "$at/props/eight"
  nice -n 19 node $at/props/props5g.mjs "$@" --wasm $at/law8.wasm --other $at/law8o.wasm --out "$at/props/eight"
}
export -f one
grep -v '^#' "$1" | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'

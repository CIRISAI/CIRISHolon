#!/bin/bash
# The walks of a list under the ninth law on trial, four at once, each under nice -n 19.
# usage, from engine/kernel: bash water_runs/crowd/props/run9.sh LIST
# A line of LIST is: nine NAME KELVIN PS HOT [flags]. nine is water_runs/crowd/law9.wasm: law 7 with the arms' words of
# S4s on the own pull of 1,770 solved triples, their line held on whole slabs, the inner electrons' of S4i, the lone
# water's rest moved by them, and the lag of S4g. Beside it the walk hears
# law8.wasm, the same law with the own pull of 482. Lines and counts go to water_runs/crowd/props/nine/NAME.*
set -u
export at=water_runs/crowd
one() {
  set -- $1
  law="$1"; shift
  [ "$law" = nine ] || { echo "no law $law"; exit 1; }
  mkdir -p "$at/props/nine"
  nice -n 19 node $at/props/props5g.mjs "$@" --wasm $at/law9.wasm --other $at/law8.wasm --out "$at/props/nine"
}
export -f one
grep -v '^#' "$1" | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'

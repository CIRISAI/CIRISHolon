#!/bin/bash
# The walks of a list under the final law, four at once, each under nice -n 19.
# usage, from engine/kernel: bash water_runs/crowd/props/run10.sh LIST
# A line of LIST is: ten NAME KELVIN PS HOT [flags]. ten is water_runs/crowd/law10.wasm, the module of tier S5a's
# second edition: law 7 with the arms' words of S4f on twenty states of the arms, laid by a line of three numbers and
# no constant that is formed on whole slabs, the inner electrons' of S4i, the lag of S4g, and what three waters hold
# past second order. Beside it the walk hears law10far.wasm, the same law with the far pull of three a tenth larger.
# Lines and counts go to water_runs/crowd/props/ten/NAME.*
set -u
export at=water_runs/crowd
one() {
  set -- $1
  law="$1"; shift
  [ "$law" = ten ] || { echo "no law $law"; exit 1; }
  mkdir -p "$at/props/ten"
  nice -n 19 node $at/props/props5g.mjs "$@" --wasm $at/law10.wasm --other $at/law10far.wasm --out "$at/props/ten"
}
export -f one
grep -v '^#' "$1" | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'

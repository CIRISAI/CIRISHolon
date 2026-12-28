#!/bin/bash
# The walks of a list, four at once, each under nice -n 19. usage, from engine/kernel: bash water_runs/crowd/props/run.sh LIST
# A line of LIST is: LAW NAME KELVIN PS HOT [flags]. LAW is trial (crowd1.wasm, beside law 7) or seven (kernel_s5g.wasm,
# law 7, beside the trial's). The walk's lines and counts go to water_runs/crowd/props/LAW/NAME.txt and NAME.g.json.
set -u
export at=water_runs/crowd
one() {
  set -- $1
  law="$1"; shift
  case "$law" in
    trial) own=$at/crowd1.wasm; other=kernel_s5g.wasm ;;
    seven) own=kernel_s5g.wasm; other=$at/crowd1.wasm ;;
  esac
  mkdir -p "$at/props/$law"
  nice -n 19 node $at/props/props5g.mjs "$@" --wasm "$own" --other "$other" --out "$at/props/$law"
}
export -f one
grep -v '^#' "$1" | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'

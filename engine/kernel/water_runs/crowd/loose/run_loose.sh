#!/bin/bash
# Thin slabs of the final law's liquid, their loose waters counted, and laid back at the start where --clean stands.
# usage, from engine/kernel: bash water_runs/crowd/loose/run_loose.sh LIST...     four lines at once
# A line of a list: coins NAME KELVIN PS HOT SEED [--clean] [--count n]   or   ring NAME KELVIN PS SEED [--clean]
# The three hosts stand beside walk5g.mjs and ring5i.mjs, whose modules they read: this script copies them there.
set -u
export at=water_runs/crowd/loose
cp $at/walk5n.mjs $at/ring5n.mjs $at/loose5n.mjs .
mkdir -p $at/out
one() {
  set -- $1
  kind="$1"; name="$2"; t="$3"; ps="$4"; shift 4
  if [ "$kind" = coins ]; then
    hot="$1"; seed="$2"; shift 2
    nice -n 19 node walk5n.mjs "$name" "$t" "$ps" "$hot" --seed "$seed" "$@" --wasm "$PWD/kernel_s5a.wasm" --out "$at/out"
  else
    seed="$1"; shift
    LAW="$PWD/kernel_s5a.wasm" nice -n 19 node ring5n.mjs "$name" --copies 8 --kelvin "$t" --ps "$ps" --side 29.5 \
      --liquid --law 7 --gamma 1 --seed "$seed" "$@" --out "$at/out"
  fi
}
export -f one
cat "$@" | grep -v '^#' | grep . | xargs -d '\n' -P 4 -I{} bash -c 'one "{}"'

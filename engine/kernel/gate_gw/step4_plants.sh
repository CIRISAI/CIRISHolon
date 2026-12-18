#!/usr/bin/env bash
# Lane GW, step 4's device plants (SPEC_GOLDWORM section 12): GWP5 (-fmad=true, the rows emitting a * b and a + b), GWP6
# (-ftz=true), GWP8 (the --gw slot guard at 0x7D0000), GWP11 (the core row's d < 4 len test dropped). Each is built by build.sh unit
# gw and read on the gates it names: the PTX gate (GWP5, GWP6), GW6's gw-dot and gw-logits (GWP5), gw-dot with subnormal operands
# (GWP6), the guard lines (GWP8: a store into CORE; GWP11: d = 4 len). Each must turn red. Run outside the device lock; the device
# reads go through gpu_run.sh one at a time.
# usage: step4_plants.sh <data dir> <work dir> <roots>
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; K="$(cd "$HERE/.." && pwd)"; E="$(cd "$K/.." && pwd)"
DATA="$1"; WORK="$2"; ROOTS="$3"; LOGS="$HERE/logs"
fail=0
build() { # plant
  ~/.local/bin/grace-sched run --owner holon --kind "GOLDWORM lane step4 plant build $1" --peak 4 --priority low --timeout 3600 --wait 86400 -- \
    env SX_INLINE=all nice -n 19 bash "$E/crates/holon-gpu/s1x/build.sh" gw "$K/kernel.wasm" "$ROOTS" "$WORK/$1" --plant "$1" > "$LOGS/plant_$1_build.log" 2>&1
  grep -E '^ptx_(f32|float|gate)|^ptx_allowed|^ptx_forms' "$LOGS/plant_$1_build.log" | sed "s/^/$1 build: /"
}
dev() { # plant, gw6 args...
  local p=$1; shift
  bash "$K/gate_s1x/gpu_run.sh" bit "GOLDWORM lane step4 plant $p" 7200 -- node "$HERE/gw6.mjs" --bin "$WORK/$p/gw" --data "$DATA" --work "$WORK/w_$p" "$@" > "$LOGS/plant_${p}_gw6.log" 2>&1
  grep -E 'RED row|^GW6 (EXACT|RED)|^GPU_RUN' "$LOGS/plant_${p}_gw6.log" | head -12 | sed "s/^/$p device: /"
}
verdict() { # plant, caught?
  if [ "$2" = 1 ]; then echo "plant $1 CAUGHT"; else echo "PLANT $1 MISSED"; fail=1; fi
}
build GWP5; dev GWP5 --only probe,seq --cores S32 --reps 1 --shapes 0
c=0; grep -q '^ptx_gate=RED' "$LOGS/plant_GWP5_build.log" && grep -q 'gw-dot .*RED\|RED row: gw-dot' "$LOGS/plant_GWP5_gw6.log" && grep -q 'RED row: logits' "$LOGS/plant_GWP5_gw6.log" && c=1; verdict GWP5 $c
build GWP6; dev GWP6 --only probe --cores S32 --shapes 0
c=0; grep -q '^ptx_gate=RED' "$LOGS/plant_GWP6_build.log" && grep -q 'RED row: gw-dot' "$LOGS/plant_GWP6_gw6.log" && c=1; verdict GWP6 $c
build GWP8; dev GWP8 --only guard
c=0; grep -q 'RED row: guard 1 ' "$LOGS/plant_GWP8_gw6.log" && c=1; verdict GWP8 $c
build GWP11; dev GWP11 --only guard
c=0; grep -q 'RED row: guard 3 ' "$LOGS/plant_GWP11_gw6.log" && c=1; verdict GWP11 $c
if [ $fail = 0 ]; then echo "step 4 device plants: every plant caught"; else echo "step 4 device plants: a plant MISSED"; exit 1; fi

#!/usr/bin/env bash
set -uo pipefail
S="$(cd "$(dirname "$0")" && pwd)"; R=/home/emoore/CIRISHolon/.claude
for w in $R/wt-hand1d2/engine/kernel/b2/b2.wasm $R/wt-hand1d2/engine/kernel/kernel_h5.wasm $R/wt-s1x/engine/kernel/kernel.wasm $R/wt-goldworm/engine/kernel/kernel.wasm $R/wt-lane-w/engine/kernel/kernel.wasm $R/wt-ripples-reads/engine/kernel/kernel.wasm; do
  node --expose-gc "$S/mem.mjs" "$w" 8 4
done

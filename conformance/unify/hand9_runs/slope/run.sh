#!/usr/bin/env bash
# The slope's bound on HAND-9's carrier, every run of it in order (HAND9_SLOPE_FORMS.md). usage: run.sh <output folder> [threads]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; K="$(cd "$HERE/../../../../engine/kernel" && pwd)"
O="$(realpath -m "$1")"; T="${2:-4}"; W="theta:3,1pi3e:3"; mkdir -p "$O"; cd "$HERE"
node --version > "$O/NODE_VERSION.txt"; (cd "$K" && sha256sum kernel_h9.wasm kernel_h9e.wasm) > "$O/KERNELS.txt"; sha256sum common.mjs light.mjs electron.mjs limit.mjs read.mjs run.sh > "$O/PROGRAMS.txt"
node limit.mjs "$W" 6 16 > "$O/limit.txt"
node light.mjs "$K/kernel_h9.wasm" 2 4 "$T" known > "$O/known.txt"
node electron.mjs "$K/kernel_h9e.wasm" 2 3 "$T" known >> "$O/known.txt"
node read.mjs "$O" known > "$O/GATE.txt" || { echo "a known answer is red: no strength is formed" > "$O/DONE"; exit 1; }   # amendment 4
: > "$O/light.txt"; : > "$O/electron.txt"
for lam in 1 0.7 0.5 0.35 0.25 0.15 0.1; do
  node light.mjs "$K/kernel_h9.wasm" 2 4 "$T" "$W" "$lam" >> "$O/light.txt"
  node electron.mjs "$K/kernel_h9e.wasm" 2 3 "$T" "$lam" >> "$O/electron.txt"
done
node read.mjs "$O" > "$O/READ.txt" || true
node light.mjs "$K/kernel_h9.wasm" 2 5 "$T" "$W" 0.35 > "$O/finer.txt"
node electron.mjs "$K/kernel_h9e.wasm" 1.5 3 "$T" 0.35 >> "$O/finer.txt"
echo done > "$O/DONE"

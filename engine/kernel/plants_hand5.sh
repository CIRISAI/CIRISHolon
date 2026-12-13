#!/usr/bin/env bash
# Planted-fault checks for the HAND-5 kernel (SPEC_HAND5.md section 5): P-W2 (0x01, the mass undressed), P-W3 (0x02,
# E's contact pair sum left out), P-W5 (0x04, m = mlam G + mlam), P-W8 (0x08, the partner's scalar vertices as the
# thing's adjoints). Each: the kernel equals the bit referee with the bit, and differs from the unplanted referee.
# usage: plants_hand5.sh [path/to/kernel_h5.wasm]
set -euo pipefail
cd "$(dirname "$0")"
WASM="${1:-kernel_h5.wasm}"
if [ "$WASM" = "kernel_h5.wasm" ]; then
  sha256sum -c pins_hand5.sha256
else
  grep '  pins_hand5.json$' pins_hand5.sha256 | sha256sum -c -
fi
wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$WASM"
grows=$(wasm-tools print "$WASM" | grep -c 'memory.grow' || true)
imports=$(wasm-tools print "$WASM" | grep -c '(import' || true)
if [ "$grows" -ne 0 ] || [ "$imports" -ne 0 ]; then
  echo "REGIME FAIL: imports=$imports memory.grow=$grows"
  exit 1
fi
node gate_hand5.mjs "$WASM" --plants

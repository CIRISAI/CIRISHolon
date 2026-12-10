#!/usr/bin/env bash
# Planted-fault checks for HAND-1 stage A (SPEC_HAND1.md section 6):
# P-H2 (0x01: link second-order term left out),
# P-H3 (0x02: sub-step 7 dropped from the link's first-order vertex),
# P-H4 (0x04: link on axis a read with vertices of axis (a + 1) mod 3),
# P-H8 (0x08: cross-frame pairs left out of both second-order terms).
# For each: verifies bit-for-bit equality between kernel and referee with the same plant bit,
# AND at least one point differing from the unplanted referee.
# usage: plants_hand1.sh [path/to/kernel.wasm]
set -euo pipefail
cd "$(dirname "$0")"

WASM="${1:-kernel.wasm}"

if [ "$WASM" = "kernel.wasm" ]; then
  sha256sum -c pins_hand1.sha256
else
  grep '  pins_hand1.json$' pins_hand1.sha256 | sha256sum -c -
fi

wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$WASM"
grows=$(wasm-tools print "$WASM" | grep -c 'memory.grow' || true)
imports=$(wasm-tools print "$WASM" | grep -c '(import' || true)
if [ "$grows" -ne 0 ] || [ "$imports" -ne 0 ]; then
  echo "REGIME FAIL: imports=$imports memory.grow=$grows"
  exit 1
fi

node gate_hand1.mjs "$WASM" --plants

#!/usr/bin/env bash
# Build kernel_q1.wasm, charge on the links of the walk (briefs/CHARGE.md, Q1): src_q1/00_memory.wat, S0's
# src/01_splitmix.wat and S1's src/80_exact3.wat unchanged, and src_q1/q1_charge.wat, handed to build.sh as one folder.
# usage: build_q1.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_q1/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_q1.wasm}")"
Q1="$(realpath -m -- "${2:-$HERE/src_q1}")"
STAGE="$HERE/build/src_q1_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in 01_splitmix.wat 80_exact3.wat; do cp "$HERE/src/$f" "$STAGE/$f"; done
cp "$Q1"/*.wat "$STAGE/"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

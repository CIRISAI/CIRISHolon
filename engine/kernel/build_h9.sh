#!/usr/bin/env bash
# (The fork base is src_fork499/: src/ as it stood at 3d6f7991, before L2, the S1X family and HAND-1's move joined src/.)
# Build the HAND-9 light fork (SPEC_HAND9_MASS: the kept forms f = 9, 10, 11 on the mass; f = 0, 3, 5 are HAND-8 bit for bit): src/*.wat without 00_memory.wat, plus h5/00_memory.wat (501 pages)
# and h9/e0_hand5k.wat, through build.sh. usage: build_h9.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_h9.wasm}")"
FR="$HERE/build/h9_frags"
rm -rf "${FR:?}"
mkdir -p "$FR"
for f in "$HERE"/src_fork499/*.wat; do
  [ "$(basename "$f")" = "00_memory.wat" ] && continue
  cp "$f" "$FR/"
done
cp "$HERE/h5/00_memory.wat" "$HERE/h9/e0_hand5k.wat" "$FR/"
bash "$HERE/build.sh" "$FR" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

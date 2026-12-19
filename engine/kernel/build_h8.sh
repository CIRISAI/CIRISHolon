#!/usr/bin/env bash
# (The fork base is src_fork499/: src/ as it stood at 3d6f7991, before L2, the S1X family and HAND-1's move joined src/.)
# Build the HAND-8 light fork (SPEC_HAND8_MASS: the form selector f on the mass; f = 0 is HAND-5 bit for bit): src/*.wat without 00_memory.wat, plus h5/00_memory.wat (501 pages)
# and h5/e0_hand5.wat, through build.sh. usage: build_h5.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_h8.wasm}")"
FR="$HERE/build/h8_frags"
rm -rf "${FR:?}"
mkdir -p "$FR"
for f in "$HERE"/src_fork499/*.wat; do
  [ "$(basename "$f")" = "00_memory.wat" ] && continue
  cp "$f" "$FR/"
done
cp "$HERE/h5/00_memory.wat" "$HERE/h8/e0_hand5f.wat" "$FR/"
bash "$HERE/build.sh" "$FR" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

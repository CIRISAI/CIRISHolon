#!/usr/bin/env bash
# Build the HAND-5 fork (SPEC_HAND5 section 1): src/*.wat without 00_memory.wat, plus h5/00_memory.wat (501 pages)
# and h5/e0_hand5.wat, through build.sh. usage: build_h5.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_h5.wasm}")"
FR="$HERE/build/h5_frags"
rm -rf "${FR:?}"
mkdir -p "$FR"
for f in "$HERE"/src/*.wat; do
  [ "$(basename "$f")" = "00_memory.wat" ] && continue
  cp "$f" "$FR/"
done
cp "$HERE/h5/00_memory.wat" "$HERE/h5/e0_hand5.wat" "$FR/"
bash "$HERE/build.sh" "$FR" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

#!/usr/bin/env bash
# (The fork base is src_fork499/: src/ as it stood at 3d6f7991, before L2, the S1X family and HAND-1's move joined src/.)
# Build the HAND-5 electron fork (SPEC_HAND5_ELECTRON section 1): src/*.wat without 00_memory.wat, plus h5e/00_memory.wat
# (502 pages, L2's $HEADL2), L2's c0_beat2.wat and c1_table_l2.wat (brought verbatim from hand1/kernel-lane) and
# h5e/f0_h5e.wat, through build.sh. usage: build_h5e.sh [out.wasm] [fragment to use in place of h5e/f0_h5e.wat]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_h5e.wasm}")"
F0="$(realpath -m -- "${2:-$HERE/h5e/f0_h5e.wat}")"
FR="$HERE/build/h5e_frags_$$"
rm -rf "${FR:?}"
mkdir -p "$FR"
for f in "$HERE"/src_fork499/*.wat; do
  [ "$(basename "$f")" = "00_memory.wat" ] && continue
  cp "$f" "$FR/"
done
cp "$HERE/h5e/00_memory.wat" "$HERE/h5e/c0_beat2.wat" "$HERE/h5e/c1_table_l2.wat" "$FR/"
cp "$F0" "$FR/f0_h5e.wat"
bash "$HERE/build.sh" "$FR" "$OUT"
rm -rf "${FR:?}"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

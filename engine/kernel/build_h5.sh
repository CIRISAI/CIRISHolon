#!/usr/bin/env bash
# Build the HAND-5 fork (SPEC_HAND5 section 1): src/*.wat without 00_memory.wat, plus h5/00_memory.wat (501 pages)
# and h5/e0_hand5.wat, through build.sh. The fork is the fragments it was certified on (kernel_h5.wasm 3cb5be4c):
# src/ as it stood at 3d6f7991, frozen in src_fork499/ (HAND-1 on page 499), since L2, the S1X family and HAND-1's
# move (SPEC_HAND1_AMEND1) changed src/ after the fork was cut.
# usage: build_h5.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_h5.wasm}")"
FR="$HERE/build/h5_frags"
rm -rf "${FR:?}"
mkdir -p "$FR"
for f in "$HERE"/src_fork499/*.wat; do
  case "$(basename "$f")" in 00_memory.wat|c0_beat2.wat|c1_table_l2.wat) continue;; esac
  cp "$f" "$FR/"
done
cp "$HERE/h5/00_memory.wat" "$HERE/h5/e0_hand5.wat" "$FR/"
bash "$HERE/build.sh" "$FR" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

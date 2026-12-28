#!/usr/bin/env bash
# Build kernel_s4g.wasm, the electrons' lag behind the nuclei (briefs/LAG.md, B1): src_s4g/00_memory.wat, the page
# map, S4w's with the lag's regions behind its end; S3's src/95_nucleus3.wat and src/96_table3n.wat, S3c's
# src_s3c/95c_closed3.wat and S4's src/98_table4.wat, all unchanged; S4w's src_s4w/97b_wide4.wat, 97l_squares4.wat,
# 97w_third4.wat and 98b_table4l.wat, all unchanged; and src_s4g/97g_lag4.wat, new. The ten go to build.sh as one
# folder, its own check off, for that check allows no v128. The check here allows fixed-width v128 and refuses
# relaxed SIMD, bulk memory, threads and reference types.
# usage: build_s4g.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4g/)
# A planted build is this one with one fault in its text. It stands in build/ under its fault's name, never at
# kernel_s4g.wasm, and plants4g.mjs runs the gate on it.
# KERNEL_SKIP_VALIDATE=1 leaves the check to the gate, for a plant whose fault is the regime itself.
# The folder of copies stays from build to build: a copy takes the place of the last one, and nothing is removed.
# build.sh joins whatever stands there, so a fragment that is missing, or is none of the ten, stops the build.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4g.wasm}")"
S4G="$(realpath -m -- "${2:-$HERE/src_s4g}")"
STAGE="$HERE/build/src_s4g_$(basename "$OUT" .wasm)"
ls "$S4G"/{00_memory,97g_lag4}.wat > /dev/null
mkdir -p "$STAGE"
for f in src/95_nucleus3.wat src_s3c/95c_closed3.wat src/96_table3n.wat src/98_table4.wat \
  src_s4w/97b_wide4.wat src_s4w/97l_squares4.wat src_s4w/97w_third4.wat src_s4w/98b_table4l.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$S4G"/*.wat "$STAGE/"
stand="$(ls "$STAGE" | wc -l)"
[ "$stand" = 10 ] || { echo "build_s4g.sh: $stand fragments stand in $STAGE, not the ten" >&2; exit 2; }
KERNEL_SKIP_VALIDATE=1 bash "$HERE/build.sh" "$STAGE" "$OUT"
if [ "${KERNEL_SKIP_VALIDATE:-0}" != 1 ]; then
  wasm-tools validate --features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
fi
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

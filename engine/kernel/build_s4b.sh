#!/usr/bin/env bash
# Build kernel_s4b.wasm, waters solved in a wider space (briefs/WIDE.md, B1): src_s4b/00_memory.wat and 01_amps.wat,
# the page maps of the two halves; S3's src/95_nucleus3.wat and src/96_table3n.wat, S3c's src_s3c/95c_closed3.wat
# and S4's src/98_table4.wat, all unchanged; src_s4b/97b_wide4.wat, 97c_amps4.wat and 98b_table4b.wat. The nine go
# to build.sh as one folder, its own check off, for that check allows no v128. The check here allows fixed-width
# v128 and refuses relaxed SIMD, bulk memory, threads and reference types.
# usage: build_s4b.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4b/, where a planted copy of any
#   of the four shared fragments takes the place of the shared one)
# KERNEL_SKIP_VALIDATE=1 leaves the check to the gate, for a plant whose fault is the regime itself.
# The folder of copies stays from build to build: a copy takes the place of the last one, and nothing is removed.
# build.sh joins whatever stands there, so a fragment that is missing, or is none of the nine, stops the build.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4b.wasm}")"
S4B="$(realpath -m -- "${2:-$HERE/src_s4b}")"
STAGE="$HERE/build/src_s4b_$(basename "$OUT" .wasm)"
ls "$S4B"/{00_memory,01_amps,97b_wide4,97c_amps4,98b_table4b}.wat > /dev/null
mkdir -p "$STAGE"
for f in src/95_nucleus3.wat src_s3c/95c_closed3.wat src/96_table3n.wat src/98_table4.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$S4B"/*.wat "$STAGE/"
stand="$(ls "$STAGE" | wc -l)"
[ "$stand" = 9 ] || { echo "build_s4b.sh: $stand fragments stand in $STAGE, not the nine" >&2; exit 2; }
KERNEL_SKIP_VALIDATE=1 bash "$HERE/build.sh" "$STAGE" "$OUT"
if [ "${KERNEL_SKIP_VALIDATE:-0}" != 1 ]; then
  wasm-tools validate --features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
fi
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

#!/usr/bin/env bash
# Build kernel_s4n.wasm, a pair of waters to CCSD(T) in the wider space, on every empty orbital (briefs/NATURAL.md,
# B1): src_s4n/00_memory.wat and 01_amps.wat, the page maps of the two halves; S3's src/95_nucleus3.wat and
# src/96_table3n.wat, S3c's src_s3c/95c_closed3.wat and S4's src/98_table4.wat, all unchanged; src_s4n/97b_wide4.wat
# and 97l_squares4.wat, S4l's with a door past second order; 97c_amps4.wat, S4b's on a map of its own;
# 97n_natural4.wat, new; and 98b_table4l.wat, S4l's byte for byte. The eleven go to build.sh as one folder, its own
# check off, for that check allows no v128. The check here allows fixed-width v128 and refuses relaxed SIMD, bulk
# memory, threads and reference types.
# usage: build_s4n.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4n/, where a planted copy of any
#   of the four shared fragments takes the place of the shared one)
# A planted build is this one with one fault in its text. It stands in build/ under its fault's name, never at
# kernel_s4n.wasm, and plants4n.mjs runs the gate on it.
# KERNEL_SKIP_VALIDATE=1 leaves the check to the gate, for a plant whose fault is the regime itself.
# The folder of copies stays from build to build: a copy takes the place of the last one, and nothing is removed.
# build.sh joins whatever stands there, so a fragment that is missing, or is none of the eleven, stops the build.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4n.wasm}")"
S4N="$(realpath -m -- "${2:-$HERE/src_s4n}")"
STAGE="$HERE/build/src_s4n_$(basename "$OUT" .wasm)"
ls "$S4N"/{00_memory,01_amps,97b_wide4,97c_amps4,97l_squares4,97n_natural4,98b_table4l}.wat > /dev/null
mkdir -p "$STAGE"
for f in src/95_nucleus3.wat src_s3c/95c_closed3.wat src/96_table3n.wat src/98_table4.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$S4N"/*.wat "$STAGE/"
stand="$(ls "$STAGE" | wc -l)"
[ "$stand" = 11 ] || { echo "build_s4n.sh: $stand fragments stand in $STAGE, not the eleven" >&2; exit 2; }
KERNEL_SKIP_VALIDATE=1 bash "$HERE/build.sh" "$STAGE" "$OUT"
if [ "${KERNEL_SKIP_VALIDATE:-0}" != 1 ]; then
  wasm-tools validate --features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
fi
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

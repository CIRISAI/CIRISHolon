#!/usr/bin/env bash
# Build kernel_s4k.wasm, what CCSD(T) adds for two N2 (briefs/NITROGEN.md, B1): nine fragments. src_s4k/ holds those
# that are not S4b's: the memory's map, 97b_wide4.wat and the table 98b_table4k.wat. S4b's 01_amps.wat and
# 97c_amps4.wat stand in src_s4b/, and S3's src/95_nucleus3.wat and src/96_table3n.wat, S3c's
# src_s3c/95c_closed3.wat and S4's src/98_table4.wat are shared, all unchanged. They go to build.sh as one folder,
# its own check off, for that check allows no v128. The check here allows fixed-width v128 and refuses relaxed SIMD,
# bulk memory, threads and reference types.
# usage: build_s4k.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4k/, where a planted copy of
#   any other fragment takes the place of the unplanted one)
# KERNEL_SKIP_VALIDATE=1 leaves the check to the gate, for a plant whose fault is the regime itself.
# The folder of copies stays from build to build: a copy takes the place of the last one, and nothing is removed.
# build.sh joins whatever stands there, so a fragment that is missing, or is none of the nine, stops the build.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4k.wasm}")"
OWN="$(realpath -m -- "${2:-$HERE/src_s4k}")"
STAGE="$HERE/build/src_s4k_$(basename "$OUT" .wasm)"
ls "$OWN"/{00_memory,97b_wide4,98b_table4k}.wat > /dev/null
mkdir -p "$STAGE"
for f in src/95_nucleus3.wat src_s3c/95c_closed3.wat src/96_table3n.wat src/98_table4.wat \
  src_s4b/01_amps.wat src_s4b/97c_amps4.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$OWN"/*.wat "$STAGE/"
stand="$(ls "$STAGE" | wc -l)"
[ "$stand" = 9 ] || { echo "build_s4k.sh: $stand fragments stand in $STAGE, not the nine" >&2; exit 2; }
KERNEL_SKIP_VALIDATE=1 bash "$HERE/build.sh" "$STAGE" "$OUT"
if [ "${KERNEL_SKIP_VALIDATE:-0}" != 1 ]; then
  wasm-tools validate --features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
fi
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

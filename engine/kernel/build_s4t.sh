#!/usr/bin/env bash
# Build kernel_s4t.wasm, three molecules' electrons solved together (briefs/THIRD.md, B1): src_s4t/00_memory.wat; the
# six fragments kernel_s4e.wasm has after its own memory, all unchanged: S3's src/95_nucleus3.wat and
# src/96_table3n.wat, S3c's src_s3c/95c_closed3.wat, S4's src/98_table4.wat, S4e's src_s4e/97e_exact4.wat and
# src_s4e/98e_table4e.wat; and src_s4t/97t_triple4.wat. The eight go to build.sh as one folder, its own check off, for
# that check allows no v128. The check here allows fixed-width v128 and refuses relaxed SIMD, bulk memory, threads and
# reference types.
# usage: build_s4t.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4t/, where a planted copy of any
#   of the six shared fragments takes the place of the shared one)
# KERNEL_SKIP_VALIDATE=1 leaves the check to the gate, for a plant whose fault is the regime itself.
# The folder of copies stays from build to build: a copy takes the place of the last one, and nothing is removed.
# build.sh joins whatever stands there, so a fragment that is missing, or is none of the eight, stops the build.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4t.wasm}")"
S4T="$(realpath -m -- "${2:-$HERE/src_s4t}")"
STAGE="$HERE/build/src_s4t_$(basename "$OUT" .wasm)"
ls "$S4T"/{00_memory,97t_triple4}.wat > /dev/null
mkdir -p "$STAGE"
for f in src/95_nucleus3.wat src_s3c/95c_closed3.wat src/96_table3n.wat src_s4e/97e_exact4.wat src/98_table4.wat \
  src_s4e/98e_table4e.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$S4T"/*.wat "$STAGE/"
stand="$(ls "$STAGE" | wc -l)"
[ "$stand" = 8 ] || { echo "build_s4t.sh: $stand fragments stand in $STAGE, not the eight" >&2; exit 2; }
KERNEL_SKIP_VALIDATE=1 bash "$HERE/build.sh" "$STAGE" "$OUT"
if [ "${KERNEL_SKIP_VALIDATE:-0}" != 1 ]; then
  wasm-tools validate --features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
fi
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

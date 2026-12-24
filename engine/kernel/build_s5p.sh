#!/usr/bin/env bash
# Build the phases module of S5p (briefs/PHASES.md B1): kernel_s5p.wasm is src_s5p/00_memory.wat (the clock
# module's memory fragment at 1,041 pages, with the reader's nine regions above the clock's pages),
# src_s5/99_water5.wat, S5's two generated tables, src_s5/9a_table5.wat and src_s5/9b_table5b.wat,
# src_s5w/9c_walk5.wat, the fold, src_s5t/9d_clock5.wat, the clock, and src_s5p/9e_phase5.wat, the reader of the
# phases. The six shared fragments are the other modules' own files; this script copies the seven into
# build/src_s5p_<out>/ and hands that to build.sh. kernel_s5.wasm is build_s5.sh's, kernel_s5m.wasm
# build_s5m.sh's, kernel_s5w.wasm build_s5w.sh's and kernel_s5t.wasm build_s5t.sh's.
# usage: build_s5p.sh [out.wasm] [s5_fragment_dir] [walk_fragment_dir] [clock_fragment_dir] [phase_fragment_dir]
#   (the last four are the planted faults': planted copies of src_s5/, src_s5w/, src_s5t/ and src_s5p/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5p.wasm}")"
S5="$(realpath -m -- "${2:-$HERE/src_s5}")"
S5W="$(realpath -m -- "${3:-$HERE/src_s5w}")"
S5T="$(realpath -m -- "${4:-$HERE/src_s5t}")"
S5P="$(realpath -m -- "${5:-$HERE/src_s5p}")"
STAGE="$HERE/build/src_s5p_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$S5P/00_memory.wat" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$S5/$f" "$STAGE/$f"; done
cp "$S5W/9c_walk5.wat" "$STAGE/9c_walk5.wat"
cp "$S5T/9d_clock5.wat" "$STAGE/9d_clock5.wat"
cp "$S5P/9e_phase5.wat" "$STAGE/9e_phase5.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

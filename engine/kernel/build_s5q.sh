#!/usr/bin/env bash
# Build the price module of S5q (briefs/PRICE.md B1): kernel_s5q.wasm is src_s5q/00_memory.wat (the flow
# module's memory fragment at 1,182 pages, with the price's regions above the flow's pages and the page left to
# the bench), src_s5/99_water5.wat, S5's two generated tables, src_s5/9a_table5.wat and src_s5/9b_table5b.wat,
# src_s5w/9c_walk5.wat, the fold, src_s5t/9d_clock5.wat, the clock, src_s5p/9e_phase5.wat, the reader of the
# phases, src_s5f/9f_flow5.wat, the flow, and src_s5q/9h_price5.wat, the price. The seven shared fragments are
# the other modules' own files; this script copies the nine into build/src_s5q_<out>/ and hands that to
# build.sh. kernel_s5.wasm is build_s5.sh's, kernel_s5m.wasm build_s5m.sh's, kernel_s5w.wasm build_s5w.sh's,
# kernel_s5t.wasm build_s5t.sh's, kernel_s5p.wasm build_s5p.sh's and kernel_s5f.wasm build_s5f.sh's.
# usage: build_s5q.sh [out.wasm] [price_fragment_dir]
#   (the second is the planted faults': a planted copy of src_s5q/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5q.wasm}")"
S5Q="$(realpath -m -- "${2:-$HERE/src_s5q}")"
S5="$HERE/src_s5"
STAGE="$HERE/build/src_s5q_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$S5Q/00_memory.wat" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$S5/$f" "$STAGE/$f"; done
cp "$HERE/src_s5w/9c_walk5.wat" "$STAGE/9c_walk5.wat"
cp "$HERE/src_s5t/9d_clock5.wat" "$STAGE/9d_clock5.wat"
cp "$HERE/src_s5p/9e_phase5.wat" "$STAGE/9e_phase5.wat"
cp "$HERE/src_s5f/9f_flow5.wat" "$STAGE/9f_flow5.wat"
cp "$S5Q/9h_price5.wat" "$STAGE/9h_price5.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

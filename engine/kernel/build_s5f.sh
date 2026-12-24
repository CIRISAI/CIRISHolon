#!/usr/bin/env bash
# Build the flow module of S5f (briefs/FLOW.md B1): kernel_s5f.wasm is src_s5f/00_memory.wat (the phases
# module's memory fragment at 1,179 pages, with the flow's regions above the phases' pages),
# src_s5/99_water5.wat, S5's two generated tables, src_s5/9a_table5.wat and src_s5/9b_table5b.wat,
# src_s5w/9c_walk5.wat, the fold, src_s5t/9d_clock5.wat, the clock, src_s5p/9e_phase5.wat, the reader of the
# phases, and src_s5f/9f_flow5.wat, the flow. The six shared fragments are the other modules' own files; this
# script copies the eight into build/src_s5f_<out>/ and hands that to build.sh. kernel_s5.wasm is build_s5.sh's,
# kernel_s5m.wasm build_s5m.sh's, kernel_s5w.wasm build_s5w.sh's, kernel_s5t.wasm build_s5t.sh's and
# kernel_s5p.wasm build_s5p.sh's.
# usage: build_s5f.sh [out.wasm] [flow_fragment_dir] [phase_fragment_dir]
#   (the last two are the planted faults': planted copies of src_s5f/ and src_s5p/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5f.wasm}")"
S5F="$(realpath -m -- "${2:-$HERE/src_s5f}")"
S5P="$(realpath -m -- "${3:-$HERE/src_s5p}")"
S5="$HERE/src_s5"
STAGE="$HERE/build/src_s5f_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$S5F/00_memory.wat" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$S5/$f" "$STAGE/$f"; done
cp "$HERE/src_s5w/9c_walk5.wat" "$STAGE/9c_walk5.wat"
cp "$HERE/src_s5t/9d_clock5.wat" "$STAGE/9d_clock5.wat"
cp "$S5P/9e_phase5.wat" "$STAGE/9e_phase5.wat"
cp "$S5F/9f_flow5.wat" "$STAGE/9f_flow5.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

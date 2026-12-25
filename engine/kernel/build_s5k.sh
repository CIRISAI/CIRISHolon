#!/usr/bin/env bash
# Build the bench module of S5k (briefs/BENCH.md B1): kernel_s5k.wasm is src_s5k/00_memory.wat (the flow
# module's memory fragment with one page and the bench's three regions above the flow's pages), the flow
# module's seven other fragments unchanged (src_s5/99_water5.wat, S5's two generated tables
# src_s5/9a_table5.wat and src_s5/9b_table5b.wat, src_s5w/9c_walk5.wat, src_s5t/9d_clock5.wat,
# src_s5p/9e_phase5.wat and src_s5f/9f_flow5.wat), src_s5k/9i_bench5.wat, the bench, and the generated ice
# table src_s5k/9j_table5k.wat (pin5k writes it). The seven shared fragments are the other modules' own files;
# this script copies the ten into build/src_s5k_<out>/ and hands that to build.sh. kernel_s5.wasm is
# build_s5.sh's, kernel_s5m.wasm build_s5m.sh's, kernel_s5w.wasm build_s5w.sh's, kernel_s5t.wasm
# build_s5t.sh's, kernel_s5p.wasm build_s5p.sh's and kernel_s5f.wasm build_s5f.sh's.
# usage: build_s5k.sh [out.wasm] [bench_fragment_dir] [water_fragment_dir]
#   (the last two are the planted faults': planted copies of src_s5k/ and src_s5/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5k.wasm}")"
S5K="$(realpath -m -- "${2:-$HERE/src_s5k}")"
S5="$(realpath -m -- "${3:-$HERE/src_s5}")"
STAGE="$HERE/build/src_s5k_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$S5K/00_memory.wat" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$S5/$f" "$STAGE/$f"; done
cp "$HERE/src_s5w/9c_walk5.wat" "$STAGE/9c_walk5.wat"
cp "$HERE/src_s5t/9d_clock5.wat" "$STAGE/9d_clock5.wat"
cp "$HERE/src_s5p/9e_phase5.wat" "$STAGE/9e_phase5.wat"
cp "$HERE/src_s5f/9f_flow5.wat" "$STAGE/9f_flow5.wat"
cp "$S5K/9i_bench5.wat" "$STAGE/9i_bench5.wat"
cp "$S5K/9j_table5k.wat" "$STAGE/9j_table5k.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

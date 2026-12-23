#!/usr/bin/env bash
# Build the walk module of S5w (SPEC_S5.md Amendment 26 item 1; SCAFFOLD.md section 15.8): kernel_s5w.wasm is
# src_s5w/00_memory.wat (its own memory fragment: 558 pages, the regions for 1,440 molecules above S5's pages and
# the walk's four regions above those) with src_s5/99_water5.wat, S5's two generated tables, src_s5/9a_table5.wat
# and src_s5/9b_table5b.wat, and src_s5w/9c_walk5.wat, the fold. The S5 text is one file for the three modules;
# this script copies the five fragments into build/src_s5w_<out>/ and hands that to build.sh. The module holds no
# S0 to S4 text. kernel_s5.wasm is build_s5.sh's and kernel_s5m.wasm build_s5m.sh's.
# usage: build_s5w.sh [out.wasm] [s5_fragment_dir] [walk_fragment_dir]
#   (the second and third arguments are the plants': a planted copy of src_s5/, a planted copy of src_s5w/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5w.wasm}")"
S5="$(realpath -m -- "${2:-$HERE/src_s5}")"
S5W="$(realpath -m -- "${3:-$HERE/src_s5w}")"
STAGE="$HERE/build/src_s5w_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$S5W/00_memory.wat" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$S5/$f" "$STAGE/$f"; done
cp "$S5W/9c_walk5.wat" "$STAGE/9c_walk5.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

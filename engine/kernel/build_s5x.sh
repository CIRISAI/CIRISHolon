#!/usr/bin/env bash
# Build kernel_s5x.wasm, the crossing and the fit (briefs/CROSSING.md, B1): the law module's fragments as build_s5l.sh
# stages them (the bench module's, S3's nuclei, S4's tables and S3c's count), src_s5l/9k_law5.wat and
# src_s5l/9l_table5l.wat unchanged, and src_s5x/: 00_memory.wat in the place of the law's, the fork 99_water5.wat in
# the place of the law's water text, and whichever stand of the term 9x_cross5.wat, the fit 9w_fit5.wat and the
# generated map 9y_map5x.wat. The staged folder goes to build.sh, which takes fixed-width v128 and no relaxed SIMD for
# a folder that holds 99_water5.wat.
# S3c's staged copy has its prefix c_ read as c3_, for S3c's fragment and the clock's both name with c_
# (build_s5l.sh). Its file keeps its bytes, and the rename moves no instruction.
# usage: build_s5x.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s5x/, where a planted copy of any
#   other fragment takes the place of that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5x.wasm}")"
S5X="$(realpath -m -- "${2:-$HERE/src_s5x}")"
STAGE="$HERE/build/src_s5x_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in src_s5/96_table3n.wat src_s5/98_table4.wat src_s3c/95c_closed3.wat src_s5/9a_table5.wat \
  src_s5/9b_table5b.wat src_s5w/9c_walk5.wat src_s5t/9d_clock5.wat src_s5p/9e_phase5.wat src_s5f/9f_flow5.wat \
  src_s5k/9i_bench5.wat src_s5k/9j_table5k.wat src_s5l/9k_law5.wat src_s5l/9l_table5l.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$S5X"/*.wat "$STAGE/"
stand=""
for f in 9x_cross5.wat 9w_fit5.wat 9y_map5x.wat; do if [ -f "$STAGE/$f" ]; then stand="$stand $f"; fi; done
sed -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat" > "$STAGE/95c_closed3.tmp"
mv "$STAGE/95c_closed3.tmp" "$STAGE/95c_closed3.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
echo "crossing=${stand:- none}"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

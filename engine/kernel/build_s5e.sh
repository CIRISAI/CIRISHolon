#!/usr/bin/env bash
# Build kernel_s5e.wasm, the kept sheet's fork of the spread walk (briefs/KEPT.md, B1): the fine law's fragments
# as build_s5s.sh stages them, the count's src_s5n/9v_count5.wat, and src_s5e/: 00_memory.wat, the fork 99_water5.wat in the place of the
# fine law's, and the new 9z_spread5.wat. The staged folder goes to build.sh, which takes fixed-width v128 and no
# relaxed SIMD for a folder that holds 99_water5.wat.
# S3c's staged copy has its prefix c_ read as c3_, for S3c's fragment and the clock's both name with c_
# (build_s5l.sh). Its file keeps its bytes, and the rename moves no instruction.
# usage: build_s5e.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s5e/, where a planted copy of any
#   other fragment takes the place of that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5e.wasm}")"
S5E="$(realpath -m -- "${2:-$HERE/src_s5e}")"
STAGE="$HERE/build/src_s5e_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in src_s5/96_table3n.wat src_s5/98_table4.wat src_s3c/95c_closed3.wat src_s5/9a_table5.wat \
  src_s5/9b_table5b.wat src_s5w/9c_walk5.wat src_s5t/9d_clock5.wat src_s5p/9e_phase5.wat src_s5f/9f_flow5.wat \
  src_s5k/9i_bench5.wat src_s5k/9j_table5k.wat src_s5l/9k_law5.wat src_s5l/9l_table5l.wat src_s5x/9x_cross5.wat \
  src_s5x/9w_fit5.wat src_s5x/9y_map5x.wat src_s5o/9v_look5.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$HERE"/src_s5j/*.wat "$STAGE/"
rm "$STAGE/9r_map5j.wat" "$STAGE/9u_map5j.wat"
cp "$HERE"/src_s5u/*.wat "$STAGE/"
cp "$HERE"/src_s5s/*.wat "$STAGE/"
cp "$HERE/src_s5n/9v_count5.wat" "$STAGE/"
cp "$S5E"/*.wat "$STAGE/"
sed -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat" > "$STAGE/95c_closed3.tmp"
mv "$STAGE/95c_closed3.tmp" "$STAGE/95c_closed3.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

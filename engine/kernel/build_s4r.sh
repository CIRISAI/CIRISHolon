#!/usr/bin/env bash
# Build kernel_s4r.wasm, what pulls an arm (briefs/PULLS.md, B1): the fine law's fragments as build_s5s.sh stages
# them, and src_s4r/: 00_memory.wat and the fork 9e_form5.wat in the place of S5s's, the new 9r_pulls4.wat, and the
# formed numbers 9n_pulls4.wat. The staged folder goes to build.sh, which takes fixed-width v128 and no relaxed SIMD
# for a folder that holds 99_water5.wat.
# S3c's staged copy has its prefix c_ read as c3_, for S3c's fragment and the clock's both name with c_
# (build_s5l.sh). Its file keeps its bytes, and the rename moves no instruction.
# usage: build_s4r.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4r/, where a planted copy of any
#   other fragment takes the place of that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4r.wasm}")"
S4R="$(realpath -m -- "${2:-$HERE/src_s4r}")"
STAGE="$HERE/build/src_s4r_$(basename "$OUT" .wasm)"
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
cp "$S4R"/*.wat "$STAGE/"
sed -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat" > "$STAGE/95c_closed3.tmp"
mv "$STAGE/95c_closed3.tmp" "$STAGE/95c_closed3.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

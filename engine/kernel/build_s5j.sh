#!/usr/bin/env bash
# Build kernel_s5j.wasm, the joined law of the kernel's own water (briefs/JOINED.md, B1): the looks' fragments as
# build_s5o.sh stages them, and src_s5j/: 00_memory.wat, the forks 99_water5.wat, 9s_sum5.wat, 9p_poly5.wat,
# 9q_fit5y.wat and 9t_fit5z.wat in the place of the older ones, the new 9w_seat5.wat, and the maps in the wide head,
# 9r_map5j.wat and 9u_map5j.wat, in the place of 9r_map5y.wat and 9u_map5z.wat. The staged folder goes to build.sh,
# which takes fixed-width v128 and no relaxed SIMD for a folder that holds 99_water5.wat.
# S3c's staged copy has its prefix c_ read as c3_, for S3c's fragment and the clock's both name with c_
# (build_s5l.sh). Its file keeps its bytes, and the rename moves no instruction.
# usage: build_s5j.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s5j/, where a planted copy of any
#   other fragment takes the place of that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5j.wasm}")"
S5J="$(realpath -m -- "${2:-$HERE/src_s5j}")"
STAGE="$HERE/build/src_s5j_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in src_s5/96_table3n.wat src_s5/98_table4.wat src_s3c/95c_closed3.wat src_s5/9a_table5.wat \
  src_s5/9b_table5b.wat src_s5w/9c_walk5.wat src_s5t/9d_clock5.wat src_s5p/9e_phase5.wat src_s5f/9f_flow5.wat \
  src_s5k/9i_bench5.wat src_s5k/9j_table5k.wat src_s5l/9k_law5.wat src_s5l/9l_table5l.wat src_s5x/9x_cross5.wat \
  src_s5x/9w_fit5.wat src_s5x/9y_map5x.wat src_s5o/9v_look5.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$S5J"/*.wat "$STAGE/"
sed -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat" > "$STAGE/95c_closed3.tmp"
mv "$STAGE/95c_closed3.tmp" "$STAGE/95c_closed3.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

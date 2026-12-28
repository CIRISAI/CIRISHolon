#!/usr/bin/env bash
# Build kernel_s4s.wasm, the arms' shared answer (briefs/SHARED.md, B1): the summed pull's fragments as build_s4m.sh
# stages them, and src_s4s/: 00_memory.wat in the place of S4m's, the new 9t_shared4.wat and the record
# 9m_shared4.wat. The staged folder goes to build.sh, which takes fixed-width v128 and no relaxed SIMD for a folder
# that holds 99_water5.wat.
# usage: build_s4s.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4s/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4s.wasm}")"
S4S="$(realpath -m -- "${2:-$HERE/src_s4s}")"
STAGE="$HERE/build/src_s4s_$(basename "$OUT" .wasm)"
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
cp "$HERE"/src_s4r/*.wat "$STAGE/"
cp "$HERE"/src_s4m/*.wat "$STAGE/"
cp "$S4S"/*.wat "$STAGE/"
sed -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat" > "$STAGE/95c_closed3.tmp"
mv "$STAGE/95c_closed3.tmp" "$STAGE/95c_closed3.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

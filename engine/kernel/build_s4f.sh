#!/usr/bin/env bash
# Build kernel_s4f.wasm, the triples' own pull on the field's own answer (briefs/OWN.md, B1): the shared answer's
# fragments as build_s4s.sh stages them, and src_s4f/: 00_memory.wat in the place of S4s's, the new 9z_own4.wat, its
# record 9m_own4.wat, and the records 9n_pulls4.wat, 9m_summed4.wat and 9m_shared4.wat in the places of S4r's, S4m's
# and S4s's. Two names are changed as the files are staged: the gathering of three waters and S4m's own pull each take
# an underscore, and 9z_own4.wat defines both names anew. The staged folder goes to build.sh, which takes fixed-width
# v128 and no relaxed SIMD for a folder that holds 99_water5.wat.
# usage: build_s4f.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s4f/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s4f.wasm}")"
S4F="$(realpath -m -- "${2:-$HERE/src_s4f}")"
STAGE="$HERE/build/src_s4f_$(basename "$OUT" .wasm)"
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
cp "$HERE"/src_s4s/*.wat "$STAGE/"
cp "$S4F"/*.wat "$STAGE/"
renamed() {  # file, name: the one definition of the name in the staged file takes an underscore
  [ "$(grep -c "^(func \$$2\b" "$STAGE/$1")" = 1 ] || { echo "build_s4f.sh: $1 defines $2 not once" >&2; exit 2; }
  sed -e "s/^(func \$$2\b/(func \$$2_/" "$STAGE/$1" > "$STAGE/$1.tmp"
  mv "$STAGE/$1.tmp" "$STAGE/$1"
}
renamed 9e_form5.wat sf_threes
renamed 9s_summed4.wat a_own
sed -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat" > "$STAGE/95c_closed3.tmp"
mv "$STAGE/95c_closed3.tmp" "$STAGE/95c_closed3.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

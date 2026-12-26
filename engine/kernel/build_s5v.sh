#!/usr/bin/env bash
# Build kernel_s5v.wasm, the book of the push and the flow's six numbers handed (briefs/SHEET.md, B1): the newest
# law's fragments, with src_s5v/9v_book5.wat beside them and src_s5v/9f_flow5.wat in the place of the flow's text.
#   1. S5y's fragments as build_s5y.sh stages them.
#   2. The law's folder over them, a file in the place of the file of its name: src_s5y/ itself, or a next law's.
#      --law takes the place of the default, and it stands more than once where a law lies on a law, the lowest first.
#   3. This tier's folder over all.
# The page of the book is the first past the law's memory. This script reads the law's pages in the staged
# 00_memory.wat, gives the module one more, and writes the page's address in the one global $VW5 of 9v_book5.wat.
# No other text of the law's or of this tier's is turned. S3c's staged copy has its prefix c_ read as c3_, as
# build_s5y.sh has it.
# usage: build_s5v.sh [out.wasm] [dir] [--law DIR]...
#   (dir is the plants': a planted copy of src_s5v/, where a planted copy of any other fragment takes the place of
#   that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
laws=(); rest=()
while [ $# -gt 0 ]; do
  case "$1" in
    --law) laws+=("$(realpath -m -- "${2:?--law takes a folder}")"); shift 2;;
    *) rest+=("$1"); shift;;
  esac
done
[ "${#laws[@]}" -gt 0 ] || laws=("$HERE/src_s5y")
OUT="$(realpath -m -- "${rest[0]:-$HERE/kernel_s5v.wasm}")"
S5V="$(realpath -m -- "${rest[1]:-$HERE/src_s5v}")"
STAGE="$HERE/build/src_s5v_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in src_s5/96_table3n.wat src_s5/98_table4.wat src_s3c/95c_closed3.wat src_s5/9a_table5.wat \
  src_s5/9b_table5b.wat src_s5w/9c_walk5.wat src_s5t/9d_clock5.wat src_s5p/9e_phase5.wat \
  src_s5k/9i_bench5.wat src_s5k/9j_table5k.wat src_s5l/9k_law5.wat src_s5l/9l_table5l.wat src_s5x/9x_cross5.wat \
  src_s5x/9w_fit5.wat src_s5x/9y_map5x.wat; do
  cp "$HERE/$f" "$STAGE/"
done
cp "$HERE"/src_s5y/*.wat "$STAGE/"
for d in "${laws[@]}"; do
  [ -d "$d" ] || { echo "build_s5v.sh: no folder $d" >&2; exit 2; }
  cp "$d"/*.wat "$STAGE/"
done
cp "$S5V"/*.wat "$STAGE/"
sed -i -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat"
# the page past the law's last
pages="$(sed -n 's/^(memory (export "memory") \([0-9]*\) \1)$/\1/p' "$STAGE/00_memory.wat")"
[ -n "$pages" ] || { echo "build_s5v.sh: the law's 00_memory.wat names no memory of one size" >&2; exit 2; }
at="$(printf '0x%X' $((pages * 65536)))"
sed -i "s/^(memory (export \"memory\") $pages $pages)\$/(memory (export \"memory\") $((pages + 1)) $((pages + 1)))/" \
  "$STAGE/00_memory.wat"
[ "$(grep -c '^(global \$VW5 i32 (i32.const 0x[0-9A-F]*))$' "$STAGE/9v_book5.wat")" = 1 ] ||
  { echo "build_s5v.sh: 9v_book5.wat has not one global \$VW5" >&2; exit 2; }
sed -i "s/^(global \$VW5 i32 (i32.const 0x[0-9A-F]*))\$/(global \$VW5 i32 (i32.const $at))/" "$STAGE/9v_book5.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
echo "law=$(printf '%s ' "${laws[@]##*/}")"
echo "page=$at of $((pages + 1)) pages"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

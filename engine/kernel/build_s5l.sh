#!/usr/bin/env bash
# Build kernel_s5l.wasm, the molecule's law (briefs/LAW.md, B1): the bench module's fragments unchanged but for S5's
# text, whose place the fork src_s5l/99_water5.wat takes; S3's nuclei and S4's tables, src_s5/96_table3n.wat and
# src_s5/98_table4.wat, unchanged; S3c's count, src_s3c/95c_closed3.wat; and src_s5l/: 00_memory.wat, the fork,
# 9k_law5.wat and the generated 9l_table5l.wat (pin5l writes it). The staged folder goes to build.sh, which takes
# fixed-width v128 and no relaxed SIMD for a folder that holds 99_water5.wat.
# S3c's fragment and the clock's (src_s5t/9d_clock5.wat) both name with the prefix c_, and six functions and three
# exports of the two are namesakes. S3c's staged copy has its prefix read as c3_: $c3_count, c3_nucleus and so on. Its
# file keeps its bytes, and the rename moves no instruction.
# usage: build_s5l.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s5l/, where a planted copy of any
#   other fragment takes the place of that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5l.wasm}")"
S5L="$(realpath -m -- "${2:-$HERE/src_s5l}")"
STAGE="$HERE/build/src_s5l_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in src_s5/96_table3n.wat src_s5/98_table4.wat src_s3c/95c_closed3.wat src_s5/9a_table5.wat \
  src_s5/9b_table5b.wat src_s5w/9c_walk5.wat src_s5t/9d_clock5.wat src_s5p/9e_phase5.wat src_s5f/9f_flow5.wat \
  src_s5k/9i_bench5.wat src_s5k/9j_table5k.wat; do cp "$HERE/$f" "$STAGE/"; done
cp "$S5L"/*.wat "$STAGE/"
sed -e 's/\$c_/$c3_/g' -e 's/"c_/"c3_/g' "$STAGE/95c_closed3.wat" > "$STAGE/95c_closed3.tmp"
mv "$STAGE/95c_closed3.tmp" "$STAGE/95c_closed3.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

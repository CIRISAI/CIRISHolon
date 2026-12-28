#!/usr/bin/env bash
# Build kernel_s5c.wasm, the count with the walk's step right (briefs/STEP.md, B1): every fragment of a law's module
# as the law's own build script stages it, unchanged, and src_s5c/: 00_memory.wat, the memory's size and the count's
# one address, and 9v_count5.wat, the count. A fork of build_s5n.sh, which builds S5n's count and stays as it is. The
# law is an argument, src_s5y by default, and build_<law>.sh is its script. The staged copy of the law's
# 00_memory.wat is without its line of the memory's size. The count's two numbers are written for S5y's 1,387 pages,
# and under a law of another size this script moves both by the difference.
# usage: build_s5c.sh [out.wasm] [dir] [law] [the law's own arguments ...]
#   dir   the plants': a planted copy of src_s5c/, where a planted copy of any fragment of the law takes the place of
#         that fragment; "" is src_s5c/ itself
#   law   src_<law> or <law>: build_<law>.sh beside this file is run
#   Every argument after the third goes to that script behind its out.wasm. One module then holds a law of the bank,
#   the book of the push and the count past the book's page, DIR what `node row5s.mjs fold DIR` writes:
#     bash build_s5c.sh out.wasm "" s5v --law DIR
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5c.wasm}")"
S5C="$(realpath -m -- "${2:-$HERE/src_s5c}")"
LAW="$(basename "${3:-src_s5y}")"; LAW="${LAW#src_}"
NAME="$(basename "$OUT" .wasm)"
STAGE="$HERE/build/src_s5c_$NAME"
UNDER="$HERE/build/${NAME}_under.wasm"
rm -rf "${STAGE:?}"
[ -f "$HERE/build_$LAW.sh" ] || { echo "build_s5c.sh: no script build_$LAW.sh" >&2; exit 2; }
bash "$HERE/build_$LAW.sh" "$UNDER" "${@:4}" > /dev/null
cp -r "$HERE/build/src_${LAW}_${NAME}_under" "$STAGE"
rm -rf "$UNDER" "$HERE/build/src_${LAW}_${NAME}_under" "$HERE/build/${NAME}_under.wat"
size='^(memory (export "memory") \([0-9]*\) [0-9]*)$'
pages="$(sed -n "s/$size/\1/p" "$STAGE/00_memory.wat")"
mine="$(sed -n "s/$size/\1/p" "$S5C/00_memory.wat")"
at="$(sed -n 's/^(global \$UW5  *i32 (i32.const \(0x[0-9A-F]*\)))$/\1/p' "$S5C/00_memory.wat")"
[ -n "$pages" ] && [ -n "$mine" ] && [ -n "$at" ] || {
  echo "build_s5c.sh: a memory line is not in its form" >&2; exit 2; }
most=$((mine - at / 65536 + pages))
sed -i "/$size/d" "$STAGE/00_memory.wat"
for f in "$S5C"/*.wat; do
  case "$(basename "$f")" in
    00_memory.wat)
      sed -e "s/$size/(memory (export \"memory\") $most $most)/" \
        -e "s/^\((global \$UW5  *i32 (i32.const \)0x[0-9A-F]*))\$/\1$(printf '0x%X' $((pages * 65536)))))/" \
        "$f" > "$STAGE/01_memory5c.wat";;
    *) cp "$f" "$STAGE/";;
  esac
done
grep -q "^(global \$UW5  *i32 (i32.const $(printf '0x%X' $((pages * 65536)))))\$" "$STAGE/01_memory5c.wat" || {
  echo "build_s5c.sh: the count does not stand past the law's last page" >&2; exit 2; }
bash "$HERE/build.sh" "$STAGE" "$OUT"
echo "law=$LAW pages=$pages count_at=$(printf '0x%X' $((pages * 65536))) memory=$most"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

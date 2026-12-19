#!/usr/bin/env bash
# Build tier PSL (SPEC_PARTNER_SPEED_L section 0): the fork of HAND-8's F3 light tier kernel_h8.wasm (sha256 91e5f2a6...,
# build_h8.sh at 2ecae604). The base fragments are taken from 2ecae604 (src/*.wat without 00_memory.wat,
# h5/00_memory.wat, h8/e0_hand5f.wat) and rebuilt by wat2wasm; every section of the rebuild other than custom sections
# must equal kernel_h8.wasm's at 2ecae604 (wasm-tools, which build.sh calls, writes one custom section more, "name").
# The fork replaces h5/00_memory.wat by psl/00_memory.wat (502 pages) and adds psl/f0_psl.wat; its first function bodies,
# data and other sections are checked against the rebuilt base by psl_sections.mjs.
# usage: build_psl.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KDIR="$(cd "$HERE/.." && pwd)"
OUT="${1:-$HERE/kernel_psl.wasm}"
case "$OUT" in /*) ;; *) OUT="$PWD/$OUT" ;; esac
BASE=2ecae604
WANT=91e5f2a664849f599fed2a6ec768c81a0b3feb5293eb0345e138b555ce5d92db
FEAT=(--disable-simd --disable-bulk-memory --disable-reference-types)
TMP="$KDIR/build/psl_base_$$"
rm -rf "${TMP:?}"
mkdir -p "$TMP/x" "$TMP/fb" "$TMP/fp"
git -C "$(git -C "$KDIR" rev-parse --show-toplevel)" archive "$BASE" \
  engine/kernel/src engine/kernel/h5/00_memory.wat engine/kernel/h8/e0_hand5f.wat engine/kernel/kernel_h8.wasm | tar -x -C "$TMP/x"
B="$TMP/x/engine/kernel"
GOT="$(shasum -a 256 "$B/kernel_h8.wasm" | cut -d' ' -f1)"
[ "$GOT" = "$WANT" ] || { echo "build_psl.sh: kernel_h8.wasm at $BASE is $GOT, not $WANT" >&2; exit 3; }
echo "kernel_h8.wasm at $BASE sha256=$GOT"
for f in "$B"/src/*.wat; do
  [ "$(basename "$f")" = "00_memory.wat" ] && continue
  cp "$f" "$TMP/fb/"; cp "$f" "$TMP/fp/"
done
cp "$B/h5/00_memory.wat" "$B/h8/e0_hand5f.wat" "$TMP/fb/"
cp "$B/h8/e0_hand5f.wat" "$TMP/fp/"
cp "$HERE/00_memory.wat" "$HERE/f0_psl.wat" "$TMP/fp/"
wrap() { echo '(module'; for f in "$1"/*.wat; do cat "$f"; echo; done; echo ')'; }
wrap "$TMP/fb" > "$TMP/base.wat"
wrap "$TMP/fp" > "$TMP/fork.wat"
wat2wasm "${FEAT[@]}" "$TMP/base.wat" -o "$TMP/base.wasm"
node "$HERE/psl_sections.mjs" base "$TMP/base.wasm" "$B/kernel_h8.wasm"
wat2wasm "${FEAT[@]}" "$TMP/fork.wat" -o "$TMP/fork.wasm"
wasm-validate "${FEAT[@]}" "$TMP/fork.wasm"
node "$HERE/psl_sections.mjs" fork "$TMP/fork.wasm" "$TMP/base.wasm" 502
mkdir -p "$(dirname "$OUT")"
cp "$TMP/fork.wasm" "$OUT"
rm -rf "${TMP:?}"
echo "size_bytes=$(wc -c < "$OUT" | tr -d ' ')"
shasum -a 256 "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

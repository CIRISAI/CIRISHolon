#!/usr/bin/env bash
# Build tier PS (SPEC_PARTNER_SPEED section 2): the fork of kernel_h8e2.wasm. The base fragments are taken from commit
# 1b2a7f68 (build_h5e.sh's tree: src/*.wat without 00_memory.wat, h5e/00_memory.wat, c0_beat2.wat, c1_table_l2.wat,
# f0_h5e.wat); the base is rebuilt first and must give kernel_h8e2's digest 2e0149ed..., so every certified function body
# is byte-equal. The fork replaces h5e/00_memory.wat by ps/00_memory.wat (503 pages) and adds ps/f9_ps_yukawa.wat.
# usage: build_ps.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KDIR="$(cd "$HERE/.." && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_ps.wasm}")"
BASE=1b2a7f68
WANT=2e0149ed55aebd9e27bee23a45cbd64e4fe1c2dc5f53f428a46e55ef4819afd8
TMP="$KDIR/build/ps_base_$$"
rm -rf "${TMP:?}"
mkdir -p "$TMP/x" "$TMP/fb" "$TMP/fp"
git -C "$(git -C "$KDIR" rev-parse --show-toplevel)" archive "$BASE" engine/kernel/src engine/kernel/h5e | tar -x -C "$TMP/x"
B="$TMP/x/engine/kernel"
for f in "$B"/src/*.wat; do
  [ "$(basename "$f")" = "00_memory.wat" ] && continue
  cp "$f" "$TMP/fb/"; cp "$f" "$TMP/fp/"
done
cp "$B/h5e/00_memory.wat" "$B/h5e/c0_beat2.wat" "$B/h5e/c1_table_l2.wat" "$TMP/fb/"
cp "$B/h5e/f0_h5e.wat" "$TMP/fb/f0_h5e.wat"
bash "$KDIR/build.sh" "$TMP/fb" "$TMP/base.wasm" > /dev/null
GOT="$(sha256sum "$TMP/base.wasm" | cut -d' ' -f1)"
[ "$GOT" = "$WANT" ] || { echo "build_ps.sh: base digest $GOT, not kernel_h8e2's $WANT" >&2; exit 3; }
echo "base=kernel_h8e2 sha256=$GOT"
cp "$HERE/00_memory.wat" "$B/h5e/c0_beat2.wat" "$B/h5e/c1_table_l2.wat" "$TMP/fp/"
cp "$B/h5e/f0_h5e.wat" "$TMP/fp/f0_h5e.wat"
cp "$HERE/f9_ps_yukawa.wat" "$TMP/fp/"
bash "$KDIR/build.sh" "$TMP/fp" "$OUT"
rm -rf "${TMP:?}"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

#!/usr/bin/env bash
# SPEC_S1X amendment 8, amendment 5: build lane W3, the fork. Every fragment of engine/kernel/src but 00_memory.wat, byte for byte,
# lane W2's unit fork_dl2/g0_dl2walk.wat byte for byte, this directory's 00_memory.wat (the memory line 3140) and g0_tf3walk.wat,
# wrapped in (module ...) in name order.
# usage: fork_tf3/build.sh [out.wasm] [--base | --w2]   --base: the base's own 00_memory.wat and no unit (rebuilds 2275b5d1);
#        --w2: lane W2's own 00_memory.wat and its unit alone (rebuilds 48932bc1)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$HERE/../src"
W2="$HERE/../fork_dl2"
OUT="$(realpath -m -- "${1:-$HERE/kernel_tf3.wasm}")"
MODE="${2:-}"
TMP="$(mktemp -d)"; trap 'rm -rf "${TMP:?}"' EXIT
for f in "$SRC"/*.wat; do n=$(basename "$f"); [ "$n" = 00_memory.wat ] && continue; cp "$f" "$TMP/$n"; done
case "$MODE" in
  --base) cp "$SRC/00_memory.wat" "$TMP/00_memory.wat" ;;
  --w2) cp "$W2/00_memory.wat" "$TMP/00_memory.wat"; cp "$W2/g0_dl2walk.wat" "$TMP/g0_dl2walk.wat" ;;
  *) cp "$HERE/00_memory.wat" "$TMP/00_memory.wat"; cp "$W2/g0_dl2walk.wat" "$TMP/g0_dl2walk.wat"; cp "$HERE/g0_tf3walk.wat" "$TMP/g0_tf3walk.wat" ;;
esac
shopt -s nullglob
frags=("$TMP"/*.wat)
{ echo '(module'; for f in "${frags[@]}"; do cat "$f"; echo; done; echo ')'; } > "$TMP/k.wat"
wasm-tools parse "$TMP/k.wat" -o "$OUT"
wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
echo "size_bytes=$(wc -c < "$OUT") sha256=$(sha256sum "$OUT" | cut -d' ' -f1) imports=$(wasm-tools print "$OUT" | grep -c '(import' || true)"

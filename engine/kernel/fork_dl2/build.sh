#!/usr/bin/env bash
# SPEC_S1X amendment 8, amendment 6: build lane W2, the fork. Every fragment of engine/kernel/src but 00_memory.wat, byte for byte,
# with this directory's 00_memory.wat (the memory line 2176) and g0_dl2walk.wat, wrapped in (module ...) in name order.
# usage: fork_dl2/build.sh [out.wasm] [--base]   --base: the base's own 00_memory.wat and no unit (XD0 (b): rebuilds the base)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$HERE/../src"
OUT="$(realpath -m -- "${1:-$HERE/kernel_dl2.wasm}")"
BASE="${2:-}"
TMP="$(mktemp -d)"; trap 'rm -rf "${TMP:?}"' EXIT
for f in "$SRC"/*.wat; do n=$(basename "$f"); [ "$n" = 00_memory.wat ] && continue; cp "$f" "$TMP/$n"; done
if [ "$BASE" = "--base" ]; then cp "$SRC/00_memory.wat" "$TMP/00_memory.wat"; else cp "$HERE/00_memory.wat" "$TMP/00_memory.wat"; cp "$HERE/g0_dl2walk.wat" "$TMP/g0_dl2walk.wat"; fi
shopt -s nullglob
frags=("$TMP"/*.wat)
{ echo '(module'; for f in "${frags[@]}"; do cat "$f"; echo; done; echo ')'; } > "$TMP/k.wat"
wasm-tools parse "$TMP/k.wat" -o "$OUT"
wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
echo "size_bytes=$(wc -c < "$OUT") sha256=$(sha256sum "$OUT" | cut -d' ' -f1) imports=$(wasm-tools print "$OUT" | grep -c '(import' || true)"

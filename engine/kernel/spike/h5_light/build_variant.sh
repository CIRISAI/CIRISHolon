#!/usr/bin/env bash
# Spike build: kernel_h5 fragments with a replacement e0 (and optionally d0) fragment. Writes only under this dir.
# usage: build_variant.sh <e0.wat> <out.wasm> [d0.wat]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
K="$(cd "$HERE/../.." && pwd)"
E0="$(realpath "$1")"; OUT="$(realpath -m "$2")"; D0="${3:-$K/src/d0_hand1.wat}"; D0="$(realpath "$D0")"
WAT="$HERE/build/$(basename "$OUT" .wasm).wat"
mkdir -p "$HERE/build"
{
  echo '(module'
  cat "$K/h5/00_memory.wat"; echo
  for f in "$K"/src/*.wat; do
    b="$(basename "$f")"
    [ "$b" = "00_memory.wat" ] && continue
    if [ "$b" = "d0_hand1.wat" ]; then cat "$D0"; else cat "$f"; fi
    echo
  done
  cat "$E0"; echo
  echo ')'
} > "$WAT"
wasm-tools parse "$WAT" -o "$OUT"
wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
echo "built $OUT sha256=$(sha256sum "$OUT" | cut -d' ' -f1) imports=$(wasm-tools print "$OUT" | grep -c '(import' || true)"

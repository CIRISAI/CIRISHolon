#!/usr/bin/env bash
# HAND-1's kernel.wasm rebuilt in the spike dir with a replacement d0 fragment; then HAND-1's own gates on it
set -euo pipefail
cd "$(dirname "$0")"; K="$(cd ../.. && pwd)"
D0="$(realpath "$1")"; OUT="$(realpath -m "$2")"
FR="$PWD/build/h1_frags_$(basename "$OUT" .wasm)"; rm -rf "${FR:?}"; mkdir -p "$FR"
cp "$K"/src/*.wat "$FR/"; cp "$D0" "$FR/d0_hand1.wat"
WAT="$PWD/build/$(basename "$OUT" .wasm).wat"
{ echo '(module'; for f in "$FR"/*.wat; do cat "$f"; echo; done; echo ')'; } > "$WAT"
wasm-tools parse "$WAT" -o "$OUT"
wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
echo "built $OUT"

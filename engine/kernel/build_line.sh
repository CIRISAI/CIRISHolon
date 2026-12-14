#!/usr/bin/env bash
# Build tier LINE (SPEC_LINE.md): wrap src_line/*.wat, in name order, in (module ... ), parse,
# validate against the regime (core f64/f32/i32/i64 only), report the size, imports and digest.
# usage: build_line.sh [fragment_dir] [out.wasm]   (relative paths are taken from the caller's cwd)
set -euo pipefail

abs() { realpath -m -- "$1"; }
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="$(abs "${1:-$HERE/src_line}")"
OUT="$(abs "${2:-$HERE/kernel_line.wasm}")"
cd "$HERE"

[ -d "$SRC" ] || { echo "build_line.sh: no fragment directory $SRC" >&2; exit 2; }
mkdir -p build "$(dirname "$OUT")"
WAT="build/$(basename "$OUT" .wasm).wat"

shopt -s nullglob
frags=("$SRC"/*.wat)
[ "${#frags[@]}" -gt 0 ] || { echo "build_line.sh: no .wat fragments in $SRC" >&2; exit 2; }

{
  echo '(module'
  for f in "${frags[@]}"; do cat "$f"; echo; done
  echo ')'
} > "$WAT"

wasm-tools parse "$WAT" -o "$OUT"
wasm-tools validate --features=-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"

size=$(wc -c < "$OUT")
imports=$(wasm-tools print "$OUT" | grep -c '(import' || true)
echo "size_bytes=$size"
echo "imports=$imports"
echo "sha256=$(sha256sum "$OUT" | cut -d' ' -f1)"

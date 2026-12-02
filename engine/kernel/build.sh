#!/usr/bin/env bash
# Build the kernel: wrap src/*.wat in (module ... ), parse, validate, report.
# usage: build.sh [fragment_dir] [out.wasm]   (relative paths are taken from the caller's cwd)
set -euo pipefail

abs() { realpath -m -- "$1"; }
SRC="$(abs "${1:-$(dirname "${BASH_SOURCE[0]}")/src}")"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(abs "${2:-$HERE/kernel.wasm}")"
cd "$HERE"

[ -d "$SRC" ] || { echo "build.sh: no fragment directory $SRC" >&2; exit 2; }
mkdir -p build "$(dirname "$OUT")"
WAT="build/$(basename "$OUT" .wasm).wat"

shopt -s nullglob
frags=("$SRC"/*.wat)
[ "${#frags[@]}" -gt 0 ] || { echo "build.sh: no .wat fragments in $SRC" >&2; exit 2; }

{
  echo '(module'
  for f in "${frags[@]}"; do cat "$f"; echo; done
  echo ')'
} > "$WAT"

wasm-tools parse "$WAT" -o "$OUT"
# the regime (SPEC §2): core f64/f32/i32/i64 only
wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"

size=$(wc -c < "$OUT")
imports=$(wasm-tools print "$OUT" | grep -c '(import' || true)
echo "size_bytes=$size"
echo "imports=$imports"

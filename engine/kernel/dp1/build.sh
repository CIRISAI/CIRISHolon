#!/usr/bin/env bash
# Build tier DP1: parse, validate in the regime (no SIMD, threads, bulk memory, reference types), report imports.
# usage: build.sh [in.wat] [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
IN="${1:-$HERE/86_drive_program1.wat}"
OUT="${2:-$HERE/dp1.wasm}"
wasm-tools parse "$IN" -o "$OUT"
wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
echo "size_bytes=$(wc -c < "$OUT")"
echo "imports=$(wasm-tools print "$OUT" | grep -c '(import' || true)"

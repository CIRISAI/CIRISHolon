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
# SPEC_GOLDWORM section 5: 00_memory_gw.wat is the standalone gw.wasm's memory fragment; where 00_memory.wat is present
# (the joined kernel) it is left out, so the joined module is the same text it was before the file existed.
# WATER-WALK-1 section 8: tier W0 is forked onto pages of its own, its page map 00_memory_ww.wat and its fragment
# w0_waterwalk.wat built alone by build_ww.sh; the joined kernel leaves both out, so it is the text it was.
if [ -f "$SRC/00_memory.wat" ]; then
  kept=(); for f in "${frags[@]}"; do
    case "$(basename "$f")" in 00_memory_gw.wat|00_memory_ww.wat|w0_waterwalk.wat) ;; *) kept+=("$f");; esac
  done; frags=("${kept[@]}")
fi

{
  echo '(module'
  for f in "${frags[@]}"; do cat "$f"; echo; done
  echo ')'
} > "$WAT"

wasm-tools parse "$WAT" -o "$OUT"
# the regime (SPEC §2): core f64/f32/i32/i64 only. S5's own module (a source folder holding 99_water5.wat) also
# takes fixed-width v128 and never relaxed SIMD (SPEC_S5 Amendment 11 item 1). KERNEL_SKIP_VALIDATE=1 leaves the
# check to the gate: plants5.mjs sets it for the one plant whose fault is the regime itself.
FEATURES=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types
if [ -f "$SRC/99_water5.wat" ]; then FEATURES=-relaxed-simd,-bulk-memory,-threads,-reference-types; fi
if [ "${KERNEL_SKIP_VALIDATE:-0}" != 1 ]; then wasm-tools validate --features="$FEATURES" "$OUT"; fi

size=$(wc -c < "$OUT")
imports=$(wasm-tools print "$OUT" | grep -c '(import' || true)
echo "size_bytes=$size"
echo "imports=$imports"

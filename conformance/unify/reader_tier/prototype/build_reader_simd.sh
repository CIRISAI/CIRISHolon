#!/usr/bin/env bash
#
# Build the reader tier of the relational SIMD family.
#
# Usage:
#   ./build_reader_simd.sh
#   ./build_reader_simd.sh <family_fragments> <reader_fragments> <out.wasm>
#
# The family's three fragments are read where they are and are not
# copied: the first 48 pages and every rs_* and fd_* export are the
# family's. The reader's two fragments add pages 48 to 548.
#
# No relaxed SIMD. No bulk memory. No threads. No reference types.
# No imports. Memory is the module's own: 549 pages, fixed.
#
# READER_BUILD_DIR names where the joined text is written
# (default: build/ beside this script, which git ignores).
#
set -euo pipefail

export LC_ALL=C

abs() {
    realpath -m -- "$1"
}

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

pages=549
features=-relaxed-simd,-bulk-memory,-threads,-reference-types
family_exports=42
reader_exports=17

FAM="$(abs "${1:-$HERE/src_relational_simd}")"
SRC="$(abs "${2:-$HERE/src_reader_simd}")"
OUT="$(abs "${3:-$HERE/kernel_reader_simd.wasm}")"
BUILD="$(abs "${READER_BUILD_DIR:-$HERE/build}")"

for d in "$FAM" "$SRC"; do
    if [[ ! -d "$d" ]]; then
        echo "build_reader_simd.sh: no fragment directory: $d" >&2
        exit 2
    fi
done

command -v wasm-tools >/dev/null || {
    echo "build_reader_simd.sh: wasm-tools not found" >&2
    exit 2
}

mkdir -p "$BUILD" "$(dirname "$OUT")"

WAT="$BUILD/$(basename "$OUT" .wasm).wat"
PRINT="$BUILD/$(basename "$OUT" .wasm).printed.wat"

frags=(
    "$FAM/00_memory_simd.wat"
    "$FAM/20_encounter_simd.wat"
    "$FAM/50_marks_simd.wat"
    "$SRC/60_reader_simd.wat"
    "$SRC/70_reader_marks_simd.wat"
)

for f in "${frags[@]}"; do
    if [[ ! -f "$f" ]]; then
        echo "build_reader_simd.sh: missing fragment: $f" >&2
        exit 2
    fi
done

memline='(memory (export "memory") 48 48)'
found="$(cat "${frags[@]}" | grep -c -x -F "$memline" || true)"
if [[ "$found" != 1 ]]; then
    echo "FAIL: the family's memory line occurs $found times, not once" >&2
    exit 1
fi

{
    printf '(module\n'

    for f in "${frags[@]}"; do
        sed "s/^(memory (export \"memory\") 48 48)/(memory (export \"memory\") $pages $pages)/" "$f"
        printf '\n'
    done

    printf ')\n'
} > "$WAT"

wasm-tools parse "$WAT" -o "$OUT"

wasm-tools validate \
    --features="$features" \
    "$OUT"

wasm-tools print "$OUT" > "$PRINT"

imports="$(grep -c '(import' "$PRINT" || true)"

if [[ "$imports" != 0 ]]; then
    echo "FAIL: unexpected import count: $imports" >&2
    exit 1
fi

if ! grep -q "(memory (;0;) $pages $pages)" "$PRINT"; then
    echo "FAIL: memory is not $pages fixed pages" >&2
    exit 1
fi

if ! grep -q 'f64x2\.mul' "$PRINT"; then
    echo "FAIL: vector physics missing" >&2
    exit 1
fi

if ! grep -q 'f32x4\.demote_f64x2_zero' "$PRINT"; then
    echo "FAIL: vector mark conversion missing" >&2
    exit 1
fi

if grep -Eq \
    'memory\.copy|memory\.fill|memory\.init|data\.drop|relaxed_|atomic\.' \
    "$PRINT"
then
    echo "FAIL: forbidden instruction" >&2
    exit 1
fi

exports="$(grep -c '(export "' "$PRINT" || true)"
rd="$(grep -c '(export "rd_' "$PRINT" || true)"

if [[ "$rd" != "$reader_exports" ]]; then
    echo "FAIL: $rd rd_ exports, not $reader_exports" >&2
    exit 1
fi

if [[ "$exports" != $((family_exports + reader_exports)) ]]; then
    echo "FAIL: $exports exports, not $((family_exports + reader_exports))" >&2
    exit 1
fi

size="$(wc -c < "$OUT")"
digest="$(sha256sum "$OUT" | cut -d' ' -f1)"

printf 'kernel=reader_simd\n'
printf 'size_bytes=%s\n' "$size"
printf 'imports=%s\n' "$imports"
printf 'exports=%s\n' "$exports"
printf 'pages=%s\n' "$pages"
printf 'max_side=54\n'
printf 'max_tiers=4\n'
printf 'mark_stride=52\n'
printf 'max_marks=2048\n'
printf 'sha256=%s\n' "$digest"

wasm-tools --version

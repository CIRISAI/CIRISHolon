#!/usr/bin/env bash
#
# Build the standalone CIRISHolon relational SIMD kernel.
#
# Usage:
#   ./build_relational_simd.sh
#   ./build_relational_simd.sh src_relational_simd out.wasm
#   ./build_relational_simd.sh --contact
#
# No relaxed SIMD.
# No bulk memory.
# No threads.
# No reference types.
# No host imports.
#
set -euo pipefail

export LC_ALL=C

abs() {
    realpath -m -- "$1"
}

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

tier=relational_simd
pages=48
if [[ ${1:-} == --contact ]]; then
    tier=contact_simd
    pages=160
    set -- "$HERE/src_relational_simd" "$HERE/kernel_contact_simd.wasm"
fi

SRC="$(abs "${1:-$HERE/src_relational_simd}")"
OUT="$(abs "${2:-$HERE/kernel_relational_simd.wasm}")"

cd "$HERE"

if [[ ! -d "$SRC" ]]; then
    echo "build_relational_simd.sh: no fragment directory: $SRC" >&2
    exit 2
fi

command -v wasm-tools >/dev/null || {
    echo "build_relational_simd.sh: wasm-tools not found" >&2
    exit 2
}

mkdir -p build "$(dirname "$OUT")"

WAT="build/$(basename "$OUT" .wasm).wat"
PRINT="build/$(basename "$OUT" .wasm).printed.wat"

frags=(
    "$SRC/00_memory_simd.wat"
    "$SRC/20_encounter_simd.wat"
    "$SRC/50_marks_simd.wat"
)
if [[ $tier == contact_simd ]]; then
    frags+=("$HERE/src_contact_simd/contact.wat")
fi

for f in "${frags[@]}"; do
    if [[ ! -f "$f" ]]; then
        echo "build_relational_simd.sh: missing fragment: $f" >&2
        exit 2
    fi
done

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
    --features=-relaxed-simd,-bulk-memory,-threads,-reference-types \
    "$OUT"

wasm-tools print "$OUT" > "$PRINT"

imports="$(grep -c '(import' "$PRINT" || true)"

if [[ "$imports" != 0 ]]; then
    echo "FAIL: nonzero import count: $imports" >&2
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

size="$(wc -c < "$OUT")"
digest="$(sha256sum "$OUT" | cut -d' ' -f1)"

printf 'kernel=%s\n' "$tier"
printf 'size_bytes=%s\n' "$size"
printf 'imports=%s\n' "$imports"
printf 'pages=%s\n' "$pages"
printf 'nmax=729\n'
printf 'mark_stride=52\n'
printf 'max_marks=2048\n'
printf 'sha256=%s\n' "$digest"

wasm-tools --version

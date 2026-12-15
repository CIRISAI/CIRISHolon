#!/usr/bin/env bash
#
# Build the standalone CIRISHolon relational SIMD kernel.
#
# Usage:
#   ./build_relational_simd.sh
#   ./build_relational_simd.sh src_relational_simd out.wasm
#   ./build_relational_simd.sh --contact
#   ./build_relational_simd.sh --walkers
#   ./build_relational_simd.sh --collective
#
# No relaxed SIMD.
# No bulk memory.
# Shared linear memory only for --walkers; barriers are in the host.
# No reference types.
# No host function imports.
#
set -euo pipefail

export LC_ALL=C

abs() {
    realpath -m -- "$1"
}

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ ${1:-} == --collective ]]; then
    cd "$HERE"
    out=kernel_collective_simd.wasm
    wasm-tools parse src_collective_simd/collective.wat -o "$out"
    wasm-tools validate --features=-relaxed-simd,-bulk-memory,-reference-types "$out"
    wc -c "$out"
    sha256sum "$out"
    exit 0
fi

tier=relational_simd
pages=48
features=-relaxed-simd,-bulk-memory,-threads,-reference-types
expected=0
if [[ ${1:-} == --walkers ]]; then
    tier=walkers_simd
    pages=160
    features=-relaxed-simd,-bulk-memory,-reference-types
    expected=1
    set -- "$HERE/src_relational_simd" "$HERE/kernel_walkers_simd.wasm"
fi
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
if [[ $tier != relational_simd ]]; then
    frags+=("$HERE/src_contact_simd/contact.wat")
fi
if [[ $tier == walkers_simd ]]; then
    frags+=("$HERE/src_contact_simd/walkers.wat")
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
        if [[ $tier == walkers_simd ]]; then
            sed 's/^(memory (export "memory") 48 48)/(import "env" "memory" (memory 160 49152 shared)) (export "memory" (memory 0))/' "$f"
        else
            sed "s/^(memory (export \"memory\") 48 48)/(memory (export \"memory\") $pages $pages)/" "$f"
        fi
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

if [[ "$imports" != "$expected" ]]; then
    echo "FAIL: unexpected import count: $imports" >&2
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
if [[ $tier == walkers_simd ]]; then
    printf 'min_pages=160\nmax_pages=49152\nmax_exact_walkers=6\n'
else
    printf 'pages=%s\n' "$pages"
fi
printf 'nmax=729\n' # legacy rs_* trajectories, not the exact state
printf 'mark_stride=52\n'
printf 'max_marks=2048\n'
printf 'sha256=%s\n' "$digest"

wasm-tools --version

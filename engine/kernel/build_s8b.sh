#!/usr/bin/env bash
# Build kernel_s8b.wasm, the splash (briefs/STUFF.md): src_s8b/ alone, its own memory and its own exports.
# Nothing of an older module is in it. build.sh joins the fragments, its own check off, for that check allows no
# v128. The check here allows fixed-width v128 and refuses relaxed SIMD, bulk memory, threads and reference types.
# KERNEL_SKIP_VALIDATE=1 leaves the check to the gate, for a plant whose fault is the regime itself.
# usage: build_s8b.sh [out.wasm] [dir]
#   (dir is the plants': a planted copy of src_s8b/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s8b.wasm}")"
S8B="$(realpath -m -- "${2:-$HERE/src_s8b}")"
KERNEL_SKIP_VALIDATE=1 bash "$HERE/build.sh" "$S8B" "$OUT"
if [ "${KERNEL_SKIP_VALIDATE:-0}" != 1 ]; then
  wasm-tools validate --features=simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "$OUT"
fi
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

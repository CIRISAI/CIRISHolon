#!/usr/bin/env bash
# Build kernel_s5a.wasm, the final law's module (briefs/EIGHT.md, B11): the spread walk's fragments as build_s5g.sh
# stages them, with the fragments of src_s5a/ laid over src_s5g/'s. src_s5a/ holds 9n_numbers5.wat, the law's numbers
# as map5a.mjs --lay writes them. No instruction changes: staged with law 7's numbers the build writes
# kernel_s5g.wasm byte for byte.
# usage: build_s5a.sh [out.wasm] [dir]   (dir is a folder whose fragments take the place of src_s5a/'s)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5a.wasm}")"
S5A="$(realpath -m -- "${2:-$HERE/src_s5a}")"
OVER="$HERE/build/over_s5a_$(basename "$OUT" .wasm)"
[ -d "$S5A" ] || { echo "build_s5a.sh: no fragment directory $S5A" >&2; exit 2; }
rm -rf "${OVER:?}"
mkdir -p "$OVER"
cp "$HERE"/src_s5g/*.wat "$OVER/"
cp "$S5A"/*.wat "$OVER/"
bash "$HERE/build_s5g.sh" "$OUT" "$OVER"
rm -rf "${OVER:?}" "$HERE/build/src_s5g_$(basename "$OUT" .wasm)"

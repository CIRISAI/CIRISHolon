#!/usr/bin/env bash
# Build kernel_s5a.wasm, law 8's text (briefs/EIGHT.md, B9): the fine law's fragments as build_s5s.sh stages them,
# with the fragments of src_s5a/ laid over src_s5s/'s. src_s5a/ holds 9n_numbers5.wat, law 8's numbers as
# map5a.mjs --lay writes them. No instruction changes: staged with law 7's numbers the build writes kernel_s5s.wasm
# byte for byte.
# usage: build_s5a.sh [out.wasm] [dir]   (dir is a folder whose fragments take the place of src_s5a/'s)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5a.wasm}")"
S5A="$(realpath -m -- "${2:-$HERE/src_s5a}")"
OVER="$HERE/build/over_s5a_$(basename "$OUT" .wasm)"
[ -d "$S5A" ] || { echo "build_s5a.sh: no fragment directory $S5A" >&2; exit 2; }
rm -rf "${OVER:?}"
mkdir -p "$OVER"
cp "$HERE"/src_s5s/*.wat "$OVER/"
cp "$S5A"/*.wat "$OVER/"
bash "$HERE/build_s5s.sh" "$OUT" "$OVER"
rm -rf "${OVER:?}" "$HERE/build/src_s5s_$(basename "$OUT" .wasm)"

#!/usr/bin/env bash
# Build kernel_s6a.wasm, the beat of the cube's flow whose slip carries the motion of what it moves
# (briefs/TOW.md, T1): S5h's module as build_s5h.sh makes it, with src_s6a/'s one fragment, the beat
# 9h_beat5.wat, in the place of S5h's. Nothing else of S5h's changes.
# usage: build_s6a.sh [out.wasm] [dir]
#   (dir is the plants': a planted copy of src_s6a/, where a planted copy of any other fragment takes the place of
#   that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s6a.wasm}")"
S6A="$(realpath -m -- "${2:-$HERE/src_s6a}")"
TREE="$HERE/build/s6a_$(basename "$OUT" .wasm)"
rm -rf "${TREE:?}"
mkdir -p "$TREE"
cp "$HERE"/src_s5h/*.wat "$TREE/"
cp "$S6A"/*.wat "$TREE/"
bash "$HERE/build_s5h.sh" "$OUT" "$TREE"

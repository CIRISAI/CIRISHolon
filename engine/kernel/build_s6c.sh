#!/usr/bin/env bash
# Build kernel_s6c.wasm, the cube's flow in which the composites open to the air stand at the air's push
# (briefs/OPEN.md, O1): S5h's module as build_s5h.sh makes it, with src_s6a/'s beat 9h_beat5.wat and src_s6c/'s flow
# 9f_flow5.wat in the places of S5h's two. Nothing else of S5h's changes.
# usage: build_s6c.sh [out.wasm] [dir]
#   (dir is the plants': a planted copy of src_s6c/, where a planted copy of any other fragment takes the place of
#   that fragment)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s6c.wasm}")"
S6C="$(realpath -m -- "${2:-$HERE/src_s6c}")"
TREE="$HERE/build/s6c_$(basename "$OUT" .wasm)"
rm -rf "${TREE:?}"
mkdir -p "$TREE"
cp "$HERE"/src_s5h/*.wat "$TREE/"
cp "$HERE"/src_s6a/*.wat "$TREE/"
cp "$S6C"/*.wat "$TREE/"
bash "$HERE/build_s5h.sh" "$OUT" "$TREE"

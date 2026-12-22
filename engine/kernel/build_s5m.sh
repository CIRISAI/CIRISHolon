#!/usr/bin/env bash
# Build the mesh module of S5m (SPEC_S5.md Amendment 21 item 1; SCAFFOLD.md section 15.7): kernel_s5m.wasm is
# src_s5m/00_memory.wat (its own memory fragment: 503 pages, the regions for 1,296 molecules above S5's pages) with
# src_s5/99_water5.wat and S5's two generated tables, src_s5/9a_table5.wat and src_s5/9b_table5b.wat. The S5 text is
# one file for both modules; this script copies the four fragments into build/src_s5m/ and hands that to build.sh.
# The module holds no S0 to S4 text. kernel_s5.wasm is build_s5.sh's, from src_s5/ whole.
# usage: build_s5m.sh [out.wasm] [s5_fragment_dir] [mesh_memory_fragment]
#   (the second and third arguments are the plants': a planted copy of src_s5/, a planted src_s5m/00_memory.wat)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5m.wasm}")"
S5="$(realpath -m -- "${2:-$HERE/src_s5}")"
MEM="$(realpath -m -- "${3:-$HERE/src_s5m/00_memory.wat}")"
STAGE="$HERE/build/src_s5m_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$MEM" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$S5/$f" "$STAGE/$f"; done
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

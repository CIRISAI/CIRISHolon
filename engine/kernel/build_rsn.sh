#!/usr/bin/env bash
# Build the reasoning module (briefs/REASON.md part 4.2): kernel_rsn.wasm is src_rsn/00_memory.wat (the clock
# module's memory fragment at 578 pages, with the reasoning process's regions above the clock's), the clock
# module's five other fragments unchanged, src_s5/99_water5.wat, src_s5/9a_table5.wat, src_s5/9b_table5b.wat,
# src_s5w/9c_walk5.wat and src_s5t/9d_clock5.wat, and src_rsn/9f_reason5.wat, the process. This script copies the
# seven into build/src_rsn_<out>/ and hands that to build.sh. kernel_s5t.wasm is build_s5t.sh's.
# usage: build_rsn.sh [out.wasm] [reason_fragment_dir]
#   (the last is the planted faults': a planted copy of src_rsn/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_rsn.wasm}")"
RSN="$(realpath -m -- "${2:-$HERE/src_rsn}")"
STAGE="$HERE/build/src_rsn_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$RSN/00_memory.wat" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$HERE/src_s5/$f" "$STAGE/$f"; done
cp "$HERE/src_s5w/9c_walk5.wat" "$STAGE/9c_walk5.wat"
cp "$HERE/src_s5t/9d_clock5.wat" "$STAGE/9d_clock5.wat"
cp "$RSN/9f_reason5.wat" "$STAGE/9f_reason5.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

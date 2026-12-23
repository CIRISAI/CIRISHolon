#!/usr/bin/env bash
# Build the clock module of S5t (briefs/CLOCK.md B1): kernel_s5t.wasm is src_s5t/00_memory.wat (the walk module's
# memory fragment at 571 pages, with the clock's six regions above BANK5's end), src_s5/99_water5.wat, S5's two
# generated tables, src_s5/9a_table5.wat and src_s5/9b_table5b.wat, src_s5w/9c_walk5.wat, the fold, and
# src_s5t/9d_clock5.wat, the clock. The five shared fragments are the other modules' own files; this script
# copies the six into build/src_s5t_<out>/ and hands that to build.sh. kernel_s5.wasm is build_s5.sh's,
# kernel_s5m.wasm build_s5m.sh's and kernel_s5w.wasm build_s5w.sh's.
# usage: build_s5t.sh [out.wasm] [s5_fragment_dir] [walk_fragment_dir] [clock_fragment_dir]
#   (the last three are the planted faults': planted copies of src_s5/, src_s5w/ and src_s5t/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5t.wasm}")"
S5="$(realpath -m -- "${2:-$HERE/src_s5}")"
S5W="$(realpath -m -- "${3:-$HERE/src_s5w}")"
S5T="$(realpath -m -- "${4:-$HERE/src_s5t}")"
STAGE="$HERE/build/src_s5t_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
cp "$S5T/00_memory.wat" "$STAGE/00_memory.wat"
for f in 99_water5.wat 9a_table5.wat 9b_table5b.wat; do cp "$S5/$f" "$STAGE/$f"; done
cp "$S5W/9c_walk5.wat" "$STAGE/9c_walk5.wat"
cp "$S5T/9d_clock5.wat" "$STAGE/9d_clock5.wat"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

#!/usr/bin/env bash
# WATER-WALK-1 section 8: tier W0's own module kernel_ww.wasm, its page map src/00_memory_ww.wat (2,049 pages) and its
# fragment src/w0_waterwalk.wat, built by build.sh (parse, validate without SIMD, bulk memory, threads or reference
# types, count the imports). The joined kernel.wasm leaves both files out (build.sh). usage: build_ww.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_ww.wasm}")"
STAGE="$HERE/build/ww_src"
rm -rf "${STAGE:?}"; mkdir -p "$STAGE"
cp "$HERE/src/00_memory_ww.wat" "$HERE/src/w0_waterwalk.wat" "$STAGE/"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

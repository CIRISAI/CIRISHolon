#!/usr/bin/env bash
# SPEC_GOLDWORM section 5: the standalone gw.wasm, the same fragments as the joined kernel's lane GW (01_splitmix.wat,
# g0_goldworm.wat) with src/00_memory_gw.wat in place of 00_memory.wat (126 pages, $HEADGW = 0x10000). build.sh builds it.
# usage: build_gw.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/gw.wasm}")"
STAGE="$HERE/build/gw_src"
rm -rf "${STAGE:?}"; mkdir -p "$STAGE"
cp "$HERE/src/00_memory_gw.wat" "$HERE/src/01_splitmix.wat" "$HERE/src/g0_goldworm.wat" "$STAGE/"
bash "$HERE/build.sh" "$STAGE" "$OUT"

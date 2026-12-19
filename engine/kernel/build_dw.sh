#!/usr/bin/env bash
# Build lane D-W (SPEC_S1X amendment 9, RIPPLES-3) on its own module, byte-identical to its certified kernel: src_dw/ is
# omega/ripples-reads's src/ at 976ff8db (D-W on pages 1785 to 5787, HEADDW = 0x6F90000, memory 5788; steps 1 and 2
# certified, kernel 4134a5bc), built by build.sh. It stays apart from kernel.wasm, whose page 1785 is HAND-1's
# (SPEC_HAND1_AMEND1); re-placing D-W into the joined kernel is owed, with its own re-certification (the lead's ruling of
# 2026-12-18). usage: build_dw.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_dw.wasm}")"
bash "$HERE/build.sh" "$HERE/src_dw" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

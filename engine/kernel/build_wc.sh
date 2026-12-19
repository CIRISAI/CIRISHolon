#!/usr/bin/env bash
# Build tier WC (SPEC_WC.md) on its own module, byte-identical to its certified kernel: src_wc/ is kernel/wc-build's
# src/ at 1fb73fe3 (WC on pages 499 to 508, memory 509; amendment 2's letter, kernel 6fe2bdea), built by build.sh.
# It stays apart from kernel.wasm, whose page 499 is S1X lane M's (LANDING_INVENTORY.md, the lead's ruling of
# 2026-12-13). usage: build_wc.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_wc.wasm}")"
bash "$HERE/build.sh" "$HERE/src_wc" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

#!/usr/bin/env bash
# Build tier S5a (SPEC_S5.md) on its own module (SPEC_S5 Amendment 2 item 1): src_s5/ is engine/kernel/src/ at
# 65e35171 (S0 to S4 on pages 0 to 485, memory 489 from the page-check amendment 4b735994), with S5's globals
# appended to 00_memory.wat, 99_water5.wat, and 9a_table5.wat written by holon-kernel-ref's examples/pin5.rs; S5a
# sits on pages 486 to 488. It stays apart from kernel.wasm, whose memory and page map differ (Amendment 2 item 1).
# usage: build_s5.sh [out.wasm]
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5.wasm}")"
bash "$HERE/build.sh" "$HERE/src_s5" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

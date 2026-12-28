#!/usr/bin/env bash
# Build kernel_s5i.wasm, the ring of copies (briefs/RING.md, B1): src_s5i/ alone, 00_memory.wat and 9i_ring5.wat.
# The module imports nothing and holds no law: a host lays each copy in an instance of the law's module.
# usage: build_s5i.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s5i/)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s5i.wasm}")"
S5I="$(realpath -m -- "${2:-$HERE/src_s5i}")"
bash "$HERE/build.sh" "$S5I" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

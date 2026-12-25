#!/usr/bin/env bash
# Build kernel_s3c.wasm, the nucleus from closed sets of words (briefs/NUCLEUS.md, B1): src_s3c/00_memory.wat, S3's
# src/95_nucleus3.wat and src/96_table3n.wat unchanged, and src_s3c/95c_closed3.wat, handed to build.sh as one folder.
# usage: build_s3c.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s3c/, where a planted copy of
#   either of S3's two fragments takes the place of S3's own)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s3c.wasm}")"
S3C="$(realpath -m -- "${2:-$HERE/src_s3c}")"
STAGE="$HERE/build/src_s3c_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in 95_nucleus3.wat 96_table3n.wat; do cp "$HERE/src/$f" "$STAGE/$f"; done
cp "$S3C"/*.wat "$STAGE/"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

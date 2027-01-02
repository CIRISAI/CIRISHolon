#!/usr/bin/env bash
# Build kernel_s3f.wasm, the books of a fusion (briefs/FUSE.md, F1): src_s3f/00_memory.wat, S3's src/95_nucleus3.wat and
# src/96_table3n.wat unchanged, S3c's src_s3c/95c_closed3.wat unchanged, and src_s3f/95f_fuse3.wat, handed to build.sh as
# one folder. The order of the fragments is the order of their names' bytes, whatever the machine's language.
# usage: build_s3f.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s3f/, where a planted copy of one of
#   the three older fragments takes the place of its own)
set -euo pipefail
export LC_ALL=C
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s3f.wasm}")"
S3F="$(realpath -m -- "${2:-$HERE/src_s3f}")"
STAGE="$HERE/build/src_s3f_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in src/95_nucleus3.wat src/96_table3n.wat src_s3c/95c_closed3.wat; do cp "$HERE/$f" "$STAGE/"; done
cp "$S3F"/*.wat "$STAGE/"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

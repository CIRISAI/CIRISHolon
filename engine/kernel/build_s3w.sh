#!/usr/bin/env bash
# Build kernel_s3w.wasm, the nucleus's weak side (briefs/WEAK.md, B1): src_s3w/00_memory.wat, S3's
# src/95_nucleus3.wat and src/96_table3n.wat and S3c's src_s3c/95c_closed3.wat, all three unchanged, and
# src_s3w/95w_weak3.wat, handed to build.sh as one folder.
# usage: build_s3w.sh [out.wasm] [dir]   (dir is the plants': a planted copy of src_s3w/, where a planted copy of
#   any of the three older fragments takes the place of the tier's own)
set -euo pipefail
export LC_ALL=C # the fragments join in one order on every machine
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT="$(realpath -m -- "${1:-$HERE/kernel_s3w.wasm}")"
S3W="$(realpath -m -- "${2:-$HERE/src_s3w}")"
STAGE="$HERE/build/src_s3w_$(basename "$OUT" .wasm)"
rm -rf "${STAGE:?}"
mkdir -p "$STAGE"
for f in src/95_nucleus3.wat src/96_table3n.wat src_s3c/95c_closed3.wat; do cp "$HERE/$f" "$STAGE/"; done
cp "$S3W"/*.wat "$STAGE/"
bash "$HERE/build.sh" "$STAGE" "$OUT"
sha256sum "$OUT" | cut -d' ' -f1 | sed 's/^/sha256=/'

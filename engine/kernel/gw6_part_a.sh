#!/usr/bin/env bash
# G-W6 part (a) of HAND5_AMEND2 section 2, and P-W10 on it (section 4): the operation count's bounds (gpu/h5count, the
# translated kernel on the host) and the differences on the certified kernel_h5.wasm (gw6_identity.mjs), the same
# 100,000 points. Differences, counts and bounds only. usage: gw6_part_a.sh <workdir> [plants of the reversed side]
set -euo pipefail
cd "$(dirname "$0")"
W="$1"; P="${2:-16}"
mkdir -p "$W/build"
cp gpu/h5count.cpp gpu/h5rt.cuh gpu/hand5_native.cuh "$W/"
node gpu/translate_h5.mjs kernel_h5.wasm "$W" > /dev/null
cp "$W/h5dev.cuh" "$W/build/"
g++ -O2 -ffp-contract=off -fno-fast-math -DH5_HOST -DH5_COUNT -x c++ "$W/h5count.cpp" -o "$W/h5count"
node gpu/gw6_items.mjs "$W/items.bin" 100000 0x47573621 "$P"
"$W/h5count" "$W/items.bin" "$W/bounds.bin"
node gw6_identity.mjs 100000 0x47573621 --plants "$P" --bounds "$W/bounds.bin"
rm -f "$W/items.bin" "$W/bounds.bin"

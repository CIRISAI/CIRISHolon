#!/bin/bash
# Lane L (engine/kernel/SPEC_OPENL.md): build the module. Lane R's certified source at 53116cda must rebuild to 6e83934a...;
# NU-DOSE-1's fork (that source plus conformance/unify/nu_dose1_run/kernel/e0_blockm.wat) to 3920bcb8...; lane L is the fork
# with f0_openl.wat appended and the memory line raised from 525 to 1326 pages. OL-FORK's plant is lane L with the constant
# 2.0 of $r_beat written 2.0000000000000004.
# usage: build_openl.sh <repo worktree> <scratch dir>     writes openl/out/{certified,fork,lanel,plant_lanel}.wasm
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); REPO="$1"; S="$2"
CERT=6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
FORK=3920bcb84c34108f
B="$S/openl_build"; rm -rf "${B:?}"; mkdir -p "$B"
git -C "$REPO" archive 53116cda engine/kernel/src engine/kernel/build.sh | tar -x -C "$B"
K="$B/engine/kernel"
bash "$K/build.sh" "$K/src" "$B/certified.wasm" > /dev/null
got=$(sha256sum "$B/certified.wasm" | cut -d' ' -f1); [ "$got" = "$CERT" ] || { echo "REFUSED: certified rebuilds to $got"; exit 2; }
mkdir -p "$B/fork" "$B/lanel" "$B/plant"
cp "$K"/src/*.wat "$B/fork/"; cp "$REPO/conformance/unify/nu_dose1_run/kernel/e0_blockm.wat" "$B/fork/"
bash "$K/build.sh" "$B/fork" "$B/fork.wasm" > /dev/null
got=$(sha256sum "$B/fork.wasm" | cut -d' ' -f1); [ "${got:0:16}" = "$FORK" ] || { echo "REFUSED: fork rebuilds to $got"; exit 2; }
cp "$B"/fork/*.wat "$B/lanel/"; cp "$HERE/f0_openl.wat" "$B/lanel/"
grep -c '^(memory (export "memory") 525 525)$' "$B/lanel/00_memory.wat" > /dev/null || { echo "REFUSED: memory line not found"; exit 2; }
sed -i 's/^(memory (export "memory") 525 525)$/(memory (export "memory") 1326 1326)/' "$B/lanel/00_memory.wat"
bash "$K/build.sh" "$B/lanel" "$B/lanel.wasm" > /dev/null
cp "$B"/lanel/*.wat "$B/plant/"
n=$(grep -c '(f64.load offset=8 (local.get \$p))) (f64.const 2.0)))' "$B/plant/d1_blockx.wat"); [ "$n" = 1 ] || { echo "REFUSED: plant site count $n"; exit 2; }
sed -i 's/(f64.load offset=8 (local.get \$p))) (f64.const 2.0)))/(f64.load offset=8 (local.get $p))) (f64.const 2.0000000000000004)))/' "$B/plant/d1_blockx.wat"
bash "$K/build.sh" "$B/plant" "$B/plant_lanel.wasm" > /dev/null
mkdir -p "$HERE/out"; cp "$B/certified.wasm" "$B/fork.wasm" "$B/lanel.wasm" "$B/plant_lanel.wasm" "$HERE/out/"
sha256sum "$HERE"/out/*.wasm "$HERE/f0_openl.wat"

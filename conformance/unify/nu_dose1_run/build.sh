#!/bin/bash
# NU-DOSE-1: build the fork. Lane R's certified source at 53116cda must rebuild to the certified sha256 6e83934a...; the fork is
# that source with kernel/e0_blockm.wat appended; the G-FORK plant is the fork with the m = 0 store of B_m's first entry negated.
# usage: build.sh <repo worktree> <scratch dir>     writes kernel/certified.wasm, kernel/fork.wasm, kernel/plant_fork.wasm
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); REPO="$1"; S="$2"
CERT=6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
rm -rf "${S:?}/nudose1_build"; mkdir -p "$S/nudose1_build"; B="$S/nudose1_build"
git -C "$REPO" archive 53116cda engine/kernel/src engine/kernel/build.sh | tar -x -C "$B"
K="$B/engine/kernel"
bash "$K/build.sh" "$K/src" "$B/certified.wasm" > /dev/null
got=$(sha256sum "$B/certified.wasm" | cut -d' ' -f1)
[ "$got" = "$CERT" ] || { echo "REFUSED: 53116cda rebuilds to $got, not $CERT"; exit 2; }
echo "certified rebuilt: $got"
mkdir -p "$B/fork" "$B/plant"
cp "$K"/src/*.wat "$B/fork/"; cp "$HERE/kernel/e0_blockm.wat" "$B/fork/"
cp "$K"/src/*.wat "$B/plant/"
# the plant: at m = 0 the first entry's real part is stored negated
awk '
  /^\(func \$rm_bq_one/ { inrm = 1 }
  inrm && /f64.store offset=0 \(local.get \$p\) \(local.get \$w\)\)/ {
    sub(/\(f64.store offset=0 \(local.get \$p\) \(local.get \$w\)\)/, "(f64.store offset=0 (local.get $p) (select (f64.neg (local.get $w)) (local.get $w) (i32.eqz (local.get $m))))")
    inrm = 0; planted = 1 }
  { print }
  END { if (!planted) exit 3 }' "$HERE/kernel/e0_blockm.wat" > "$B/plant/e0_blockm.wat"
bash "$K/build.sh" "$B/fork" "$B/fork.wasm" > /dev/null
bash "$K/build.sh" "$B/plant" "$B/plant_fork.wasm" > /dev/null
cp "$B/certified.wasm" "$B/fork.wasm" "$B/plant_fork.wasm" "$HERE/kernel/"
sha256sum "$HERE/kernel/certified.wasm" "$HERE/kernel/fork.wasm" "$HERE/kernel/plant_fork.wasm" "$HERE/kernel/e0_blockm.wat"

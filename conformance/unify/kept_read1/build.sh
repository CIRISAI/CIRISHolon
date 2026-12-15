#!/bin/bash
# KEPT-READ-1: build the fork. Lane R's certified source at 53116cda must rebuild to the certified sha256 6e83934a...; the
# fork is that source with NU-DOSE-1's e0_blockm.wat and this campaign's e1_kept.wat appended.
# usage: build.sh <repo worktree> <scratch dir>     writes kernel/certified.wasm, kernel/fork.wasm, kernel/plant_read.wasm
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); REPO="$1"; S="$2"
CERT=6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
rm -rf "${S:?}/kr1_build"; mkdir -p "$S/kr1_build"; B="$S/kr1_build"
git -C "$REPO" archive 53116cda engine/kernel/src engine/kernel/build.sh | tar -x -C "$B"
K="$B/engine/kernel"
bash "$K/build.sh" "$K/src" "$B/certified.wasm" > /dev/null
got=$(sha256sum "$B/certified.wasm" | cut -d' ' -f1)
[ "$got" = "$CERT" ] || { echo "REFUSED: 53116cda rebuilds to $got, not $CERT"; exit 2; }
echo "certified rebuilt: $got"
NU="$HERE/../nu_dose1_run/kernel"
mkdir -p "$B/fork" "$B/plant"
cp "$K"/src/*.wat "$B/fork/"; cp "$NU/e0_blockm.wat" "$HERE/kernel/e1_kept.wat" "$B/fork/"
cp "$B"/fork/*.wat "$B/plant/"
# G-FORK's plant: one operation of sxr_read's channel-A update changed (the c scale's subtraction made an addition)
perl -0pi -e 's/\(f64\.store \(local\.get \$q\) \(f64\.add \(f64\.sub \(f64\.load \(local\.get \$q\)\)/(f64.store (local.get \$q) (f64.add (f64.add (f64.load (local.get \$q))/ or exit 3' "$B/plant/d1_blockx.wat"
bash "$K/build.sh" "$B/fork" "$B/fork.wasm" > /dev/null
bash "$K/build.sh" "$B/plant" "$B/plant_read.wasm" > /dev/null
cp "$B/certified.wasm" "$B/fork.wasm" "$B/plant_read.wasm" "$HERE/kernel/"
cp "$NU/fork.wasm" "$HERE/kernel/nudose1_fork.wasm"
sha256sum "$HERE/kernel/certified.wasm" "$HERE/kernel/fork.wasm" "$HERE/kernel/plant_read.wasm" "$HERE/kernel/nudose1_fork.wasm" "$HERE/kernel/e1_kept.wat"

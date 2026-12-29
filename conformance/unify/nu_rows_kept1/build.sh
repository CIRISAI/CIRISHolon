#!/bin/bash
# NU-ROWS-KEPT-1: build line S's fork. Lane R's certified source at 53116cda must rebuild to the certified sha256, and that source
# with NU-DOSE-1's e0_blockm.wat and KEPT-READ-1's e1_kept.wat to KEPT-READ-1's fork (kept_read1/kernel/fork.wasm, unchanged).
# rows.wasm is that text with kernel/e2_rows.wat appended and the memory raised from 525 pages to 526: the fragment's own page.
# The plants are the same text with one place changed each.
# usage: build.sh <repo worktree> <scratch dir>     writes kernel/{rows,plant_rowread,plant_minus,plant_fourteen,plant_frame}.wasm
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); REPO="$1"; S="$2"
CERT=6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
FORK=3b92a91706097a91c65cc8f420a1e41bc9292c12060e24dea2ccbc50b6bfdcdd
sha() { sha256sum "$1" | cut -d' ' -f1; }
wasm-tools --version
rm -rf "${S:?}/nrk1_build"; mkdir -p "$S/nrk1_build"; B="$S/nrk1_build"
git -C "$REPO" archive 53116cda engine/kernel/src engine/kernel/build.sh | tar -x -C "$B"
K="$B/engine/kernel"
bash "$K/build.sh" "$K/src" "$B/certified.wasm" > /dev/null
got=$(sha "$B/certified.wasm"); [ "$got" = "$CERT" ] || { echo "REFUSED: 53116cda rebuilds to $got, not $CERT"; exit 2; }
echo "certified rebuilt: $got"
mkdir -p "$B/fork"; cp "$K"/src/*.wat "$HERE/../nu_dose1_run/kernel/e0_blockm.wat" "$HERE/../kept_read1/kernel/e1_kept.wat" "$B/fork/"
bash "$K/build.sh" "$B/fork" "$B/fork.wasm" > /dev/null
got=$(sha "$B/fork.wasm"); [ "$got" = "$FORK" ] || { echo "REFUSED: KEPT-READ-1's fork rebuilds to $got, not $FORK"; exit 2; }
echo "KEPT-READ-1's fork rebuilt: $got"
cp -r "$B/fork" "$B/rows"; cp "$HERE/kernel/e2_rows.wat" "$B/rows/"
perl -0pi -e 's/\(memory \(export "memory"\) 525 525\)/(memory (export "memory") 526 526)/ or exit 3' "$B/rows/00_memory.wat"
one() { cp -r "$B/rows" "$B/$1"; perl -0pi -e "$3" "$B/$1/$2"; }
# G-ROW-FORK's plant: plant_read.wasm's change, one operation of sxr_read (kept_read1/build.sh)
one plant_rowread d1_blockx.wat 's/\(f64\.store \(local\.get \$q\) \(f64\.add \(f64\.sub \(f64\.load \(local\.get \$q\)\)/(f64.store (local.get \$q) (f64.add (f64.add (f64.load (local.get \$q))/ or exit 3'
# G-ROW-BIT's plant: the sign of the - branch turned
one plant_minus e2_rows.wat 's/\(call \$n_branch \(local\.get \$s\) \(i32\.const -1\)/(call \$n_branch (local.get \$s) (i32.const 1)/ or exit 3'
# G-ROW-ONE's plant: fourteen turns, none after the last hop
one plant_fourteen e2_rows.wat 's/;; the turn, at every hop\n(.*?)    ;; the turn is done\n/(if (i32.lt_s (local.get \$h) (i32.const 14)) (then\n$1))\n/s or exit 3'
# G-ROW-FIRST's plant: the reader turned once a frame, after the frame's last hop (the host hands it 5 theta)
one plant_frame e2_rows.wat 's/;; the turn, at every hop\n(.*?)    ;; the turn is done\n/(if (i32.eq (i32.rem_u (local.get \$h) (i32.const 5)) (i32.const 4)) (then\n$1))\n/s or exit 3'
for m in rows plant_rowread plant_minus plant_fourteen plant_frame; do
  bash "$K/build.sh" "$B/$m" "$B/$m.wasm" > /dev/null; cp "$B/$m.wasm" "$HERE/kernel/"
done
( cd "$HERE/kernel"; sha256sum rows.wasm plant_rowread.wasm plant_minus.wasm plant_fourteen.wasm plant_frame.wasm e2_rows.wat | tee SHA256SUMS )

#!/usr/bin/env bash
# The two kernels of the slope's bound: HAND-9's light and electron forks with the strength inside the read on forms 3 and 5,
# each hop's keep (3 - lam + lam cos(tw k_a)) / 3, the two fragments changed by the patches beside this file and by nothing
# else. At lam = 1 they are the forks in every bit (slope_check.mjs). usage: build_slope.sh <outdir>
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
K="$(cd "$HERE/../../../../engine/kernel" && pwd)"
OUT="$(realpath -m -- "${1:?an output folder}")"
T="$OUT/frags"
rm -rf "${T:?}"
mkdir -p "$T/light"
for f in "$K"/src_fork499/*.wat; do
  [ "$(basename "$f")" = "00_memory.wat" ] && continue
  cp "$f" "$T/light/"
done
cp "$K/h5/00_memory.wat" "$K/h9/e0_hand5k.wat" "$T/light/"
cp "$K/h9e/f0_h9e.wat" "$T/f0_h9e.wat"
patch -s "$T/light/e0_hand5k.wat" "$HERE/light.patch"
patch -s "$T/f0_h9e.wat" "$HERE/electron.patch"
bash "$K/build.sh" "$T/light" "$OUT/slope_light.wasm" > /dev/null
bash "$K/build_h5e.sh" "$OUT/slope_electron.wasm" "$T/f0_h9e.wat" > /dev/null
rm -rf "${T:?}"
(cd "$OUT" && sha256sum slope_light.wasm slope_electron.wasm)

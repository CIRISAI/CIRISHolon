#!/usr/bin/env bash
# Lane GW, step 3's kernel gates (SPEC_GOLDWORM section 17): GW4 (the module half, gw4.mjs) on kernel.wasm and gw.wasm; GW1, GW5
# and GW-SM's kernel half (gategw.mjs) on H-W and H-S; GW3 on H-W and H-S (every gw-logits file sha256-equal to R-N's, R-W's and
# H-R's); then the plants GWP1 to GWP4, GWP3b, GWP7 (a, b), GWP9, GWP12 (plantsgw.mjs). The earlier lanes' half of GW4 is
# step3_join.sh. Run through the scheduler, after step3_join.sh has built kernel.wasm and gw.wasm.
# usage: step3_gates.sh <data dir (cores/, hr/, rn/, rw/)> <scratch work dir>
set -uo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
K="$(cd "$HERE/.." && pwd)"
DATA="${1:?data dir}"; WORK="${2:?work dir}"
LOGS="$HERE/logs"
red=0
cd "$K"
echo "kernel.wasm sha256 $(sha256sum kernel.wasm | cut -c1-64), $(wc -c < kernel.wasm) bytes; gw.wasm sha256 $(sha256sum gw.wasm | cut -c1-64), $(wc -c < gw.wasm) bytes"
node gate_gw/gw4.mjs kernel.wasm > "$LOGS/gw4_kernel.log" 2>&1 || red=1; echo "kernel.wasm: $(tail -1 "$LOGS/gw4_kernel.log")"
node gate_gw/gw4.mjs gw.wasm --standalone > "$LOGS/gw4_gw.log" 2>&1 || red=1; echo "gw.wasm: $(tail -1 "$LOGS/gw4_gw.log")"
rm -rf "${WORK:?}/hw" "${WORK:?}/hs"
node gategw.mjs --wasm kernel.wasm --data "$DATA" --out "$WORK/hw" > "$LOGS/gategw_hw.log" 2>&1 || red=1
node gategw.mjs --standalone --wasm gw.wasm --data "$DATA" --out "$WORK/hs" > "$LOGS/gategw_hs.log" 2>&1 || red=1
for p in hw hs; do grep -E "RED|^GW \(|^GW (EXACT|RED)|^speed|GW4 row|GW5 row|GW-SM" "$LOGS/gategw_$p.log"; done
for c in S32 S16 S64 S32P; do for s in T1 T2 T3 T4; do
  f="gw-logits_${c}_${s}.f32"; hn=$(sha256sum "$DATA/rn/$f" | cut -c1-64)
  for p in rw hr; do [ "$(sha256sum "$DATA/$p/$f" | cut -c1-64)" = "$hn" ] || { echo "GW3 RED row: $p $c/$s"; red=1; }; done
  for p in hw hs; do [ "$(sha256sum "$WORK/$p/$f" | cut -c1-64)" = "$hn" ] || { echo "GW3 RED row: $p $c/$s"; red=1; }; done
  echo "GW3 row: $c/$s R-N R-W H-R H-W H-S equal, sha256 $hn"
done; done
node plantsgw.mjs --data "$DATA" --work "$WORK/plants" > "$LOGS/plantsgw.log" 2>&1 || red=1
grep -E "^plant|^PLANT|^plantsgw" "$LOGS/plantsgw.log"
if [ $red = 0 ]; then echo "step 3 kernel gates EXACT, every plant caught"; else echo "step 3 kernel gates RED"; exit 1; fi

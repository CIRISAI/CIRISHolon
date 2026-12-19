#!/usr/bin/env bash
# Lane GW, step 2 (SPEC_GOLDWORM section 17): the cores and sequences written by the referee; H-R's pins (pingw); RATCHET's
# crate built native (R-N) and wasm32 (R-W) from the archive of d60123e7 in scratch; every gw-logits pin on R-N, R-W, H-R;
# RATCHET's wasm_vs_native.mjs run unchanged against R-N; GW3 on R-N, R-W, H-R; plant GWP10 (sum_dot reversed in the vendored
# lib.rs, H-R rebuilt, against R-N built from the untouched archive). Prints every row and every red row. Logs to logs/.
# Run through the scheduler.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
KER="$(cd "$HERE/.." && pwd)"
ENGINE="$(cd "$KER/.." && pwd)"
T="${CARGO_TARGET_DIR:?}"
TP="${T}-plant"
TR="${T}-ratchet"
LOGS="$HERE/logs"
SCR="${GW_SCRATCH:-/home/emoore/CIRISHolon/.claude/gw-scratch}"
ARCH="$SCR/ratchet_d60123e7/experiments/trace_engine"
DATA="$SCR/data"
LIB=ce888a5e3c1f2939e1a1ed9d43fc83eceb6009ab89d1fe8c77b140f2731c8eb0
RATCHET_S32_T2=be3b9838cefe0f21565f5bb796a945d22c75852e61275a9c3f80f7b895cb3c41
mkdir -p "$LOGS" "$DATA"
cd "$ENGINE" || exit 2
red=0
echo "toolchain: $(rustc --version), node $(node --version)"
# GW0 first: the archive R-N and R-W build from is the bound one
bash "$HERE/gw0.sh" "$ENGINE/vendor/trace_engine" "$ARCH" > "$LOGS/gw0_step2.log" 2>&1 || { echo "GW0 RED before step 2"; exit 1; }
echo "GW0 before the producers: $(tail -1 "$LOGS/gw0_step2.log")"
# ---- the referee: cores, sequences, pins (H-R)
cargo build --release -p holon-kernel-ref --example gwcore --example pingw 2>&1 | grep -E '^(error|warning: unused)' | head -5
rm -rf "${DATA:?}/cores" "${DATA:?}/hr"; mkdir -p "$DATA/cores" "$DATA/hr"
"$T/release/examples/gwcore" "$DATA/cores" > "$LOGS/gwcore.log" 2>&1 || { echo "gwcore failed"; exit 1; }
cat "$LOGS/gwcore.log"
( cd "$DATA/hr" && /usr/bin/time -f "pingw: %e s, %M KB" "$T/release/examples/pingw" "$DATA/hr" "$KER/pinsgw.json" ) > "$LOGS/pingw.log" 2>&1 || { echo "pingw failed"; tail -5 "$LOGS/pingw.log"; exit 1; }
grep -E '^(check|gw-refuse: the|pingw:)' "$LOGS/pingw.log"
( cd "$DATA/hr" && sha256sum gw-logits_*.f32 gw-state_*.f32 gwdraws.bin ) > "$KER/pinsgw.sha256"
# ---- R-N and R-W, built from the archive (never RATCHET's working tree)
( cd "$ARCH" && CARGO_TARGET_DIR="$TR" cargo build --release --bin trace 2>&1 | tail -2 )
( cd "$ARCH" && CARGO_TARGET_DIR="$TR" cargo build --release --lib --target wasm32-unknown-unknown 2>&1 | tail -2 )
RN="$TR/release/trace"; RW="$TR/wasm32-unknown-unknown/release/trace_engine.wasm"
echo "R-N binary sha256 $(sha256sum "$RN" | cut -c1-64); R-W module sha256 $(sha256sum "$RW" | cut -c1-64)"
rm -rf "${DATA:?}/rn" "${DATA:?}/rw"; mkdir -p "$DATA/rn" "$DATA/rw"
: > "$LOGS/rn.log"; : > "$LOGS/rw.log"; : > "$LOGS/wasm_vs_native.log"
qa() { case "$1" in S32) echo "32 192";; S16) echo "16 192";; S64) echo "64 192";; S32P) echo "32 61";; esac; }
for c in S32 S16 S64 S32P; do
  read -r q a <<<"$(qa $c)"; core="$DATA/cores/${c}_q${q}_a${a}.f32"
  for s in T1 T2 T3; do
    "$RN" "$core" "$q" "$a" "$DATA/cores/$s.bin" 256 "$DATA/rn/gw-logits_${c}_${s}.f32" 2>> "$LOGS/rn.log" || { echo "R-N RED: $c/$s failed"; red=1; }
    echo "$c/$s $(tail -1 "$LOGS/rn.log")" >> "$LOGS/rn.log"
    node "$KER/gw_ratchet_dump.mjs" "$RW" "$core" "$q" "$a" "$DATA/rw/gw-logits_${c}_${s}.f32" "$DATA/cores/$s.bin:256" >> "$LOGS/rw.log" 2>&1 || { echo "R-W RED: $c/$s failed"; red=1; }
    echo "$c/$s $(node "$ARCH/tests/wasm_vs_native.mjs" "$RW" "$core" "$q" "$a" "$DATA/cores/$s.bin" 256 "$DATA/rn/gw-logits_${c}_${s}.f32")" >> "$LOGS/wasm_vs_native.log"
  done
  # T4 on R-N: two processes (the binary has no reset); on R-W: RATCHET's reset export
  "$RN" "$core" "$q" "$a" "$DATA/cores/T2.bin" 100 "$DATA/rn/T4a_$c.f32" 2>> "$LOGS/rn.log" || red=1
  "$RN" "$core" "$q" "$a" "$DATA/cores/T1.bin" 100 "$DATA/rn/T4b_$c.f32" 2>> "$LOGS/rn.log" || red=1
  cat "$DATA/rn/T4a_$c.f32" "$DATA/rn/T4b_$c.f32" > "$DATA/rn/gw-logits_${c}_T4.f32"
  node "$KER/gw_ratchet_dump.mjs" "$RW" "$core" "$q" "$a" "$DATA/rw/gw-logits_${c}_T4.f32" "$DATA/cores/T2.bin:100" reset "$DATA/cores/T1.bin:100" >> "$LOGS/rw.log" 2>&1 || red=1
  echo "$c/T4a $(node "$ARCH/tests/wasm_vs_native.mjs" "$RW" "$core" "$q" "$a" "$DATA/cores/T2.bin" 100 "$DATA/rn/T4a_$c.f32")" >> "$LOGS/wasm_vs_native.log"
  echo "$c/T4b $(node "$ARCH/tests/wasm_vs_native.mjs" "$RW" "$core" "$q" "$a" "$DATA/cores/T1.bin" 100 "$DATA/rn/T4b_$c.f32")" >> "$LOGS/wasm_vs_native.log"
done
cat "$LOGS/wasm_vs_native.log"
nz=$(grep -vc '"bit_differences":0,' "$LOGS/wasm_vs_native.log")
if [ "$nz" = 0 ]; then echo "wasm_vs_native: \"bit_differences\":0 on $(wc -l < "$LOGS/wasm_vs_native.log") runs"; else echo "GW3 RED row: wasm_vs_native nonzero on $nz runs"; red=1; fi
# ---- GW3 on R-N, R-W, H-R
for c in S32 S16 S64 S32P; do for s in T1 T2 T3 T4; do
  f="gw-logits_${c}_${s}.f32"
  hn=$(sha256sum "$DATA/rn/$f" | cut -c1-64); hw=$(sha256sum "$DATA/rw/$f" | cut -c1-64); hr=$(sha256sum "$DATA/hr/$f" | cut -c1-64)
  if [ "$hn" = "$hw" ] && [ "$hn" = "$hr" ]; then echo "GW3 row: $c/$s R-N R-W H-R equal, sha256 $hn"; else echo "GW3 RED row: $c/$s R-N $hn R-W $hw H-R $hr"; red=1; fi
done
  for p in rn rw hr; do
    if cmp -s <(tail -c 102400 "$DATA/$p/gw-logits_${c}_T4.f32") <(head -c 102400 "$DATA/$p/gw-logits_${c}_T1.f32"); then echo "GW3 row: $p $c T4 steps 100..199 equal T1 steps 0..99"; else echo "GW3 RED row: $p $c T4 tail differs from T1 head"; red=1; fi
  done
done
# RATCHET's own native digest (2a134f2d), read beside: S32/T2
h=$(sha256sum "$DATA/rn/gw-logits_S32_T2.f32" | cut -c1-64)
if [ "$h" = "$RATCHET_S32_T2" ]; then echo "RATCHET's posted S32/T2 digest $RATCHET_S32_T2 equals R-N, R-W, H-R"; else echo "RED row: RATCHET's posted S32/T2 digest $RATCHET_S32_T2, ours $h"; red=1; fi
# speed, decides nothing: S32 on T2, one thread
echo "speed (decides nothing): R-N S32/T2 $(grep -m1 '^S32/T2 ' "$LOGS/rn.log" | cut -d' ' -f2-); R-W S32/T2 wasm_ms $(grep '^S32/T2 ' "$LOGS/wasm_vs_native.log" | sed -E 's/.*"wasm_ms":([0-9.]+).*/\1/')"
# ---- plant GWP10: sum_dot reversed in the vendored lib.rs (restored on exit), H-R rebuilt, against R-N from the untouched archive
V="$ENGINE/vendor/trace_engine/src/lib.rs"; BK="$SCR/lib.rs.step2.bak"
cp "$V" "$BK"
trap 'cp "$BK" "$V"' EXIT
sed -i 's/    for i in 0..a.len() {/    for i in (0..a.len()).rev() {/' "$V"
if cmp -s "$V" "$BK"; then echo "PLANT GWP10 NOT APPLIED"; red=1; else
  CARGO_TARGET_DIR="$TP" cargo build --release -p holon-kernel-ref --example pingw 2>&1 | grep -E '^error' | head -3
  cp "$BK" "$V"; trap - EXIT
  rm -rf "${DATA:?}/plant_GWP10"; mkdir -p "$DATA/plant_GWP10"
  "$TP/release/examples/pingw" "$DATA/plant_GWP10" "$DATA/plant_GWP10/pinsgw.json" > "$LOGS/plant_GWP10_pingw.log" 2>&1
  diff=0; tot=0
  for c in S32 S16 S64 S32P; do for s in T1 T2 T3 T4; do
    f="gw-logits_${c}_${s}.f32"; tot=$((tot+1))
    [ "$(sha256sum "$DATA/rn/$f" | cut -c1-64)" != "$(sha256sum "$DATA/plant_GWP10/$f" 2>/dev/null | cut -c1-64)" ] && diff=$((diff+1))
  done; done
  if [ "$diff" -gt 0 ]; then echo "plant GWP10 caught by GW3 (H-R against R-N): $diff of $tot gw-logits pins differ"; else echo "PLANT GWP10 MISSED by GW3"; red=1; fi
fi
[ "$(sha256sum "$V" | cut -c1-64)" = "$LIB" ] && echo "vendored lib.rs restored, sha256 $LIB" || { echo "RED: vendored lib.rs not restored"; red=1; }
if [ "$red" = 0 ]; then echo "step 2 GW3 (R-N, R-W, H-R) EXACT, GWP10 caught"; else echo "step 2 RED"; exit 1; fi

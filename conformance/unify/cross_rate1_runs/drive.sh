#!/bin/bash
# CROSS-RATE-1 (conformance/unify/CROSS_RATE1_STAKE.md), stage by stage, on RANK-RATIO-1's driver. Every job through the
# scheduler, one at a time, the runner at 2 threads; a red gate stops the stage. Each stage ends on a DONE or FAILED line.
# usage: drive.sh <stage> <directory holding br3ref and br1ref> <data root> <log dir> [L]
#   stages: digests | zero L | cells L | bits L | form L | gchi | pin | formone | gcells | plants | lines | second (formone: amendment 1)
set -u
STAGE="$1"; BIN="$2"; ROOT="$3"; LG="$4"; L="${5:-}"
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/cross_host.mjs"; FORM="$HERE/../six_spin/sixspin_box.mjs"
TH=2; M1="${M1_DATA:-$ROOT/../data-mirror1}"
mkdir -p "$ROOT" "$LG"; cp -n "$LG/turns.txt" "$ROOT/turns.txt" 2>/dev/null
sched() { local kind="$1" peak="$2" to="$3"; shift 3; ~/.local/bin/grace-sched run --owner holon --kind "c131 cross-rate1 $kind" --peak "$peak" --priority low --wait 86400 --timeout "$to" -- nice -n 19 "$@"; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
fail() { echo "FAILED $*"; exit 1; }
need() { grep -q -- "$2" "$LG/$1.txt" || fail "at $1: '$2' not found"; }
hof() { case "$1" in 78) bits "Math.log(8)";; 34) bits "Math.log(4)";; 12) bits "Math.log(2)";; 14) bits "Math.log(4/3)";; 18) bits "Math.log(8/7)";; esac; }
tof() { case "$1" in 78) echo 0.875;; 34) echo 0.75;; 12) echo 0.5;; 14) echo 0.25;; 18) echo 0.125;; esac; }
tag() { if [ "$2" = 12 ]; then echo "C$1"; elif [ "$1" = 1 ]; then echo "C$2"; else echo "C$1x$2"; fi; }
epsb() { awk -v L="$L" -v j="$1" '$1 == L && $2 == j { print $3 }' "$ROOT/turns.txt"; }
epsd() { awk -v L="$L" -v j="$1" '$1 == L && $2 == j { print $4 }' "$ROOT/turns.txt"; }
lane() { local D="$1" t="$2"; rm -f "${D:?}/$t.tab"; local s0; s0=$(date +%s.%N); sched "lane R: L$L $t" 1.5 7200 node "$TL/mr1_run.mjs" "$D/$t.req" "$D/$t.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on .*||"; echo "lane L$L $t: $(wc -l < "$D/$t.req") requests, elapsed $(node -e "console.log((Number(process.argv[2]) - Number(process.argv[1])).toFixed(1))" "$s0" "$(date +%s.%N)") s at $TH threads"; }
mir() { "$BIN/br3ref" mirror "$L" "$D/sched.txt" "$@" | sed "s|$D/||g"; }
D="$ROOT/L$L"; G0=$(bits "0.14")
[ -n "$L" ] && { mkdir -p "$D"; node -e 'const L = Number(process.argv[1]); console.log("AS1 " + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$L" > "$D/sched.txt"; }
GB() { awk '$1 == "1/2" { print $2 }' "$D/gamma.txt"; }

case "$STAGE" in
digests)
  { sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" "$FORM" "$HERE/../six_spin/form_core.mjs" "$HOST" "$HERE/tools/cross_form.mjs" "$HERE/tools/turns.mjs" "$BIN/br3ref" "$BIN/br1ref" | sed "s|$TL/||; s|$HERE/||; s|$BIN/||"; } > "$LG/digests.txt"
  need digests "^6e83934a"; need digests "^ce93adce"; echo "DONE digests bound" ;;
zero)
  { for s in 78 34 12 14 18; do mir "$(hof $s)" "$G0" "$(bits 0)" "Z$s" "$D/Z$s.req" sect=1; lane "$D" "Z$s"; done
    if [ "$L" = 21 ]; then mir "$(hof 12)" "$G0" "$(bits 0)" PZ "$D/PZ.req" sect=1 ch=2; lane "$D" PZ; fi
    node "$HOST" gzero "$D" "$L" "$ROOT"; } > "$LG/gzero_L$L.txt" 2>&1
  need "gzero_L$L" "G-ZERO box $L GREEN"; grep -q "NOT CONVICTED" "$LG/gzero_L$L.txt" && fail "P-ZERO"
  { for s in 78 34 12 14 18; do sched "form zero L$L $s" 0.5 3600 node "$FORM" zero "$D" "$s" "$(tof $s)" "$L" 54 "$D/W$s.txt"; done; node "$HOST" gheavy "$D" "$L" "$ROOT"; } > "$LG/gheavy_L$L.txt" 2>&1
  need "gheavy_L$L" "GREEN; P-HEAVY CONVICTED"; echo "DONE G-ZERO and G-HEAVY green on L$L" ;;
cells)
  GBB=$(GB)
  { for j in 0 1 2; do for s in 78 34 12 14 18; do t=$(tag $j $s); mir "$(hof $s)" "$GBB" "$(epsb $j)" "$t" "$D/$t.req"; done; done
    if [ "$L" = 21 ]; then for j in 0 1 2; do mir "$(hof 12)" "$GBB" "$(epsb $j)" "Y$j" "$D/Y$j.req" mid=0 own=1; done; mir "$(hof 12)" "$GBB" "$(epsb 1)" C1 "$D/P3.req" axes=0,1,2; fi; } > "$LG/requests_L$L.txt" 2>&1
  node "$HOST" geven "$D" "$L" "$ROOT" > "$LG/geven_L$L.txt" 2>&1; need "geven_L$L" "G-EVEN box $L GREEN"; grep -q "NOT CONVICTED" "$LG/geven_L$L.txt" && fail "P-EVEN"
  node "$HOST" gturn "$D" "$L" "$ROOT" > "$LG/gturn_L$L.txt" 2>&1; need "gturn_L$L" "G-TURN box $L GREEN"; grep -q "NOT CONVICTED" "$LG/gturn_L$L.txt" && fail "P-TURN"
  { for j in 0 1 2; do for s in 78 34 12 14 18; do lane "$D" "$(tag $j $s)"; done; done; } > "$LG/lanes_L$L.txt" 2>&1
  [ "$(grep -c 'records answered' "$LG/lanes_L$L.txt")" = 15 ] || fail "lanes L$L"; echo "DONE cells L$L" ;;
bits)
  GBB=$(GB); E1=$(epsd 1)
  { mir "$(hof 12)" "$GBB" "$(epsb 1)" C1 "$D/BT.req" draw=16; mir "$(hof 12)" "$GBB" "$(bits "$E1 + 1e-9")" C1 "$D/PB.req" draw=16
    sched "referee kernel mode L$L G-BITS" 1.5 3600 "$BIN/br1ref" answer kernel "$D/BT.req" "$D/BT.ref.tab" "$TH"
    sched "referee kernel mode L$L P-BITS" 1.5 3600 "$BIN/br1ref" answer kernel "$D/PB.req" "$D/PB.ref.tab" "$TH"
    node "$HOST" gbits "$D" "$L" "$ROOT"; } > "$LG/gbits_L$L.txt" 2>&1
  need "gbits_L$L" "GREEN; P-BITS CONVICTED"; echo "DONE G-BITS green on L$L" ;;
form)
  { for j in 0 1 2; do for s in 78 34 12 14 18; do t=$(tag $j $s); sched "form L$L $t" 0.5 7200 node "$FORM" form "$D" "${t#C}" "$(epsd $j)" "$(tof $s)" C "$L" 54 "rows=$D/$t.rows"; done; done; } > "$LG/form_L$L.txt" 2>&1
  [ "$(grep -c 'done: rc 0' "$LG/form_L$L.txt")" = 15 ] || fail "form L$L"; echo "DONE form L$L" ;;
gchi)
  sched "turns plant P-CHI" 1 7200 node "$HERE/tools/turns.mjs" "$BIN/br3ref" "$ROOT/turnwork_p" "$LG/turns_pchi.txt" plant=chi > "$LG/turns_pchi_job.txt" 2>&1
  node "$HOST" gchi "$ROOT" "$LG/turns_pchi.txt" > "$LG/gchi.txt" 2>&1; need gchi "G-CHI GREEN"; need gchi "P-CHI CONVICTED"; echo "DONE G-CHI green" ;;
pin)
  S="$ROOT/pin"; mkdir -p "$S"
  sched "G-FORM-PIN" 0.5 7200 bash -c "for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54; done > '$S/form.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54; done > '$S/kept.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54 plant=nq; done > '$S/kept_nq.out'" > "$LG/pin_jobs.txt" 2>&1
  a=$(grep -v '^[0-9]' "$S/form.out" | sha256sum | cut -d' ' -f1); b=$(grep -v '^[0-9]' "$S/kept.out" | sha256sum | cut -d' ' -f1); c=$(grep -v '^[0-9]' "$S/kept_nq.out" | sha256sum | cut -d' ' -f1)
  { echo "form $a (sixspin.txt 340bcadb8ea19407f75d89427556d2e1faef1e9e963b1729698d1d973410bd0e)"; echo "kept $b (kept_branch.txt 8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb)"; echo "kept with 2L + 1 momenta $c"; } > "$LG/gpin.txt"
  [ "$a" = 340bcadb8ea19407f75d89427556d2e1faef1e9e963b1729698d1d973410bd0e ] && [ "$b" = 8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb ] || fail "G-FORM-PIN"
  [ "$c" != 8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb ] || fail "P-FORM-PIN"
  echo "G-FORM-PIN GREEN; P-FORM-PIN CONVICTED" >> "$LG/gpin.txt"; echo "DONE G-FORM-PIN green" ;;
gcells)
  node "$HOST" greplay "$ROOT/L21" > "$LG/greplay.txt" 2>&1; need greplay "G-REPLAY GREEN"; need greplay "P-REPLAY CONVICTED"
  node "$HOST" gcells "$ROOT" > "$LG/gcells.txt" 2>&1; need gcells "G-START GREEN"; need gcells "G-ONE GREEN"; need gcells "G-FORM GREEN"
  echo "DONE G-REPLAY, G-ONE, G-SAME (see gcells.txt), G-FORM" ;;
plants)
  for p in one same label two onelevel start; do node "$HOST" gcells "$ROOT" --plant $p > "$LG/plant_$p.txt" 2>&1; need "plant_$p" ": CONVICTED"; done
  node "$HOST" gcells "$ROOT" > "$LG/gcells_after_plants.txt" 2>&1
  sched "form P-FORM L21 C1" 0.5 7200 bash -c "mkdir -p '$ROOT/pform' && cp '$ROOT/L21/C1.tab' '$ROOT/pform/' && node '$FORM' form '$ROOT/pform' 1 '$(L=21; epsd 1)' 0.5 C 21 54 rows='$ROOT/pform/C1.rows' plant=pole" > "$LG/plant_form_job.txt" 2>&1
  mv "$ROOT/L21/C1.rows" "$ROOT/L21/C1.rows.true"; cp "$ROOT/pform/C1.rows" "$ROOT/L21/C1.rows"; node "$HOST" gcells "$ROOT" > "$LG/plant_form.txt" 2>&1; mv "$ROOT/L21/C1.rows.true" "$ROOT/L21/C1.rows"
  node "$HOST" gcells "$ROOT" > "$LG/gcells.txt" 2>&1
  grep -q "G-FORM RED\|G-FORM box 21" "$LG/plant_form.txt" && echo "P-FORM: G-FORM fails at 1 cell or more: CONVICTED" >> "$LG/plant_form.txt"; need plant_form "P-FORM: G-FORM fails at 1 cell or more: CONVICTED"
  sched "cross-form G-VAR" 1 36000 node "$HERE/tools/cross_form.mjs" var "$LG/gvar.txt" > "$LG/gvar_job.txt" 2>&1; need gvar "G-VAR GREEN"; need gvar "P-VAR.*: CONVICTED"
  touch "$ROOT/GATES_GREEN"
  for p in bracket cross carrier law box sector; do node "$HOST" lines "$ROOT" --plant $p > "$LG/plant_$p.txt" 2>&1; grep -q "CONVICTED\|NOT CONVICTED" "$LG/plant_$p.txt"; done
  echo "DONE plants (see plant_*.txt)" ;;
formone)
  for LL in 15 21 27; do sched "form one-rate side L$LL (amendment 1)" 0.5 14400 node "$HERE/tools/form_one.mjs" "$ROOT" "$LL"; done > "$LG/form_one.txt" 2>&1
  [ "$(grep -c "^DONE form_one" "$LG/form_one.txt")" = 3 ] || fail "form_one"; echo "DONE form one-rate side" ;;
lines)
  [ -e "$ROOT/GATES_GREEN" ] || fail "the gates are not green"
  node "$HOST" lines "$ROOT" > "$LG/lines.txt" 2>&1; grep "^line" "$LG/lines.txt"; node "$HOST" lines "$ROOT" > "$LG/lines_again.txt" 2>&1; cmp -s "$LG/lines.txt" "$LG/lines_again.txt" && echo "lines read twice: byte-equal" || fail "lines read twice differ"; echo "DONE lines" ;;
second)
  R2="${ROOT}_2"; mkdir -p "$R2"
  for LL in 15 21 27; do L=$LL; D2="$R2/L$L"; mkdir -p "$D2"; cp "$ROOT/L$L/"*.req "$D2/"
    for t in Z78 Z34 Z12 Z14 Z18 C0 C0x78 C0x34 C0x14 C0x18 C1 C78 C34 C14 C18 C2 C2x78 C2x34 C2x14 C2x18; do [ -e "$D2/$t.req" ] && lane "$D2" "$t"; done >> "$LG/second_lanes.txt" 2>&1
    for t in Z78 Z34 Z12 Z14 Z18 C0 C0x78 C0x34 C0x14 C0x18 C1 C78 C34 C14 C18 C2 C2x78 C2x34 C2x14 C2x18; do a=$(LC_ALL=C sort "$ROOT/L$L/$t.tab" | sha256sum | cut -c1-64); b=$(LC_ALL=C sort "$D2/$t.tab" | sha256sum | cut -c1-64); echo "L$L $t $a $b $([ "$a" = "$b" ] && echo equal || echo DIFFERS)"; done >> "$LG/second.txt"; done
  echo "second read: $(grep -c ' equal$' "$LG/second.txt") of $(wc -l < "$LG/second.txt") tables equal on their canonical digests" | tee -a "$LG/second.txt"; echo "DONE second" ;;
*) echo "unknown stage $STAGE"; exit 2 ;;
esac

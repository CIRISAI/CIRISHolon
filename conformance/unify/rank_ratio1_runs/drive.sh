#!/bin/bash
# RANK-RATIO-1 (conformance/unify/RANK_RATIO1_STAKE.md), stage by stage, on MIRROR-1's driver (mirror1_run/drive.sh).
# Every kernel, referee and form job goes through the scheduler, one at a time; a red gate stops the stage.
# usage: drive.sh <stage> <directory holding br3ref and br1ref> <data root> <log dir> [L]
#   stages: digests | count | zero L | probe L | cells L | bits L | form L | pin | gcells | plants | lines | second
set -u
STAGE="$1"; BIN="$2"; ROOT="$3"; LG="$4"; L="${5:-}"
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/ratio_host.mjs"; FORM="$HERE/../six_spin/sixspin_box.mjs"
TH=2; M1="${M1_DATA:-$ROOT/../data-mirror1}"
mkdir -p "$ROOT" "$LG"
sched() { local kind="$1" peak="$2" to="$3"; shift 3; ~/.local/bin/grace-sched run --owner holon --kind "c131 rank-ratio1 $kind" --peak "$peak" --priority low --wait 86400 --timeout "$to" -- nice -n 19 "$@"; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
need() { grep -q -- "$2" "$LG/$1.txt" || { echo "FAILED at $1: '$2' not found"; exit 1; }; }
H34=$(bits "Math.log(4)"); H12=$(bits "Math.log(2)"); H14=$(bits "Math.log(4/3)"); G0=$(bits "0.14")
hof() { case "$1" in 34) echo "$H34";; 12) echo "$H12";; 14) echo "$H14";; esac; }
tof() { case "$1" in 34) echo 0.75;; 12) echo 0.5;; 14) echo 0.25;; esac; }
tag() { if [ "$2" = 12 ]; then echo "C$1"; elif [ "$1" = 1 ]; then echo "C$2"; else echo "C$1x$2"; fi; }
epsb() { bits "21 * 2 ** $1 / (1024 * $L)"; }
lane() { local D="$1" t="$2"; rm -f "${D:?}/$t.tab"; local s0; s0=$(date +%s.%N); sched "lane R: L$L $t" 1.5 7200 node "$TL/mr1_run.mjs" "$D/$t.req" "$D/$t.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on .*||"; local n; n=$(wc -l < "$D/$t.req"); echo "lane L$L $t: $n requests, elapsed $(node -e "console.log((Number(process.argv[2]) - Number(process.argv[1])).toFixed(1))" "$s0" "$(date +%s.%N)") s at $TH threads"; }
mir() { "$BIN/br3ref" mirror "$L" "$D/sched.txt" "$@" | sed "s|$D/||g"; }
D="$ROOT/L$L"
[ -n "$L" ] && { mkdir -p "$D"; node -e 'const L = Number(process.argv[1]); console.log("AS1 " + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$L" > "$D/sched.txt"; }
GB() { awk '$1 == "1/2" { print $2 }' "$D/gamma.txt"; }

case "$STAGE" in
digests)
  { sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" "$FORM" "$HOST" "$BIN/br3ref" "$BIN/br1ref" | sed "s|$TL/||; s|$HERE/||; s|$BIN/||"; } > "$LG/digests.txt"
  need digests "^6e83934a"; need digests "^ce93adce"; echo "DONE digests bound" ;;
count)
  : > "$LG/count_raw.txt"
  for LL in 9 15 18 21 27; do L=$LL; D="$ROOT/count"; mkdir -p "$D"; node -e 'const L = Number(process.argv[1]); console.log("AS1 " + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$L" > "$D/sched.txt"
    n=$(mir "$H12" "$G0" "$(bits 0)" N "$D/N.req" sect=1 | sed -n 's/.*copies; \([0-9]*\) mirror modes.*/\1/p'); echo "count $L rule $n" >> "$LG/count_raw.txt"; done
  L=27; n=$(mir "$H12" "$G0" "$(bits 0)" N "$D/N.req" sect=1 nocone=1 | sed -n 's/.*copies; \([0-9]*\) mirror modes.*/\1/p'); echo "count 27 nocone $n" >> "$LG/count_raw.txt"
  rm -f "${D:?}/N.req" "${D:?}/N.req.ref"
  node "$HOST" gcount "$LG/count_raw.txt" > "$LG/gcount.txt" 2>&1; need gcount "G-COUNT GREEN; P-COUNT CONVICTED"; echo "DONE G-COUNT green, P-COUNT convicted" ;;
probe)
  # the first job on a box: G-ZERO at strength 3/4, its elapsed time per request
  mir "$H34" "$G0" "$(bits 0)" Z34 "$D/Z34.req" sect=1 > "$LG/probe_L$L.txt"; lane "$D" Z34 >> "$LG/probe_L$L.txt"; cat "$LG/probe_L$L.txt"; echo "DONE probe L$L" ;;
zero)
  { for s in 34 12 14; do [ -s "$D/Z$s.tab" ] && [ "$s" = 34 ] && continue; mir "$(hof $s)" "$G0" "$(bits 0)" "Z$s" "$D/Z$s.req" sect=1; lane "$D" "Z$s"; done
    if [ "$L" = 21 ]; then mir "$H12" "$G0" "$(bits 0)" PZ "$D/PZ.req" sect=1 ch=2; lane "$D" PZ; fi
    node "$HOST" gzero "$D" "$L"; } > "$LG/gzero_L$L.txt" 2>&1
  need "gzero_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gzero_L$L.txt" && { echo "FAILED: P-ZERO not convicted"; exit 1; }
  { for s in 34 12 14; do sched "form zero L$L $s" 0.5 3600 node "$FORM" zero "$D" "$s" "$(tof $s)" "$L" 54 "$D/W$s.txt"; done; node "$HOST" gheavy "$D" "$L"; } > "$LG/gheavy_L$L.txt" 2>&1
  need "gheavy_L$L" "GREEN; P-HEAVY CONVICTED"; echo "DONE G-ZERO and G-HEAVY green on L$L" ;;
cells)
  GBB=$(GB)
  { for j in 0 1 2; do for s in 12 34 14; do t=$(tag $j $s); mir "$(hof $s)" "$GBB" "$(epsb $j)" "$t" "$D/$t.req"; done; done
    if [ "$L" = 21 ]; then for j in 0 1 2; do mir "$H12" "$GBB" "$(epsb $j)" "Y$j" "$D/Y$j.req" mid=0 own=1; done; mir "$H12" "$GBB" "$(epsb 1)" C1 "$D/P3.req" axes=0,1,2; fi; } > "$LG/requests_L$L.txt" 2>&1
  node "$HOST" geven "$D" "$L" > "$LG/geven_L$L.txt" 2>&1; need "geven_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/geven_L$L.txt" && { echo "FAILED: P-EVEN"; exit 1; }
  node "$HOST" gturn "$D" "$L" > "$LG/gturn_L$L.txt" 2>&1; need "gturn_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gturn_L$L.txt" && { echo "FAILED: P-TURN"; exit 1; }
  { for j in 0 1 2; do for s in 12 34 14; do lane "$D" "$(tag $j $s)"; done; done; } > "$LG/lanes_L$L.txt" 2>&1
  grep -c "records answered" "$LG/lanes_L$L.txt"; echo "DONE cells L$L" ;;
bits)
  GBB=$(GB)
  { mir "$H12" "$GBB" "$(epsb 1)" C1 "$D/BT.req" draw=16; mir "$H12" "$GBB" "$(bits "21 * 2 / (1024 * $L) + 1e-9")" C1 "$D/PB.req" draw=16
    sched "referee kernel mode L$L G-BITS" 1.5 3600 "$BIN/br1ref" answer kernel "$D/BT.req" "$D/BT.ref.tab" "$TH"
    sched "referee kernel mode L$L P-BITS" 1.5 3600 "$BIN/br1ref" answer kernel "$D/PB.req" "$D/PB.ref.tab" "$TH"
    node "$HOST" gbits "$D" "$L"; } > "$LG/gbits_L$L.txt" 2>&1
  need "gbits_L$L" "GREEN; P-BITS CONVICTED"; echo "DONE G-BITS green on L$L" ;;
form)
  { for j in 0 1 2; do for s in 12 34 14; do t=$(tag $j $s); sched "form L$L $t" 0.5 7200 node "$FORM" form "$D" "${t#C}" "$(node -e "console.log(21 * 2 ** $j / (1024 * $L))")" "$(tof $s)" C "$L" 54 "rows=$D/$t.rows"; done; done; } > "$LG/form_L$L.txt" 2>&1
  echo "DONE form L$L" ;;
pin)
  S="$ROOT/pin"; mkdir -p "$S"
  sched "G-FORM-PIN" 0.5 7200 bash -c "for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54; done > '$S/form.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54; done > '$S/kept.out'; for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54 plant=nq; done > '$S/form_nq.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54 plant=nq; done > '$S/kept_nq.out'" > "$LG/pin_jobs.txt" 2>&1
  for k in form kept form_nq kept_nq; do echo "$k $(grep -v '^[0-9]' "$S/$k.out" | sha256sum | cut -d' ' -f1)"; done > "$LG/pin_raw.txt"
  node "$HOST" gpin "$LG/pin_raw.txt" > "$LG/gpin.txt" 2>&1; need gpin "G-FORM-PIN GREEN; P-FORM-PIN CONVICTED"; echo "DONE G-FORM-PIN green" ;;
gcells)
  node "$HOST" greplay "$ROOT/L21" > "$LG/greplay.txt" 2>&1; need greplay "G-REPLAY GREEN"; need greplay "P-REPLAY CONVICTED"
  node "$HOST" gcells "$ROOT" > "$LG/gcells.txt" 2>&1; need gcells "G-ONE GREEN"; need gcells "G-FORM GREEN"
  echo "DONE G-REPLAY, G-ONE, G-SAME (per start, see gcells.txt), G-FORM" ;;
plants)
  node "$HOST" gcells "$ROOT" --plant one > "$LG/plant_one.txt" 2>&1; need plant_one ": CONVICTED"
  node "$HOST" gcells "$ROOT" --plant same > "$LG/plant_same.txt" 2>&1; need plant_same ": CONVICTED"
  node "$HOST" gcells "$ROOT" --plant label > "$LG/plant_label.txt" 2>&1; need plant_label ": CONVICTED"
  # P-FORM: the form with a plus for the minus, on the box of 21 at its middle cell
  P="$ROOT/pform"; mkdir -p "$P"; cp "$ROOT/L21/C1.tab" "$P/"
  sched "form P-FORM L21 C1" 0.5 7200 node "$FORM" form "$P" 1 "$(node -e 'console.log(21 * 2 / (1024 * 21))')" 0.5 C 21 54 rows="$P/C1.rows" plant=pole > "$LG/plant_form_job.txt" 2>&1
  node -e '
    const fs = require("fs"); const P = process.argv[1], R = process.argv[2];
    const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt("0x" + w)); return dv.getFloat64(0); };
    const rows = (f) => new Map(fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((l) => { const w = l.split(" "); return [w[0], w.slice(1).map(fx)]; }));
    const a = rows(R + "/L21/C1.rows"), b = rows(P + "/C1.rows"); let moved = 0; for (const [k, v] of a) { const u = b.get(k); if (u && u.slice(0, 5).some((x, i) => Math.abs(x / v[i] - 1) > 0.125)) moved++; }
    console.log("P-FORM rows moved past 0.125 at " + moved + " of " + a.size + " modes");' "$P" "$ROOT" > "$LG/plant_form.txt"
  cp "$P/C1.rows" "$ROOT/L21/C1.rows.pole"; mv "$ROOT/L21/C1.rows" "$ROOT/L21/C1.rows.true"; cp "$ROOT/L21/C1.rows.pole" "$ROOT/L21/C1.rows"
  node "$HOST" gcells "$ROOT" >> "$LG/plant_form.txt" 2>&1; mv "$ROOT/L21/C1.rows.true" "$ROOT/L21/C1.rows"; rm -f "${ROOT:?}/L21/C1.rows.pole"
  node "$HOST" gcells "$ROOT" > "$LG/gcells_after_pform.txt" 2>&1; cmp -s <(grep -v "^$" "$LG/gcells.txt") <(grep -v "^$" "$LG/gcells_after_pform.txt") || { echo "FAILED: gcells changed after P-FORM restored the rows"; exit 1; }
  grep -q "G-FORM RED" "$LG/plant_form.txt" && echo "P-FORM: G-FORM fails at 1 cell or more: CONVICTED" >> "$LG/plant_form.txt"; need plant_form "P-FORM: G-FORM fails at 1 cell or more: CONVICTED"
  touch "$ROOT/GATES_GREEN"
  for p in tau rho sigma cross; do node "$HOST" lines "$ROOT" --plant $p > "$LG/plant_$p.txt" 2>&1; grep -q "^plant $p: CONVICTED\|^plant $p: NOT APPLICABLE" "$LG/plant_$p.txt" || { echo "FAILED at plant_$p"; exit 1; }; done
  echo "DONE plants" ;;
lines)
  [ -e "$ROOT/GATES_GREEN" ] || { echo "FAILED: the gates are not green"; exit 1; }
  node "$HOST" lines "$ROOT" > "$LG/lines.txt" 2>&1; grep "^line" "$LG/lines.txt"; echo "DONE lines" ;;
second)
  # the read made again, in order, into a second root; canonical digests compared table by table
  R2="${ROOT}_2"; mkdir -p "$R2"
  for LL in 15 21 27; do L=$LL; D2="$R2/L$L"; mkdir -p "$D2"; cp "$ROOT/L$L/"*.req "$D2/"
    for t in Z34 Z12 Z14 C0 C0x34 C0x14 C1 C34 C14 C2 C2x34 C2x14; do [ -e "$D2/$t.req" ] && lane "$D2" "$t"; done >> "$LG/second_lanes.txt" 2>&1
    node "$HOST" canon "$ROOT/L$L" > "$LG/canon1_L$L.txt"; node "$HOST" canon "$D2" > "$LG/canon2_L$L.txt"
    join "$LG/canon1_L$L.txt" "$LG/canon2_L$L.txt" | awk -v L="$L" '{ n++; if ($2 == $3) s++ } END { print "second read box " L ": " s " of " n " tables equal on their canonical digests" }' >> "$LG/second.txt"; done
  cat "$LG/second.txt"; echo "DONE second" ;;
*) echo "unknown stage $STAGE"; exit 2 ;;
esac

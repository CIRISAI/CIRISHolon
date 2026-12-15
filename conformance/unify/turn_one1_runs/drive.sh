#!/bin/bash
# TURN-ONE-1 (conformance/unify/TURN_ONE1_STAKE.md, frozen), stage by stage, on TURN-SPREAD-1's driver.
# Every referee, form and kernel job goes through the scheduler, one at a time; a red gate stops the stage.
# usage: drive.sh <stage> <directory holding br3ref and br1ref> <data root> <log dir> [L]
#   stages: digests | count | zero L | replay | pin | cells L | bits L | form L | place | conv | gcells | lines | beside | second
set -u
STAGE="$1"; BIN="$2"; ROOT="$3"; LG="$4"; L="${5:-}"
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/one_host.mjs"; FORM="$HERE/../six_spin/sixspin_one.mjs"
TH=3; M1="${M1_DATA:-$ROOT/../data-mirror1}"
mkdir -p "$ROOT" "$LG"
sched() { local kind="$1" peak="$2" to="$3"; shift 3; ~/.local/bin/grace-sched run --owner holon --kind "c131 turn-one1 $kind" --peak "$peak" --priority low --wait 86400 --timeout "$to" -- nice -n 19 "$@"; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
need() { grep -q -- "$2" "$LG/$1.txt" || { echo "FAILED at $1: '$2' not found"; exit 1; }; }
H34=$(bits "Math.log(4)"); H12=$(bits "Math.log(2)"); H14=$(bits "Math.log(4/3)"); HS=$(bits "2 / 512"); G0=$(bits "0.14")
TS=$(node -e 'console.log(1 - Math.exp(-2 / 512))')
hof() { case "$1" in 34) echo "$H34";; 12) echo "$H12";; 14) echo "$H14";; esac; }
tof() { case "$1" in 34) echo 0.75;; 12) echo 0.5;; 14) echo 0.25;; esac; }
host() { node "$HOST" "$@"; }
lane() { local D="$1" t="$2"; rm -f "${D:?}/$t.tab"; local s0; s0=$(date +%s.%N); sched "lane R: L$L $t" 1.5 36000 node "$TL/mr1_run.mjs" "$D/$t.req" "$D/$t.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on [^;]*||"; local n; n=$(wc -l < "$D/$t.req"); echo "lane L$L $t: $n requests, elapsed $(node -e "console.log((Number(process.argv[2]) - Number(process.argv[1])).toFixed(1))" "$s0" "$(date +%s.%N)") s at $TH threads"; }
schedfile() { mkdir -p "$1"; node -e 'const L = Number(process.argv[1]), T = Number(process.argv[2]); console.log("AS1 " + Array.from({ length: T }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$2" "$3" > "$1/sched.txt"; }
mir() { local DD="$1"; shift; "$BIN/br3ref" mirror "$L" "$DD/sched.txt" "$@" | sed "s|$DD/||g"; }
D="$ROOT/L$L"
[ -n "$L" ] && { schedfile "$D" "$L" 512; schedfile "$D/S" "$L" 4096; }
GB() { awk '$1 == "1/2" { print $2 }' "$D/gamma.txt"; }

case "$STAGE" in
digests)
  { sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" "$FORM" "$HOST" "$BIN/br3ref" "$BIN/br1ref" | sed "s|$TL/||; s|$HERE/||; s|$BIN/||"; } > "$LG/digests.txt"
  need digests "^6e83934a"; need digests "^ce93adce"; echo "DONE digests bound" ;;
count)
  : > "$LG/count_raw.txt"; DC="$ROOT/count"
  for LL in 15 21 27 33; do L=$LL; schedfile "$DC" "$L" 512; n=$(mir "$DC" "$H12" "$G0" "$(bits 0)" N "$DC/N.req" sect=1 | sed -n 's/.*copies; \([0-9]*\) mirror modes.*/\1/p'); echo "count $L rule $n" >> "$LG/count_raw.txt"; done
  L=27; schedfile "$DC" 27 512; n=$(mir "$DC" "$H12" "$G0" "$(bits 0)" N "$DC/N.req" sect=1 nocone=1 | sed -n 's/.*copies; \([0-9]*\) mirror modes.*/\1/p'); echo "count 27 nocone $n" >> "$LG/count_raw.txt"
  rm -f "${DC:?}/N.req" "${DC:?}/N.req.ref"
  host gcount "$LG/count_raw.txt" > "$LG/gcount.txt" 2>&1; need gcount "G-COUNT GREEN; P-COUNT CONVICTED"; echo "DONE G-COUNT green, P-COUNT convicted" ;;
zero)
  { for s in 34 12 14; do mir "$D" "$(hof $s)" "$G0" "$(bits 0)" "Z$s" "$D/Z$s.req" sect=1; lane "$D" "Z$s"; done
    if [ "$L" = 21 ]; then mir "$D" "$H12" "$G0" "$(bits 0)" PZ "$D/PZ.req" sect=1 ch=2; lane "$D" PZ; fi
    host gzero "$D" "$L"; } > "$LG/gzero_L$L.txt" 2>&1
  need "gzero_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gzero_L$L.txt" && { echo "FAILED: P-ZERO"; exit 1; }
  { for s in 34 12 14; do sched "form zero L$L $s" 0.5 3600 node "$FORM" zero "$D" "$s" "$(tof $s)" "$L" 54 "$D/W$s.txt"; done; host gheavy "$D" "$L"; } > "$LG/gheavy_L$L.txt" 2>&1
  need "gheavy_L$L" "GREEN; P-HEAVY CONVICTED"; echo "DONE G-ZERO and G-HEAVY green on L$L" ;;
replay)
  L=21; D="$ROOT/L21"; RP="$D/rep"; mkdir -p "$RP/PR"; cp "$D/sched.txt" "$RP/"; cp "$D/sched.txt" "$RP/PR/"; GBB=$(GB)
  tagc() { if [ "$2" = 12 ]; then echo "C$1"; elif [ "$1" = 1 ]; then echo "C$2"; else echo "C$1x$2"; fi; }
  { for j in 0 1 2; do for s in 12 34 14; do t=$(tagc $j $s); E=$(bits "21 * 2 ** $j / (1024 * 21)"); E2=$(bits "2 * 21 * 2 ** $j / (1024 * 21)")
      mir "$RP" "$(hof $s)" "$GBB" "$E" "$t" "$RP/$t.req" "epsv=$E,0,0"; mir "$RP/PR" "$(hof $s)" "$GBB" "$E2" "$t" "$RP/PR/$t.req" "epsv=$E2,0,0"
      lane "$RP" "$t"; lane "$RP/PR" "$t"; done; done; host greplay "$RP"; } > "$LG/greplay.txt" 2>&1
  need greplay "G-REPLAY GREEN"; grep -q "NOT CONVICTED" "$LG/greplay.txt" && { echo "FAILED: P-REPLAY"; exit 1; }; echo "DONE G-REPLAY green, P-REPLAY convicted" ;;
pin)
  S="$ROOT/pin"; mkdir -p "$S"
  sched "G-FORM-PIN" 0.5 7200 bash -c "for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54; done > '$S/form.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54; done > '$S/kept.out'; for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54 plant=nq; done > '$S/form_nq.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54 plant=nq; done > '$S/kept_nq.out'" > "$LG/pin_jobs.txt" 2>&1
  for k in form kept form_nq kept_nq; do echo "$k $(grep -v '^[0-9]' "$S/$k.out" | sha256sum | cut -d' ' -f1)"; done > "$LG/pin_raw.txt"
  host gpin "$LG/pin_raw.txt" > "$LG/gpin.txt" 2>&1; need gpin "G-FORM-PIN GREEN; P-FORM-PIN CONVICTED"; echo "DONE G-FORM-PIN green" ;;
cells)
  GBB=$(GB)
  { host kcells | while read -r car sg sfx t; do mir "$D" "$(hof "$sfx")" "$GBB" "$(bits 0)" "$t" "$D/$t.req" own=1 "subv=$(host vec "$car" "$sg" 1 bits)"; done
    for car in O F; do mir "$D/S" "$HS" "$GBB" "$(bits 0)" "S$car" "$D/S/S$car.req" own=1 "subv=$(host vec "$car" 1 1 bits)"; done
    if [ "$L" = 21 ]; then mir "$D" "$H12" "$GBB" "$(bits 0)" KF1x12 "$D/PT.req" own=1 "subv=$(host vecall F 1 1)"; fi; } > "$LG/requests_L$L.txt" 2>&1
  host gturn "$D" "$L" > "$LG/gturn_L$L.txt" 2>&1; need "gturn_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gturn_L$L.txt" && { echo "FAILED: P-TURN"; exit 1; }
  { host kcells | while read -r car sg sfx t; do lane "$D" "$t"; done; for car in O F; do lane "$D/S" "S$car"; done; } > "$LG/lanes_L$L.txt" 2>&1
  grep -c "records answered" "$LG/lanes_L$L.txt"; echo "DONE cells L$L" ;;
bits)
  GBB=$(GB)
  { for car in O F; do bt=$([ $car = O ] && echo BT || echo BF); pb=$([ $car = O ] && echo PB || echo PF)
      mir "$D" "$H12" "$GBB" "$(bits 0)" "K${car}1x12" "$D/$bt.req" own=1 draw=16 "subv=$(host vec $car 1 1 bits)"
      mir "$D" "$H12" "$GBB" "$(bits 0)" "K${car}1x12" "$D/$pb.req" own=1 draw=16 "subv=$(host vecplus $car 1 1)"
      sched "referee kernel mode L$L G-BITS $car" 1.5 3600 "$BIN/br1ref" answer kernel "$D/$bt.req" "$D/$bt.ref.tab" "$TH"
      sched "referee kernel mode L$L P-BITS $car" 1.5 3600 "$BIN/br1ref" answer kernel "$D/$pb.req" "$D/$pb.ref.tab" "$TH"; done
    host gbits "$D" "$L"; } > "$LG/gbits_L$L.txt" 2>&1
  need "gbits_L$L" "GREEN; P-BITS CONVICTED"; echo "DONE G-BITS green on L$L" ;;
form)
  { host kcells | while read -r car sg sfx t; do echo "$t $D/$t.req.ref $(host vec "$car" "$sg" 1) $(tof "$sfx") $D/$t.flev"; done
    host fcells | while read -r car sg lam ex t; do echo "$t $D/KO1x12.req.ref $(host vec "$car" "$sg" "$lam" "$ex") $TS $D/$t.flev"; done
    for car in O F; do echo "S$car $D/S/S$car.req.ref $(host vec "$car" 1 1) $TS $D/S/S$car.flev"; done; } > "$D/form_jobs.txt"
  sched "form L$L, $(wc -l < "$D/form_jobs.txt") cells" 0.5 86400 bash -c "while read -r t ref j tp out; do node '$FORM' lev \"\$ref\" \"\$t\" \"\$j\" \"\$tp\" $L 54 \"\$out\"; done < '$D/form_jobs.txt'" > "$LG/form_L$L.txt" 2>&1
  grep -c "sixspin_one lev" "$LG/form_L$L.txt"; echo "DONE form L$L" ;;
place)
  L=21; D="$ROOT/L21"; GBB=$(GB)
  { for p in 1 2; do host premodes "$D/KO1x12.req.ref" 21 "$p" > "$D/pre$p.txt"
      mir "$D" "$HS" "$GBB" "$(bits 0)" "GPO$p" "$D/GPO$p.req" own=1 "place=$p" "modes=$D/pre$p.txt" "subv=$(host vecaxis $p 1 1 bits)"
      mir "$D" "$HS" "$GBB" "$(bits 0)" "GPF$p" "$D/GPF$p.req" own=1 "place=$p" "modes=$D/pre$p.txt" "subv=$(host vec F 1 1 bits)"; done
    mir "$D" "$HS" "$GBB" "$(bits 0)" PP1 "$D/PP1.req" own=1 place=1 "modes=$D/pre1.txt" "subv=$(host vec O 1 1 bits)"
    sched "form G-PLACE" 0.5 7200 bash -c "node '$FORM' lev '$D/GPO1.req.ref' GPO1 '$(host vecaxis 1 1 1)' $TS 21 54 '$D/GPO1.flev' place=1; node '$FORM' lev '$D/GPO2.req.ref' GPO2 '$(host vecaxis 2 1 1)' $TS 21 54 '$D/GPO2.flev' place=2; node '$FORM' lev '$D/GPF1.req.ref' GPF1 '$(host vec F 1 1)' $TS 21 54 '$D/GPF1.flev' place=1; node '$FORM' lev '$D/GPF2.req.ref' GPF2 '$(host vec F 1 1)' $TS 21 54 '$D/GPF2.flev' place=2; node '$FORM' lev '$D/PP1.req.ref' PP1 '$(host vec O 1 1)' $TS 21 54 '$D/PP1.flev' place=1"
    host gplace "$D"; } > "$LG/gplace.txt" 2>&1
  need gplace "G-PLACE GREEN; P-PLACE CONVICTED"; echo "DONE G-PLACE green" ;;
conv)
  D="$ROOT/L21"; sched "form P-CONV" 0.5 7200 node "$FORM" lev "$D/KO1x12.req.ref" PC "$(host vec O 1 1)" "$TS" 21 54 "$D/PC.flev" convdiv=1048576 > "$LG/pconv_job.txt" 2>&1
  host gconv "$ROOT" > "$LG/gconv.txt" 2>&1; need gconv "G-CONV GREEN"; need gconv "P-CONV CONVICTED"; echo "DONE G-CONV green, P-CONV convicted" ;;
gcells)
  host gcells "$ROOT" > "$LG/gcells.txt" 2>&1; need gcells "GCELLS GREEN"
  host gcells "$ROOT" --plant one > "$LG/plant_one.txt" 2>&1; need plant_one ": CONVICTED"
  host gcells "$ROOT" --plant forms > "$LG/plant_forms.txt" 2>&1; need plant_forms ": CONVICTED"
  D="$ROOT/L21"; sched "form P-FORM" 0.5 7200 node "$FORM" lev "$D/KO1x12.req.ref" PFORM "$(host vec O 1 1)" 0.5 21 54 "$D/PFORM.flev" plant=pole > "$LG/plant_form_job.txt" 2>&1
  host gcells "$ROOT" --plant form > "$LG/plant_form.txt" 2>&1; need plant_form ": CONVICTED"
  touch "$ROOT/GATES_GREEN"; echo "DONE G-ONE, G-FORM, G-FORM-S green; P-ONE, P-FORM-S, P-FORM convicted" ;;
lines)
  [ -e "$ROOT/GATES_GREEN" ] || { echo "FAILED: the gates are not green"; exit 1; }
  host lines "$ROOT" > "$LG/lines.txt" 2>&1; cat "$LG/lines.txt"
  for p in box hit cross; do host lines "$ROOT" --plant $p > "$LG/plant_$p.txt" 2>&1; tail -1 "$LG/plant_$p.txt"; done; echo "DONE lines" ;;
beside)
  host beside "$ROOT" > "$LG/beside.txt" 2>&1; tail -4 "$LG/beside.txt"; echo "DONE beside" ;;
second)
  R2="${ROOT}_2"; : > "$LG/second.txt"
  for LL in 15 21 27; do L=$LL; D2="$R2/L$L"; mkdir -p "$D2/S"; cp "$ROOT/L$L/"*.req "$D2/"; cp "$ROOT/L$L/S/"*.req "$D2/S/"
    { for t in Z34 Z12 Z14 $(host kcells | awk '{ print $4 }'); do lane "$D2" "$t"; done; lane "$D2/S" SO; lane "$D2/S" SF; } >> "$LG/second_lanes.txt" 2>&1
    for sub in "" "/S"; do host canon "$ROOT/L$L$sub" | grep -v -E '^(BT|BF|PB|PF)\.ref\.tab|^PZ\.tab' > "$LG/canon1_L$L${sub:+_S}.txt"; host canon "$D2$sub" | grep -v -E '^PZ\.tab|^PT\.tab' > "$LG/canon2_L$L${sub:+_S}.txt"
      join "$LG/canon1_L$L${sub:+_S}.txt" "$LG/canon2_L$L${sub:+_S}.txt" | awk -v L="$L$sub" '{ n++; if ($2 == $3) s++ } END { print "second read box " L ": " s " of " n " tables equal on their canonical digests" }' >> "$LG/second.txt"; done; done
  cat "$LG/second.txt"; echo "DONE second" ;;
*) echo "unknown stage $STAGE"; exit 2 ;;
esac

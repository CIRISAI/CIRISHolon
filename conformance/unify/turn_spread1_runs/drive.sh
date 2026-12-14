#!/bin/bash
# TURN-SPREAD-1 (conformance/unify/TURN_SPREAD1_STAKE.md, frozen; amendments 1 and 2), stage by stage, on RANK-RATIO-1's driver.
# Every referee, form and kernel job goes through the scheduler, one at a time; a red gate stops the stage.
# usage: drive.sh <stage> <directory holding br3ref and br1ref> <data root> <log dir> [L]
#   stages: digests | count | zero L | replay | pin | cells L | bits L | form L | place L | conv | gcells | line | hand | second
set -u
STAGE="$1"; BIN="$2"; ROOT="$3"; LG="$4"; L="${5:-}"
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/spread_host.mjs"; FORM="$HERE/../six_spin/sixspin_axes.mjs"
TH=3; M1="${M1_DATA:-$ROOT/../data-mirror1}"
mkdir -p "$ROOT" "$LG"
sched() { local kind="$1" peak="$2" to="$3"; shift 3; ~/.local/bin/grace-sched run --owner holon --kind "c131 turn-spread1 $kind" --peak "$peak" --priority low --wait 86400 --timeout "$to" -- nice -n 19 "$@"; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
need() { grep -q -- "$2" "$LG/$1.txt" || { echo "FAILED at $1: '$2' not found"; exit 1; }; }
H34=$(bits "Math.log(4)"); H12=$(bits "Math.log(2)"); H14=$(bits "Math.log(4/3)"); G0=$(bits "0.14")
hof() { case "$1" in 34) echo "$H34";; 12) echo "$H12";; 14) echo "$H14";; esac; }
tof() { case "$1" in 34) echo 0.75;; 12) echo 0.5;; 14) echo 0.25;; esac; }
host() { node "$HOST" "$@"; }
lane() { local D="$1" t="$2"; rm -f "${D:?}/$t.tab"; local s0; s0=$(date +%s.%N); sched "lane R: L$L $t" 1.5 7200 node "$TL/mr1_run.mjs" "$D/$t.req" "$D/$t.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on .*||"; local n; n=$(wc -l < "$D/$t.req"); echo "lane L$L $t: $n requests, elapsed $(node -e "console.log((Number(process.argv[2]) - Number(process.argv[1])).toFixed(1))" "$s0" "$(date +%s.%N)") s at $TH threads"; }
D="$ROOT/L$L"
schedfile() { mkdir -p "$1"; node -e 'const L = Number(process.argv[1]); console.log("AS1 " + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$2" > "$1/sched.txt"; }
mir() { local DD="$1"; shift; "$BIN/br3ref" mirror "$L" "$DD/sched.txt" "$@" | sed "s|$DD/||g"; }
[ -n "$L" ] && schedfile "$D" "$L"
GB() { awk '$1 == "1/2" { print $2 }' "$D/gamma.txt"; }

case "$STAGE" in
digests)
  { sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" "$FORM" "$HOST" "$BIN/br3ref" "$BIN/br1ref" | sed "s|$TL/||; s|$HERE/||; s|$BIN/||"; } > "$LG/digests.txt"
  need digests "^6e83934a"; need digests "^ce93adce"; echo "DONE digests bound" ;;
count)
  : > "$LG/count_raw.txt"
  for LL in 15 21 27; do L=$LL; DC="$ROOT/count"; schedfile "$DC" "$L"
    n=$(mir "$DC" "$H12" "$G0" "$(bits 0)" N "$DC/N.req" sect=1 | sed -n 's/.*copies; \([0-9]*\) mirror modes.*/\1/p'); echo "count $L rule $n" >> "$LG/count_raw.txt"; done
  L=27; n=$(mir "$DC" "$H12" "$G0" "$(bits 0)" N "$DC/N.req" sect=1 nocone=1 | sed -n 's/.*copies; \([0-9]*\) mirror modes.*/\1/p'); echo "count 27 nocone $n" >> "$LG/count_raw.txt"
  rm -f "${DC:?}/N.req" "${DC:?}/N.req.ref"
  host gcount "$LG/count_raw.txt" > "$LG/gcount.txt" 2>&1; need gcount "G-COUNT GREEN; P-COUNT CONVICTED"; echo "DONE G-COUNT green, P-COUNT convicted" ;;
zero)
  { for s in 34 12 14; do mir "$D" "$(hof $s)" "$G0" "$(bits 0)" "Z$s" "$D/Z$s.req" sect=1; lane "$D" "Z$s"; done
    if [ "$L" = 21 ]; then mir "$D" "$H12" "$G0" "$(bits 0)" PZ "$D/PZ.req" sect=1 ch=2; lane "$D" PZ; fi
    host gzero "$D" "$L"; } > "$LG/gzero_L$L.txt" 2>&1
  need "gzero_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gzero_L$L.txt" && { echo "FAILED: P-ZERO not convicted"; exit 1; }
  { for s in 34 12 14; do sched "form zero L$L $s" 0.5 3600 node "$FORM" zero "$D" "$s" "$(tof $s)" "$L" 54 "$D/W$s.txt"; done; host gheavy "$D" "$L"; } > "$LG/gheavy_L$L.txt" 2>&1
  need "gheavy_L$L" "GREEN; P-HEAVY CONVICTED"; echo "DONE G-ZERO and G-HEAVY green on L$L" ;;
replay)
  # G-REPLAY: RANK-RATIO-1's nine box-21 cells through the per-axis path, MIRROR-1's default starts; P-REPLAY: eps doubled
  L=21; D="$ROOT/L21"; RP="$D/rep"; mkdir -p "$RP/PR"; cp "$D/sched.txt" "$RP/"; cp "$D/sched.txt" "$RP/PR/"; GBB=$(GB)
  tagc() { if [ "$2" = 12 ]; then echo "C$1"; elif [ "$1" = 1 ]; then echo "C$2"; else echo "C$1x$2"; fi; }
  { for j in 0 1 2; do for s in 12 34 14; do t=$(tagc $j $s); E=$(bits "21 * 2 ** $j / (1024 * 21)"); E2=$(bits "2 * 21 * 2 ** $j / (1024 * 21)")
      mir "$RP" "$(hof $s)" "$GBB" "$E" "$t" "$RP/$t.req" "epsv=$E,0,0"; mir "$RP/PR" "$(hof $s)" "$GBB" "$E2" "$t" "$RP/PR/$t.req" "epsv=$E2,0,0"
      lane "$RP" "$t"; lane "$RP/PR" "$t"; done; done; host greplay "$RP"; } > "$LG/greplay.txt" 2>&1
  need greplay "G-REPLAY GREEN"; need greplay "CONVICTED"; grep -q "NOT CONVICTED" "$LG/greplay.txt" && { echo "FAILED: P-REPLAY"; exit 1; }; echo "DONE G-REPLAY green, P-REPLAY convicted" ;;
pin)
  S="$ROOT/pin"; mkdir -p "$S"
  sched "G-FORM-PIN" 0.5 7200 bash -c "for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54; done > '$S/form.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54; done > '$S/kept.out'; for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54 plant=nq; done > '$S/form_nq.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54 plant=nq; done > '$S/kept_nq.out'" > "$LG/pin_jobs.txt" 2>&1
  for k in form kept form_nq kept_nq; do echo "$k $(grep -v '^[0-9]' "$S/$k.out" | sha256sum | cut -d' ' -f1)"; done > "$LG/pin_raw.txt"
  host gpin "$LG/pin_raw.txt" > "$LG/gpin.txt" 2>&1; need gpin "G-FORM-PIN GREEN; P-FORM-PIN CONVICTED"; echo "DONE G-FORM-PIN green" ;;
cells)
  GBB=$(GB)
  { host cells | while read -r i S o sfx t; do mir "$D" "$(hof "$sfx")" "$GBB" "$(host eps1 "$L" "$i")" "$t" "$D/$t.req" own=1 "epsv=$(host epsv "$L" "$i" "$S" "$o")"; done
    if [ "$L" = 21 ]; then mir "$D" "$H12" "$GBB" "$(host eps1 21 2)" T2s1o0x12 "$D/PT.req" own=1 "epsv=$(host epsv 21 2 1 1)"; fi; } > "$LG/requests_L$L.txt" 2>&1
  host gturn "$D" "$L" > "$LG/gturn_L$L.txt" 2>&1; need "gturn_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gturn_L$L.txt" && { echo "FAILED: P-TURN"; exit 1; }
  { host cells | while read -r i S o sfx t; do lane "$D" "$t"; done; } > "$LG/lanes_L$L.txt" 2>&1
  grep -c "records answered" "$LG/lanes_L$L.txt"; echo "DONE cells L$L" ;;
bits)
  GBB=$(GB)
  { mir "$D" "$H12" "$GBB" "$(host eps1 "$L" 1)" T1s1o0x12 "$D/BT.req" own=1 draw=16 "epsv=$(host epsv "$L" 1 1 0)"
    mir "$D" "$H12" "$GBB" "$(host eps1 "$L" 1)" T1s1o0x12 "$D/PB.req" own=1 draw=16 "epsv=$(host epsplus "$L" 1 1 0)"
    sched "referee kernel mode L$L G-BITS" 1.5 3600 "$BIN/br1ref" answer kernel "$D/BT.req" "$D/BT.ref.tab" "$TH"
    sched "referee kernel mode L$L P-BITS" 1.5 3600 "$BIN/br1ref" answer kernel "$D/PB.req" "$D/PB.ref.tab" "$TH"
    host gbits "$D" "$L"; } > "$LG/gbits_L$L.txt" 2>&1
  need "gbits_L$L" "GREEN; P-BITS CONVICTED"; echo "DONE G-BITS green on L$L" ;;
form)
  host cells | while read -r i S o sfx t; do echo "$t $(host epsj "$L" "$i" "$S" "$o") $(tof "$sfx")"; done > "$D/form_jobs.txt"
  sched "form L$L, 90 cells" 0.5 36000 bash -c "while read -r t j tp; do node '$FORM' lev '$D/'\$t.req.ref \$t \"\$j\" \$tp $L 54 '$D/'\$t.flev; done < '$D/form_jobs.txt'" > "$LG/form_L$L.txt" 2>&1
  grep -c "sixspin_axes lev" "$LG/form_L$L.txt"; echo "DONE form L$L" ;;
place)
  # G-PLACE at the top rung, s = 1, o = 0: place p at the mirror modes against place 0 at the image modes with the sizes turned
  GBB=$(GB); EV=$(host epsv "$L" 2 1 0); EJ=$(host epsj "$L" 2 1 0); E1=$(host eps1 "$L" 2)
  { for p in 1 2; do mir "$D" "$H12" "$GBB" "$E1" "GP$p" "$D/GP$p.req" own=1 lev=1 "place=$p" "epsv=$EV"
      host images "$D/GP$p.req.ref" "$L" "$p" > "$D/img$p.txt"
      mir "$D" "$H12" "$GBB" "$E1" "GI$p" "$D/GI$p.req" own=1 lev=1 "modes=$D/img$p.txt" "epsv=$(host epsrot "$L" 2 1 0 "$p")"; done
    [ "$L" = 21 ] && mir "$D" "$H12" "$GBB" "$E1" PP1 "$D/PP1.req" own=1 lev=1 "modes=$D/img1.txt" "epsv=$EV"
    sched "form G-PLACE L$L" 0.5 7200 bash -c "node '$FORM' lev '$D/GP1.req.ref' GP1 '$EJ' 0.5 $L 54 '$D/GP1.flev' place=1; node '$FORM' lev '$D/GP2.req.ref' GP2 '$EJ' 0.5 $L 54 '$D/GP2.flev' place=2; node '$FORM' lev '$D/GI1.req.ref' GI1 '$(host epsrot "$L" 2 1 0 1 j)' 0.5 $L 54 '$D/GI1.flev'; node '$FORM' lev '$D/GI2.req.ref' GI2 '$(host epsrot "$L" 2 1 0 2 j)' 0.5 $L 54 '$D/GI2.flev'; if [ $L = 21 ]; then node '$FORM' lev '$D/PP1.req.ref' PP1 '$EJ' 0.5 $L 54 '$D/PP1.flev'; fi"
    host gplace "$D" "$L"; } > "$LG/gplace_L$L.txt" 2>&1
  need "gplace_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gplace_L$L.txt" && { echo "FAILED: P-PLACE"; exit 1; }; echo "DONE G-PLACE green on L$L" ;;
conv)
  # amendment 1's P-CONV, box 21, cell T2s1o0x12
  L=21; D="$ROOT/L21"; t=T2s1o0x12
  sched "form P-CONV" 0.5 3600 node "$FORM" lev "$D/$t.req.ref" "$t" "$(host epsj 21 2 1 0)" 0.5 21 54 "$D/PC.flev" convdiv=1048576 > "$LG/pconv_job.txt" 2>&1
  { echo "true $(awk '$NF == 1' "$D/$t.flev" | wc -l) $(wc -l < "$D/$t.flev")"; echo "plant $(awk '$NF == 1' "$D/PC.flev" | wc -l) $(wc -l < "$D/PC.flev")"; } > "$LG/pconv_raw.txt"
  host gconv "$LG/pconv_raw.txt" > "$LG/pconv.txt" 2>&1; need pconv ": CONVICTED"; echo "DONE P-CONV convicted" ;;
gcells)
  host gcells "$ROOT" > "$LG/gcells.txt" 2>&1; need gcells "GCELLS GREEN"
  host gcells "$ROOT" --plant one > "$LG/plant_one.txt" 2>&1; need plant_one ": CONVICTED"
  host gcells "$ROOT" --plant agree > "$LG/plant_agree.txt" 2>&1; need plant_agree ": CONVICTED"
  host gcells "$ROOT" --plant same > "$LG/plant_same.txt" 2>&1; need plant_same ": CONVICTED"
  L=21; D="$ROOT/L21"; sched "form P-FORM L21 T1s1o0x12" 0.5 3600 node "$FORM" lev "$D/T1s1o0x12.req.ref" PF "$(host epsj 21 1 1 0)" 0.5 21 54 "$D/PF.flev" plant=pole > "$LG/plant_form_job.txt" 2>&1
  host gcells "$ROOT" --plant form > "$LG/plant_form.txt" 2>&1; need plant_form ": CONVICTED"
  touch "$ROOT/GATES_GREEN"; echo "DONE G-ONE, G-FORM, G-AGREE, G-SAME green; P-ONE, P-AGREE, P-SAME, P-FORM convicted" ;;
line)
  [ -e "$ROOT/GATES_GREEN" ] || { echo "FAILED: the gates are not green"; exit 1; }
  host line "$ROOT" > "$LG/line.txt" 2>&1; head -12 "$LG/line.txt"
  for p in r1 r2 n; do host line "$ROOT" --plant $p > "$LG/plant_$p.txt" 2>&1; tail -1 "$LG/plant_$p.txt"; done; echo "DONE line" ;;
hand)
  for LL in 15 21 27; do L=$LL; D="$ROOT/L$L"; sched "form hand's view L$L" 0.5 7200 bash -c "for o in 0 1 2; do node '$FORM' lev '$D/T0s0x12.req.ref' H\$o \"\$(node '$HOST' handj \$o)\" 0.5 $L 54 '$D/H'\$o.flev; done"; done > "$LG/hand_jobs.txt" 2>&1
  host hand "$ROOT" > "$LG/hand.txt" 2>&1; cat "$LG/hand.txt"; echo "DONE hand" ;;
second)
  R2="${ROOT}_2"; mkdir -p "$R2"; : > "$LG/second.txt"
  for LL in 15 21 27; do L=$LL; D2="$R2/L$L"; mkdir -p "$D2"; cp "$ROOT/L$L/"*.req "$D2/"
    { for t in Z34 Z12 Z14 $(host cells | awk '{ print $5 }'); do lane "$D2" "$t"; done; } >> "$LG/second_lanes.txt" 2>&1
    host canon "$ROOT/L$L" | grep -v -E '^(BT|PB)\.ref\.tab|^PZ\.tab' > "$LG/canon1_L$L.txt"; host canon "$D2" | grep -v -E '^PZ\.tab|^PT\.tab' > "$LG/canon2_L$L.txt"
    join "$LG/canon1_L$L.txt" "$LG/canon2_L$L.txt" | awk -v L="$L" '{ n++; if ($2 == $3) s++ } END { print "second read box " L ": " s " of " n " tables equal on their canonical digests" }' >> "$LG/second.txt"; done
  cat "$LG/second.txt"; echo "DONE second" ;;
*) echo "unknown stage $STAGE"; exit 2 ;;
esac

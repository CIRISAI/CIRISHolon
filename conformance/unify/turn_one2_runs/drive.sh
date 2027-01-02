#!/bin/bash
# TURN-ONE-2 (conformance/unify/TURN_ONE2_STAKE.md, frozen at be0fad90; amendment 1), stage by stage, on TURN-ONE-1's driver.
# Every referee, form and kernel job goes through the scheduler, one at a time; a red gate stops the stage.
# usage: drive.sh <stage> <directory holding br3ref and br1ref> <data root> <log dir> [L]
#   stages: digests | count | zero L | replay | pin | form L | cells L | bits L | place | conv | gvec | gcells | lines | beside | second
set -u
STAGE="$1"; BIN="$2"; ROOT="$3"; LG="$4"; L="${5:-}"
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/two_host.mjs"; FORM="$HERE/../six_spin/sixspin_one.mjs"
TH="${TO2_THREADS:-3}"; M1="${M1_DATA:-$ROOT/../data-mirror1}"; REC="${REC_DATA:-$ROOT/../data-tone}"
mkdir -p "$ROOT" "$LG"
sched() { local kind="$1" peak="$2" to="$3"; shift 3; ~/.local/bin/grace-sched run --owner holon --kind "c131 turn-one2 $kind" --peak "$peak" --priority low --wait 86400 --timeout "$to" -- nice -n 19 "$@"; }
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
XCELLS="O1 Os F1 Fs"

case "$STAGE" in
digests)
  { sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" "$FORM" "$HOST" "$BIN/br3ref" "$BIN/br1ref" | sed "s|$TL/||; s|$HERE/||; s|$BIN/||"; } > "$LG/digests.txt"
  need digests "^6e83934a"; need digests "^ce93adce"; echo "DONE digests bound" ;;
count)
  : > "$LG/count_raw.txt"; DC="$ROOT/count"
  for LL in 15 21 27; do L=$LL; schedfile "$DC" "$L" 512; n=$(mir "$DC" "$H12" "$G0" "$(bits 0)" N "$DC/N.req" sect=1 | sed -n 's/.*copies; \([0-9]*\) mirror modes.*/\1/p'); echo "count $L rule $n" >> "$LG/count_raw.txt"; done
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
  # amendment 5: the record's digests are read off the committed log of the first run, not off a file made again here
  rec() { awk -v t="$1" '$1 == t { print $3 }' "$HERE/logs/replay_raw.txt"; }; RSO=$(rec SO); RSF=$(rec SF)
  L=21; D="$ROOT/L21"; RP="$D/rep"; mkdir -p "$RP"; rm -f "${RP:?}/digests.txt.new"; schedfile "$RP" 21 4096; GBB=$(awk '$1 == "1/2" { print $2 }' "$D/gamma.txt")
  { for car in O F; do mir "$RP" "$HS" "$GBB" "$(bits 0)" "S$car" "$RP/S$car.req" own=1 "subv=$(host vec $car 1 1 bits)"
      rc=RS$car; echo "S$car $(sha256sum < "$RP/S$car.req" | cut -d' ' -f1) ${!rc}" >> "$RP/digests.txt.new"; done
    mir "$RP" "$HS" "$GBB" "$(bits 0)" SO "$RP/PSO.req" own=1 "subv=$(node -e 'const v = JSON.parse(process.argv[1]); console.log(v.map((x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, 2 * x); return d.getBigUint64(0).toString(16); }).join(","))' "$(host vec O 1 1)")"
    echo "PSO $(sha256sum < "$RP/PSO.req" | cut -d' ' -f1) $RSO" >> "$RP/digests.txt.new"
    mv "$RP/digests.txt.new" "$LG/replay_raw.txt"; host greplay "$LG/replay_raw.txt"; } > "$LG/greplay.txt" 2>&1
  rm -f "$RP"/*.req "$RP"/*.req.ref
  need greplay "G-REPLAY GREEN:"; need greplay "P-REPLAY CONVICTED"; echo "DONE G-REPLAY green, P-REPLAY convicted" ;;
pin)
  S="$ROOT/pin"; mkdir -p "$S"
  # amendment 5: with 2L + 1 momenta the 43rd is a multiple of L/3 past the six copies, and the form reads a seventh copy that is not
  # there and stops; the planted job runs on a copy in which that momentum is a regular point
  sed 's|if (m % TH3 === 0) {|if (m % TH3 === 0 \&\& m < 6 * TH3) {|' "$FORM" > "$S/form_nq.mjs"; [ "$(grep -c 'm < 6 \* TH3' "$S/form_nq.mjs")" = 2 ] || { echo "FAILED at pin: the planted copy"; exit 1; }
  sched "G-FORM-PIN" 0.5 7200 bash -c "for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$FORM' form '$M1' \$1 \$2 \$3 C 21 54; done > '$S/form.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54; done > '$S/kept.out'; for r in '0 0.0009765625 0.5' '1 0.001953125 0.5' '2 0.00390625 0.5' '34 0.001953125 0.75' '14 0.001953125 0.25'; do set -- \$r; node '$S/form_nq.mjs' form '$M1' \$1 \$2 \$3 C 21 54 plant=nq; done > '$S/form_nq.out'; for r in '0 0.0009765625 0.5' '2 0.00390625 0.5'; do set -- \$r; node '$FORM' kept '$M1' \$1 \$2 \$3 21 54 plant=nq; done > '$S/kept_nq.out'" > "$LG/pin_jobs.txt" 2>&1
  for k in form kept form_nq kept_nq; do echo "$k: $(grep -c '^table' "$S/$k.out") tables printed"; done > "$LG/pin_tables.txt"; cat "$LG/pin_tables.txt"
  for k in form kept form_nq kept_nq; do echo "$k $(grep -v '^[0-9]' "$S/$k.out" | sha256sum | cut -d' ' -f1)"; done > "$LG/pin_raw.txt"
  host gpin "$LG/pin_raw.txt" > "$LG/gpin.txt" 2>&1; need gpin "G-FORM-PIN GREEN; P-FORM-PIN CONVICTED"; echo "DONE G-FORM-PIN green" ;;
form)
  # the 36 form cells at the standing read (TURN-ONE-1's FCELLS); the 12 at sigma = 1 with vec=1, on the mirror modes of Z34.req.ref
  { for car in O F; do for sg in h 1 2; do for lam in 1 s; do v="vec=1"; echo "$car$sg$lam $(host vec $car $sg $lam) $v"; done; done; done; } > "$D/form_jobs.txt"
  sched "form L$L, 12 cells" 0.5 86400 bash -c "while read -r t j v; do node '$FORM' lev '$D/Z34.req.ref' \"\$t\" \"\$j\" $TS $L 54 '$D/'\"\$t\".flev \$v; done < '$D/form_jobs.txt'" > "$LG/form_L$L.txt" 2>&1
  grep -c "sixspin_one lev" "$LG/form_L$L.txt"; echo "DONE form L$L" ;;
cells)
  GBB=$(GB)
  { for c in $XCELLS; do car=${c:0:1}; lam=${c:1:1}; mir "$D/S" "$HS" "$GBB" "$(bits 0)" "X$c" "$D/S/X$c.req" "xvec=$D/${car}1${lam}.flev" "subv=$(host vec "$car" 1 "$lam" bits)"; done
    if [ "$L" = 21 ]; then mir "$D/S" "$HS" "$GBB" "$(bits 0)" XO1 "$D/S/PT.req" "xvec=$D/O11.flev" "subv=$(host vecall F 1 1)"
      mir "$D/S" "$HS" "$GBB" "$(bits 0)" XO1 "$D/S/PRAY.req" "xvec=$D/O11.flev" "subv=$(host vec O 1 1 bits)" xshift=1
      mir "$D/S" "$HS" "$GBB" "$(bits 0)" XO1 "$D/S/PEMB.req" "xvec=$D/O11.flev" "subv=$(host vec O 1 1 bits)" xconj=1; fi; } > "$LG/requests_L$L.txt" 2>&1
  host gturn "$D" "$L" > "$LG/gturn_L$L.txt" 2>&1; need "gturn_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gturn_L$L.txt" && { echo "FAILED: P-TURN"; exit 1; }
  host gray "$D" "$L" > "$LG/gray_L$L.txt" 2>&1; need "gray_L$L" "GREEN"; grep -q "NOT CONVICTED" "$LG/gray_L$L.txt" && { echo "FAILED: P-RAY or P-EMBED"; exit 1; }
  rm -f "$D/S/PRAY.req" "$D/S/PEMB.req"
  { for c in $XCELLS; do lane "$D/S" "X$c"; done; } > "$LG/lanes_L$L.txt" 2>&1
  grep -c "records answered" "$LG/lanes_L$L.txt"; echo "DONE cells L$L" ;;
bits)
  GBB=$(GB)
  { for car in O F; do
      mir "$D/S" "$HS" "$GBB" "$(bits 0)" "X${car}1" "$D/S/B$car.req" draw=16 "xvec=$D/${car}11.flev" "subv=$(host vec $car 1 1 bits)"
      mir "$D/S" "$HS" "$GBB" "$(bits 0)" "X${car}1" "$D/S/P$car.req" draw=16 "xvec=$D/${car}11.flev" "subv=$(host vecplus $car 1 1)"
      rm -f "${D:?}/S/B$car.ref.tab" "${D:?}/S/P$car.ref.tab"
      sched "referee kernel mode L$L G-BITS $car" 1.5 36000 "$BIN/br1ref" answer kernel "$D/S/B$car.req" "$D/S/B$car.ref.tab" "$TH"
      sched "referee kernel mode L$L P-BITS $car" 1.5 36000 "$BIN/br1ref" answer kernel "$D/S/P$car.req" "$D/S/P$car.ref.tab" "$TH"; done
    host gbits "$D" "$L"; } > "$LG/gbits_L$L.txt" 2>&1
  need "gbits_L$L" "GREEN; P-BITS CONVICTED"; echo "DONE G-BITS green on L$L" ;;
place)
  L=21; D="$ROOT/L21"; GBB=$(GB)
  { for p in 1 2; do host premodes "$D/Z34.req.ref" 21 "$p" > "$D/pre$p.txt"
      mir "$D" "$HS" "$GBB" "$(bits 0)" "GPO$p" "$D/GPO$p.req" own=1 "place=$p" "modes=$D/pre$p.txt" "subv=$(host vecaxis $p 1 1 bits)"
      mir "$D" "$HS" "$GBB" "$(bits 0)" "GPF$p" "$D/GPF$p.req" own=1 "place=$p" "modes=$D/pre$p.txt" "subv=$(host vec F 1 1 bits)"; done
    mir "$D" "$HS" "$GBB" "$(bits 0)" PP1 "$D/PP1.req" own=1 place=1 "modes=$D/pre1.txt" "subv=$(host vec O 1 1 bits)"
    sched "form G-PLACE" 0.5 7200 bash -c "node '$FORM' lev '$D/GPO1.req.ref' GPO1 '$(host vecaxis 1 1 1)' $TS 21 54 '$D/GPO1.flev' place=1 vec=1; node '$FORM' lev '$D/GPO2.req.ref' GPO2 '$(host vecaxis 2 1 1)' $TS 21 54 '$D/GPO2.flev' place=2 vec=1; node '$FORM' lev '$D/GPF1.req.ref' GPF1 '$(host vec F 1 1)' $TS 21 54 '$D/GPF1.flev' place=1 vec=1; node '$FORM' lev '$D/GPF2.req.ref' GPF2 '$(host vec F 1 1)' $TS 21 54 '$D/GPF2.flev' place=2 vec=1; node '$FORM' lev '$D/PP1.req.ref' PP1 '$(host vec O 1 1)' $TS 21 54 '$D/PP1.flev' place=1 vec=1"
    host gplace "$D"; } > "$LG/gplace.txt" 2>&1
  rm -f "$D"/GP*.req "$D"/PP1.req
  need gplace "G-PLACE GREEN; P-PLACE CONVICTED"; echo "DONE G-PLACE green" ;;
conv)
  # amendment 3: G-CONV on the eigenpairs, each carrier apart; P-CONV with no level polished
  D="$ROOT/L21"; sched "form P-CONV" 0.5 7200 node "$FORM" lev "$D/Z34.req.ref" PC "$(host vec O 1 1)" "$TS" 21 54 "$D/PC.flev" vec=1 plant=nopolish > "$LG/pconv_job.txt" 2>&1
  host gconv "$ROOT" > "$LG/gconv.txt" 2>&1; need gconv "P-CONV CONVICTED"; grep "^G-CONV:" "$LG/gconv.txt" | tail -1
  host gpin2 "$ROOT" "$REC" > "$LG/gpin2.txt" 2>&1; need gpin2 "G-FORM-PIN vec GREEN"; echo "DONE G-CONV read, P-CONV convicted; G-FORM-PIN vec green" ;;
gvec)
  # amendment 3: G-VEC, G-DISTINCT, G-ASSIGN, each carrier apart; P-DISTINCT and P-ASSIGN from the dup plant
  D="$ROOT/L21"; sched "form P-DISTINCT" 0.5 7200 node "$FORM" lev "$D/Z34.req.ref" PD "$(host vec O 1 1)" "$TS" 21 54 "$D/PD.flev" vec=1 plant=dup > "$LG/pdist_job.txt" 2>&1
  host gvec "$ROOT" > "$LG/gvec.txt" 2>&1; need gvec "gvec plants CONVICTED"; grep "^G-VEC, G-DISTINCT" "$LG/gvec.txt"; echo "DONE G-VEC, G-DISTINCT, G-ASSIGN read, P-VEC, P-DISTINCT, P-ASSIGN convicted" ;;
gcells)
  rm -f "${ROOT:?}/GATES_GREEN"; host gcells "$ROOT" > "$LG/gcells.txt" 2>&1; need gcells "GCELLS GREEN"
  host gcells "$ROOT" --plant one > "$LG/plant_one.txt" 2>&1; need plant_one ": CONVICTED"
  host gcells "$ROOT" --plant start "$REC/L21/S/SO.tab" > "$LG/plant_start.txt" 2>&1; need plant_start ": CONVICTED"
  D="$ROOT/L21"; sched "form P-FORM" 0.5 7200 node "$FORM" lev "$D/Z34.req.ref" PFORM "$(host vec O 1 1)" "$TS" 21 54 "$D/PFORM.flev" plant=pole vec=1 > "$LG/plant_form_job.txt" 2>&1
  host gcells "$ROOT" --plant form > "$LG/plant_form.txt" 2>&1; need plant_form ": CONVICTED"
  touch "$ROOT/GATES_GREEN"; echo "DONE G-ONE-P, G-FORM-P green; P-ONE, P-START, P-FORM convicted" ;;
lines)
  # amendment 5: every gate before a line is printed, G-SECOND with them, and the line plants convicted first
  for g in GATES_GREEN SECOND_GREEN; do [ -e "$ROOT/$g" ] || { echo "FAILED: the gates are not green ($g)"; exit 1; }; done
  host lines "$ROOT" > "$LG/lines.txt" 2>&1
  for p in box hit cross scope; do host lines "$ROOT" --plant $p > "$LG/plant_$p.txt" 2>&1; tail -1 "$LG/plant_$p.txt"; need "plant_$p" ": CONVICTED"; done
  cat "$LG/lines.txt"; echo "DONE lines" ;;
beside)
  host beside "$ROOT" > "$LG/beside.txt" 2>&1; cat "$LG/beside.txt"; echo "DONE beside" ;;
second)
  rm -f "${ROOT:?}/SECOND_GREEN"; R2="${ROOT}_2"; : > "$LG/second.txt"; : > "$LG/second_lanes.txt"
  for LL in 15 21 27; do L=$LL; D2="$R2/L$L/S"; mkdir -p "$D2"; for c in $XCELLS; do cp "$ROOT/L$L/S/X$c.req" "$D2/"; done
    { for c in $XCELLS; do lane "$D2" "X$c"; done; } >> "$LG/second_lanes.txt" 2>&1
    host canon "$ROOT/L$L/S" | grep -E '^X(O|F)(1|s)\.tab' > "$LG/canon1_L$L.txt"; host canon "$D2" | grep -E '^X(O|F)(1|s)\.tab' > "$LG/canon2_L$L.txt"
    join "$LG/canon1_L$L.txt" "$LG/canon2_L$L.txt" | awk -v L="$L" '{ n++; if ($2 == $3) s++ } END { print "second read box " L ": " s+0 " of " n+0 " tables equal on their canonical digests" }' >> "$LG/second.txt"; done
  PS="$R2/psecond"; mkdir -p "$PS"; cp "$R2/L21/S/XO1.tab" "$PS/XO1.tab"; node -e 'const fs = require("fs"); const p = process.argv[1]; const s = fs.readFileSync(p, "utf8"); const i = s.indexOf(" ") + 3; const c = s[i] === "0" ? "1" : "0"; fs.writeFileSync(p, s.slice(0, i) + c + s.slice(i + 1));' "$PS/XO1.tab"
  a=$(host canon "$PS" | awk '{ print $2 }'); b=$(awk '$1 == "XO1.tab" { print $2 }' "$LG/canon1_L21.txt"); [ "$a" = "$b" ] && echo "P-SECOND same" >> "$LG/second.txt" || echo "P-SECOND differs" >> "$LG/second.txt"
  host gsecond "$LG/second.txt" >> "$LG/second.txt" 2>&1; cat "$LG/second.txt"; need second "G-SECOND GREEN; P-SECOND CONVICTED"; touch "$ROOT/SECOND_GREEN"; echo "DONE second" ;;
*) echo "unknown stage $STAGE"; exit 2 ;;
esac

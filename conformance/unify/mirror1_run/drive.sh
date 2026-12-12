#!/bin/bash
# MIRROR-1 (conformance/unify/MIRROR1_STAKE.md), stage by stage. Every kernel and referee job goes through the scheduler.
# A red gate stops the script before any staked read.
# usage: drive.sh <directory holding br3ref and br1ref> <data dir> <log dir> [threads]
# MIR_L, MIR_MODES and MIR_EPS are for checks of this script off the staked point.
set -u
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/mirror_host.mjs"
BIN="$1"; D="$2"; LG="$3"; TH="${4:-3}"; L="${MIR_L:-21}"; mkdir -p "$D" "$LG"
EPSS="${MIR_EPS:-0.0009765625,0.001953125,0.00390625}"; E0=${EPSS%%,*}; E2=${EPSS##*,}; E1=${EPSS#*,}; E1=${E1%%,*}
sched() { local kind="$1" peak="$2"; shift 2; ~/.local/bin/grace-sched run --owner holon --kind "c131 mirror1 $kind" --peak "$peak" --priority low --timeout 86400 --wait 86400 -- nice -n 19 "$@"; }
need() { grep -q -- "$2" "$LG/$1.txt" || { echo "STOP at $1: '$2' not found"; exit 1; }; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
lane() { rm -f "${D:?}/$1.tab"; sched "lane R: $1" 1.5 node "$TL/mr1_run.mjs" "$D/$1.req" "$D/$1.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on .*||"; }
mir() { "$BIN/br3ref" mirror "$L" "$D/sched.txt" "$@" | sed "s|$D/||g"; }
H34=$(bits "Math.log(4)"); H12=$(bits "Math.log(2)"); H14=$(bits "Math.log(4/3)"); G0=$(bits "0.14")

{ sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" | sed "s|$TL/||"; } > "$LG/digests.txt"
need digests "^6e83934a"; need digests "^ce93adce"; echo "digests bound"
node -e 'const L = Number(process.argv[1]); console.log("AS1 " + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$L" > "$D/sched.txt"

# G-ZERO at eps = 0, and plant P1
{ mir "$H34" "$G0" "$(bits 0)" Z34 "$D/Z34.req" sect=1; mir "$H12" "$G0" "$(bits 0)" Z12 "$D/Z12.req" sect=1; mir "$H14" "$G0" "$(bits 0)" Z14 "$D/Z14.req" sect=1
  mir "$H12" "$G0" "$(bits 0)" P1 "$D/P1.req" sect=1 ch=2
  for t in Z34 Z12 Z14 P1; do lane $t; done
  node "$HOST" gzero "$D"; } > "$LG/gzero.txt" 2>&1
need gzero "G-ZERO GREEN; plant P1 CONVICTED"; echo "G-ZERO green, plant P1 convicted"
GB=$(awk '$1 == "1/2" { print $2 }' "$D/gamma.txt")

# the requests of the 2 branches, the plants' requests, G-EVEN and G-TURN
{ for r in "0 $H12 $E0" "1 $H12 $E1" "2 $H12 $E2" "34 $H34 $E1" "14 $H14 $E1"; do set -- $r
    mir "$2" "$GB" "$(bits "$3")" "C$1" "$D/C$1.req" mid=3; mir "$2" "$GB" "$(bits "$3")" "Y$1" "$D/Y$1.req" mid=0 own=1; done
  mir "$H12" "$GB" "$(bits "$E1")" P3 "$D/P3.req" mid=3 axes=0,1,2
  mir "$H12" "$GB" "$(bits "$E1")" C1 "$D/BT.req" mid=3 draw=16
  mir "$H12" "$GB" "$(bits "$E1 + 1e-9")" C1 "$D/P4.req" mid=3 draw=16; } > "$LG/requests.txt" 2>&1
node "$HOST" geven "$D" > "$LG/geven.txt" 2>&1; need geven "G-EVEN GREEN; plant P2 CONVICTED"; echo "G-EVEN green, plant P2 convicted"
node "$HOST" gturn "$D" > "$LG/gturn.txt" 2>&1; need gturn "G-TURN GREEN"; need gturn ": CONVICTED"; echo "G-TURN green, plant P3 convicted"

# G-BITS on the middle run of branch C, and plant P4
{ lane C1
  sched "referee, kernel mode (G-BITS)" 1.5 "$BIN/br1ref" answer kernel "$D/BT.req" "$D/BT.ref.tab" "$TH"
  sched "referee, kernel mode (plant P4)" 1.5 "$BIN/br1ref" answer kernel "$D/P4.req" "$D/P4.ref.tab" "$TH"
  node "$HOST" gbits "$D"; } > "$LG/gbits.txt" 2>&1
need gbits "G-BITS GREEN; plant P4 CONVICTED"; echo "G-BITS green, plant P4 convicted"

# the other lanes, plant P5 and G-ONE, the plants of the lines, then the lines
{ for t in C0 C2 C34 C14 Y0 Y1 Y2 Y34 Y14; do lane $t; done; } > "$LG/lanes.txt" 2>&1
node "$HOST" read "$D" --plant p5 > "$LG/plant_p5.txt" 2>&1; need plant_p5 ": CONVICTED"; echo "plant P5 convicted"
for p in p6 p7 p8; do node "$HOST" read "$D" --plant $p > "$LG/plant_$p.txt" 2>&1; grep -q "G-ONE GREEN" "$LG/plant_$p.txt" || { echo "STOP: G-ONE red"; cat "$LG/plant_$p.txt" | grep "G-ONE"; exit 1; }; need plant_$p ": CONVICTED"; echo "plant $p convicted"; done
node "$HOST" read "$D" > "$LG/read.txt" 2>&1; grep "^line\|^beside\|^G-ONE G\|^NOT READ" "$LG/read.txt"
grep -q "^line O" "$LG/read.txt" && echo READ-DONE

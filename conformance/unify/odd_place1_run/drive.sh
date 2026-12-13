#!/bin/bash
# ODD-PLACE-1 (conformance/unify/ODD_PLACE1_STAKE.md), stage by stage. Every kernel and referee job goes through the scheduler at
# nice 19. A red gate or a plant not convicted stops the run before the next stage, and no staked read is taken. The plants of the
# line (PR) prints its own line alone and comes before the read.
# usage: drive.sh <directory holding br3ref and br1ref> <data dir> <log dir> [threads]
# ODD_L, ODD_MODES, ODD_DRAW and ODD_SUB (a list of modes to keep) are for checks of this script off the staked point.
set -u
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/odd_host.mjs"; GAM="${ODD_GAMMA:-$HERE/../break_rank_one3_run/rates/gamma.txt}"
BIN="$1"; D="$2"; LG="$3"; TH="${4:-3}"; L="${ODD_L:-12}"; SUB="${ODD_SUB:-}"; mkdir -p "$D" "$LG"
DRAW="${ODD_DRAW:-$(node "$HERE/../break_rank_one3_run/tools/br3_host.mjs" draw 16)}"
sched() { local kind="$1" peak="$2"; shift 2; ~/.local/bin/grace-sched run --owner holon --kind "c131 odd1 $kind" --peak "$peak" --priority low --timeout 86400 --wait 86400 -- nice -n 19 "$@"; }
need() { grep -q -- "$2" "$LG/$1.txt" || { echo "STOP at $1: '$2' not found"; exit 1; }; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
keep() { [ -z "$SUB" ] || { awk -F'|' -v s=",$SUB," '{ if (index(s, "," $3 ",")) print }' "$D/$1.req" > "$D/$1.req.sub" && mv "$D/$1.req.sub" "$D/$1.req"; }; }
lane() { rm -f "${D:?}/$1.tab"; sched "lane R: $1" 1.5 node "$TL/mr1_run.mjs" "$D/$1.req" "$D/$1.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on .*||"; }
drawn() { awk -F'|' -v s=",$DRAW," '$2 == 1 && index(s, "," $3 ",")' "$D/$1.req" > "$D/$2.req"; }
H34=$(bits "Math.log(4)"); H12=$(bits "Math.log(2)"); H14=$(bits "Math.log(4/3)"); HS=0.00390625,0.001953125

{ sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" | sed "s|$TL/||"; } > "$LG/digests.txt"
need digests "^6e83934a"; need digests "^ce93adce"; echo "digests bound"
if [ "$L" = 12 ]; then node "$TL/br1_host.mjs" sched "$D/sched.txt" > /dev/null; else node -e 'const L = Number(process.argv[1]); console.log("AS1 " + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$L" > "$D/sched.txt"; fi

# the requests of the three arms and of the plants
{ "$BIN/br3ref" zero "$L" "$D/sched.txt" "$H34,$H12,$H14" "$D/S.req" shift=3
  "$BIN/br3ref" zero "$L" "$D/sched.txt" "$H34,$H12,$H14" "$D/O.req" place=1 shift=3
  "$BIN/br3ref" pin "$L" "$D/sched.txt" "$HS" "$D/OK.req" place=1 shift=3
  "$BIN/br3ref" zero "$L" "$D/sched.txt" "$H12" "$D/B.req" both=3
  "$BIN/br3ref" pin "$L" "$D/sched.txt" "$HS" "$D/BK.req" both=3
  "$BIN/br3ref" zero "$L" "$D/sched.txt" "$H12" "$D/PS.req" shift=1
  "$BIN/br3ref" zero "$L" "$D/sched.txt" "$H12" "$D/PO.req" place=1
  "$BIN/br3ref" pin "$L" "$D/sched.txt" "$HS" "$D/PK.req" place=1 shift=3 ch=2
  for f in S O OK B BK PS PO PK; do keep $f; done
  drawn O OB; awk '{ $7 = "0"; print }' "$D/OB.req" > "$D/PB.req"; wc -l "$D"/*.req | sed "s|$D/||"; } > "$LG/requests.txt" 2>&1

# G-TOKEN and plant PT
{ node "$HOST" gtoken 0 3 0 "$D/S.req"; node "$HOST" gtoken 0 0 3 "$D/B.req" "$D/BK.req"
  node "$HOST" gtoken 1 3 0 "$D/O.req" "$D/OK.req" "$D/OB.req" "$D/PK.req" --plant "$D/PO.req"; } > "$LG/gtoken.txt" 2>&1
[ "$(grep -c "^G-TOKEN GREEN" "$LG/gtoken.txt")" = 3 ] && need gtoken "plant PT CONVICTED" || { echo "STOP at gtoken"; exit 1; }
echo "G-TOKEN green, plant PT convicted"

# G-SECTOR, G-SHIFT and plant PS
{ lane S; lane O; lane B; lane PS; node "$HOST" gsector "$D/S.tab" "$D/O.tab" "$D/B.tab" "$GAM" --plant "$D/PS.tab"; } > "$LG/gsector.txt" 2>&1
need gsector "G-SECTOR GREEN; G-SHIFT GREEN; plant PS CONVICTED"; echo "G-SECTOR and G-SHIFT green, plant PS convicted"

# G-KEPT and plant PK
{ lane OK; lane PK; node "$HOST" gkept "$D/OK.tab" --plant "$D/PK.tab"; } > "$LG/gkept.txt" 2>&1
need gkept "G-KEPT GREEN; plant PK CONVICTED"; echo "G-KEPT green, plant PK convicted"

# G-BITS and plant PB
{ rm -f "${D:?}/OB.ref.tab" "${D:?}/PB.ref.tab"
  sched "referee, kernel mode (G-BITS)" 1.5 "$BIN/br1ref" answer kernel "$D/OB.req" "$D/OB.ref.tab" "$TH"
  sched "referee, kernel mode (plant PB)" 1.5 "$BIN/br1ref" answer kernel "$D/PB.req" "$D/PB.ref.tab" "$TH"
  node "$HOST" gbits "$D/O.tab" "$D/OB.ref.tab" --plant "$D/PB.ref.tab"; } > "$LG/gbits.txt" 2>&1
need gbits "G-BITS GREEN; plant PB CONVICTED"; echo "G-BITS green, plant PB convicted"

# line R's plant, alone, then the read
{ node "$HOST" liner "$D/O.tab" "$GAM" --plant pr; } > "$LG/plant_pr.txt" 2>&1; need plant_pr "^plant PR.*: R-"
{ lane BK; node "$HOST" liner "$D/O.tab" "$GAM"; node "$HOST" beside "$D/O.tab" "$D/OK.tab" "$D/B.tab" "$D/BK.tab" "$GAM"; } > "$LG/read.txt" 2>&1
need read "^line R: R-"
[ "$(grep -o "R-[A-Z]*$" "$LG/plant_pr.txt" | tail -1)" != "$(grep "^line R: R-" "$LG/read.txt" | grep -o "R-[A-Z]*$")" ] || { echo "STOP: plant PR not convicted; the read is void"; exit 1; }
echo "plant PR convicted: $(grep "^plant PR.*: R-" "$LG/plant_pr.txt")"; grep "^line\|^beside" "$LG/read.txt"; echo "READ-DONE"

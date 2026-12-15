#!/bin/bash
# PLACE-MOVE-1 (conformance/unify/PLACE_MOVE1_STAKE.md, frozen at d160bcf2, the moves named at a2b2fa82), stage by stage, on lane R's
# certified kernel through campaign 131's B request (engine/kernel/SPEC_PLACE_MOVE1.md on kernel/s1x-place-move1). Every kernel and
# referee job goes through the scheduler at nice 19. A red gate or a plant not convicted stops the run before the read.
# usage: drive.sh <directory holding br3ref and br1ref> <data dir> <log dir> [threads]
set -u
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; B3="$HERE/../break_rank_one3_run/tools/br3_host.mjs"
HOST="$HERE/tools/pm1_host.mjs"; BIN="$1"; D="$2"; LG="$3"; TH="${4:-3}"; L=12; T=64; mkdir -p "$D" "$LG"
sched() { local kind="$1" peak="$2"; shift 2; ~/.local/bin/grace-sched run --owner holon --kind "place-move1 $kind" --peak "$peak" --priority low --timeout 86400 --wait 86400 -- nice -n 19 "$@"; }
need() { grep -q -- "$2" "$LG/$1.txt" || { echo "STOP at $1: '$2' not found"; exit 1; }; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
lane() { rm -f "${D:?}/$1.tab"; sched "lane R: $1" 1.5 node "$TL/mr1_run.mjs" "$D/$1.req" "$D/$1.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on .*||"; }
refr() { rm -f "${D:?}/$1.ref.tab"; sched "referee: $1" 1.5 "$BIN/br1ref" answer kernel "$D/$1.req" "$D/$1.ref.tab" "$TH" 2>&1 | tail -1; }
cw() { "$BIN/br3ref" cw "$L" "$D/sched.txt" "$HW" "$1" "$T" "$2" "$D/$3.req" "${@:4}"; }
X0=0.0213699295; HW=$(bits "2/512")
E0=$(bits 0); E1=$(bits "$X0/2"); E2=$(bits "$X0"); E3=$(bits "2*$X0"); EW=$(bits 1); EWP=$(bits "1+1e-3")

{ sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" "$BIN/br3ref" "$BIN/br1ref" | sed "s|$TL/||; s|$BIN/||"; } > "$LG/digests.txt"
need digests "^6e83934a"; need digests "^ce93adce"; echo "digests bound"
node "$TL/br1_host.mjs" sched "$D/sched.txt" > /dev/null
DR=$(node "$B3" draw)

# G-ZERO and its plant P1 (the diluted read, channel 2, on the 32 drawn modes); PM1_KEEP_ZERO=1 keeps a green G-ZERO (amendment 2's rerun)
[ "${PM1_KEEP_ZERO:-}" = 1 ] && grep -q "pin.tab: .*: GREEN" "$LG/gzero.txt" && grep -q "plant P1 CONVICTED" "$LG/gzero.txt" ||
{ "$BIN/br3ref" pin "$L" "$D/sched.txt" 0.00390625,0.001953125 "$D/pin.req"; lane pin; node "$HOST" gzero "$D" pin.tab
  "$BIN/br3ref" pin "$L" "$D/sched.txt" 0.00390625,0.001953125 "$D/pinp.req" ch=2
  awk -F'|' -v s=",$DR," '{ if (index(s, "," $3 ",")) print }' "$D/pinp.req" > "$D/pinp.req.sub" && mv "$D/pinp.req.sub" "$D/pinp.req"; lane pinp
  node "$HOST" gzero "$D" pinp.tab && echo "plant P1 NOT CONVICTED" || echo "plant P1 CONVICTED"; } > "$LG/gzero.txt" 2>&1
need gzero "pin.tab: .*: GREEN"; need gzero "plant P1 CONVICTED"; echo "G-ZERO green, plant P1 convicted"

# PM1_FROM=still (amendment 3): the stages before G-STILL are kept when their logs are green
FROM="${PM1_FROM:-}"
if [ "$FROM" != still ]; then
# the requests
{ cw "$E0" Z0 Z0; cw "$E0" PH PH start=1; cw "$E1" E1 E1; cw "$E2" E2 E2; cw "$E3" E3 E3; cw "$EW" W1 W1; cw "$EWP" WP WP; } > "$LG/emit.txt" 2>&1

# G-LINE with plant P-LINE
{ for t in E1 E2 E3; do node "$HOST" gline "$D" "$t"; done; node "$HOST" gline "$D" E2 --plant-line && echo "plant P-LINE NOT CONVICTED" || echo "plant P-LINE CONVICTED"; } > "$LG/gline.txt" 2>&1
[ "$(grep -c ': GREEN' "$LG/gline.txt")" = 3 ] || { echo "STOP at gline"; exit 1; }; need gline "plant P-LINE CONVICTED"; echo "G-LINE green, plant P-LINE convicted"

# G-BITS with plant P-BITS, at each staked strength, on the 32 drawn modes
{ for k in 1 2 3; do EV=$(eval echo \$E$k); EP=$(bits "$(node -e 'const d=new DataView(new ArrayBuffer(8));d.setBigUint64(0,BigInt("0x"+process.argv[1]));console.log(d.getFloat64(0)+1e-9)' "$EV")")
    cw "$EV" "BT$k" "BT$k" "draw=$DR"; cw "$EP" "BT$k" "BP$k" "draw=$DR"; lane "BT$k"; refr "BT$k"; lane "BP$k"
    node "$HOST" bits "$D" "BT$k.tab" "BT$k.ref.tab"; node "$HOST" bits "$D" "BP$k.tab" "BT$k.ref.tab" && echo "plant P-BITS NOT CONVICTED" || echo "plant P-BITS CONVICTED"; done; } > "$LG/gbits.txt" 2>&1
[ "$(grep -c 'BT.\.tab against .*: GREEN' "$LG/gbits.txt")" = 3 ] || { echo "STOP at gbits"; exit 1; }
[ "$(grep -c 'plant P-BITS CONVICTED' "$LG/gbits.txt")" = 3 ] || { echo "STOP at gbits: P-BITS"; exit 1; }; echo "G-BITS green, plant P-BITS convicted"
else need gline "plant P-LINE CONVICTED"; need gbits "plant P-BITS CONVICTED"; echo "G-LINE and G-BITS kept green (amendment 3 rerun)"; fi

# the answers, then G-STILL (i) to (iii) with plants P-THREE and P-HAND (amendment 1: (ii) and (iii) read w_1 + w_2;
# amendment 3: (ii) at h = 0, the walk alone; (iii) and P-THREE answered by the referee in kernel mode)
H0=$(bits 0)
{ if [ "$FROM" != still ]; then for t in Z0 PH E1 E2 E3; do lane "$t"; done; refr Z0; fi
  for k in 1 2 3; do [ -s "$D/H$k.tab" ] || { EV=$(eval echo \$E$k); "$BIN/br3ref" cw "$L" "$D/sched.txt" "$H0" "$EV" "$T" "H$k" "$D/H$k.req"; lane "H$k"; }; done
  # amendment 5: (iii)'s whole-hop control struck (recorded); G-COPIES at h = 0 on the kernel, its plant the eps = 1 carrier (referee)
  for k in 1 2 3; do EV=$(eval echo \$E$k); [ -s "$D/C$k.tab" ] || { "$BIN/br3ref" site "$L" "$D/sched.txt" "$H0" "$EV" "$T" "C$k" "$D/C$k.req"; lane "C$k"; }; done
  [ -s "$D/CW.ref.tab" ] || { "$BIN/br3ref" site "$L" "$D/sched.txt" "$H0" "$EW" "$T" CW "$D/CW.req"; refr CW; }
  node "$HOST" still "$D" Z0.tab Z0.ref.tab all Z0
  for k in 1 2 3; do node "$HOST" other "$D" "H$k.tab" unsplit "E$k"; done
  for k in 1 2 3; do node "$HOST" copies "$D" "C$k.tab"; done
  node "$HOST" copies "$D" CW.ref.tab && echo "plant G-COPIES (eps = 1) NOT CONVICTED" || echo "plant G-COPIES (eps = 1) CONVICTED"
  node "$HOST" still "$D" PH.tab Z0.ref.tab all Z0 sA=1 sB=0 && echo "plant P-HAND NOT CONVICTED" || echo "plant P-HAND CONVICTED"; } > "$LG/gstill.txt" 2>&1
[ "$(grep -c ': GREEN' "$LG/gstill.txt")" = 7 ] || { echo "STOP at gstill"; exit 1; }
need gstill "plant G-COPIES (eps = 1) CONVICTED"; need gstill "plant P-HAND CONVICTED"; echo "G-STILL (i), (ii) and G-COPIES green, plants G-COPIES (eps = 1) and P-HAND convicted"

# the read: the deciding view from B_0 at each strength, then the views from B_1 and B_2 beside, deciding nothing
{ for k in 1 2 3; do node "$HOST" view "$D" "E$k.tab" "E$k" 0; done; } > "$LG/read.txt" 2>&1
grep -E "^BRANCH" "$LG/read.txt"
{ for k in 1 2 3; do N=$(grep "^BRANCH" "$LG/read.txt" | sed -n "${k}p" | awk '{print $4}'); node "$HOST" leak "$D" "E$k.tab" "E$k" "$N"; node "$HOST" forecast "$D" "E$k"; done; } > "$LG/beside_leak.txt" 2>&1
{ for k in 1 2 3; do N=$(grep "^BRANCH" "$LG/read.txt" | sed -n "${k}p" | awk '{print $4}'); node "$HOST" crossing "$D" "C$k.tab" "E$k"; node "$HOST" norm "$D" "E$k.tab" "E$k" "$N"; done; } >> "$LG/beside_leak.txt" 2>&1
{ for k in 1 2 3; do EV=$(eval echo \$E$k); SPL=$(awk '$7 == 1 { printf "%s%s", (n++ ? "," : ""), $2 }' "$D/E$k.req.ref")
    for s in 1 2; do cw "$EV" "S$k$s" "S$k$s" "start=$s" "draw=$SPL"; lane "S$k$s"; node "$HOST" view "$D" "S$k$s.tab" "E$k" "$s"; done; done; } > "$LG/beside.txt" 2>&1
echo "READ-DONE"

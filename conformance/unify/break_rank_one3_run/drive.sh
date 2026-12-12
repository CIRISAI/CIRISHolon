#!/bin/bash
# BREAK-RANK-ONE-3 (conformance/unify/BREAK_RANK_ONE3_STAKE.md, frozen 2026-12-11, with amendments 1 and 2), stage by stage. Every kernel and referee job
# goes through the scheduler at nice 19. A red gate or a plant not convicted stops the run before the next stage, and no staked
# read is taken. The reader's plants (P7, P8, P9) print their own line alone and come before the read.
# usage: drive.sh <directory holding br3ref and br1ref> <data dir> <log dir> [threads]
# BR3_L, BR3_MODES, BR3_DRAW and BR3_SUB (a list of modes to keep) are for checks of this script off the staked point.
set -u
HERE=$(cd "$(dirname "$0")" && pwd); TL="$HERE/../break_rank_one1_run/tools"; HOST="$HERE/tools/br3_host.mjs"
BIN="$1"; D="$2"; LG="$3"; TH="${4:-3}"; L="${BR3_L:-12}"; SUB="${BR3_SUB:-}"; mkdir -p "$D" "$LG"
sched() { local kind="$1" peak="$2"; shift 2; ~/.local/bin/grace-sched run --owner holon --kind "c131 br3 $kind" --peak "$peak" --priority low --timeout 86400 --wait 86400 -- nice -n 19 "$@"; }
need() { grep -q -- "$2" "$LG/$1.txt" || { echo "STOP at $1: '$2' not found"; exit 1; }; }
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
keep() { [ -z "$SUB" ] || { awk -F'|' -v f="$2" -v s=",$SUB," '{ m = $f; sub(/ .*/, "", m); if (index(s, "," m ",")) print }' "$D/$1.req" > "$D/$1.req.sub" && mv "$D/$1.req.sub" "$D/$1.req"; }; }
lane() { sched "lane R: $1" 1.5 node "$TL/mr1_run.mjs" "$D/$1.req" "$D/$1.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "mr1_run" | sed "s|$D/||g; s| on .*||"; }
emit() { local tag="$1" h="$2" g="$3" eps="$4" out="$5"; shift 5; "$BIN/br3ref" emit "$L" "$D/sched.txt" "$h" "$g" "$eps" "$tag" "$D/$out.req" "$@"; }
H34=$(bits "Math.log(4)"); H12=$(bits "Math.log(2)"); H14=$(bits "Math.log(4/3)"); HW=$(bits "2/512")

{ sha256sum "$TL/kernel.wasm" "$TL/mr1_run.mjs" | sed "s|$TL/||"; } > "$LG/digests.txt"
need digests "^6e83934a"; need digests "^ce93adce"; echo "digests bound"
if [ "$L" = 12 ]; then node "$TL/br1_host.mjs" sched "$D/sched.txt" > /dev/null; else node -e 'const L = Number(process.argv[1]); console.log("AS1 " + Array.from({ length: 512 }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$L" > "$D/sched.txt"; fi

# G-ZERO and plant P1 (amendment 2: BR3_KEEP_ZERO=1 keeps a green G-ZERO's answers, which no rung enters)
[ "${BR3_KEEP_ZERO:-}" = 1 ] && grep -q "G-ZERO GREEN; plant P1 CONVICTED" "$LG/gzero.txt" && [ -s "$D/gamma.txt" ] ||
{ "$BIN/br3ref" pin "$L" "$D/sched.txt" 0.00390625,0.001953125 "$D/pin.req"; "$BIN/br3ref" zero "$L" "$D/sched.txt" "$H34,$H12,$H14" "$D/zero.req"; "$BIN/br3ref" zero "$L" "$D/sched.txt" "$H12" "$D/zerop.req" ch=2
  keep pin 3; keep zero 3; keep zerop 3; lane pin; lane zero; lane zerop; node "$HOST" gzero "$D"; } > "$LG/gzero.txt" 2>&1
need gzero "G-ZERO GREEN; plant P1 CONVICTED"; echo "G-ZERO green, plant P1 convicted"
G34=$(sed -n 1p "$D/gamma.txt" | cut -d' ' -f2); G12=$(sed -n 2p "$D/gamma.txt" | cut -d' ' -f2); G14=$(sed -n 3p "$D/gamma.txt" | cut -d' ' -f2)

# G-RUNG and plant P6
{ "$BIN/br3ref" rungs "$L" "$G12" > "$D/rungs.txt"; "$BIN/br3ref" rungs "$L" "$G12" scale=2 > "$D/rungs_p6.txt"; cat "$D/rungs.txt"; node "$HOST" grung "$D"; } > "$LG/grung.txt" 2>&1
need grung "G-RUNG GREEN"; need grung "plant P6 (eps_\* doubled) fails 4 of 4: CONVICTED"; echo "G-RUNG green, plant P6 convicted"
E() { grep "^rung $1 " "$D/rungs.txt" | cut -d' ' -f6; }
DR=$(node "$HOST" draw); DR16=$(node "$HOST" draw 16)
# amendment 2: the staked requests are made for the modes the turn splits
ALL=("draw=$(grep '^split ' "$D/rungs.txt" | cut -d' ' -f2)")

# the requests, then G-TURN with plants P3 and P3b (on the requests, before any answer)
for t in R0 R1 R2 R3 Q34 Q14 X6 X8 P4 bits; do rm -f "${D:?}/$t.tab"; done   # the lane appends: every answer file of a turned carrier is made fresh
{ for j in 0 1 2 3; do emit "R$j" "$H12" "$G12" "$(E $j)" "R$j" "${ALL[@]}"; done
  emit Q34 "$H34" "$G34" "$(E 2)" Q34 "${ALL[@]}"; emit Q14 "$H14" "$G14" "$(E 2)" Q14 "${ALL[@]}"
  emit X6 "$H12" "$G12" "$(E 6)" X6 "draw=$DR"; emit X8 "$H12" "$G12" "$(E 8)" X8 "draw=$DR"
  emit R2 "$H12" "$G12" "$(E 2)" p3 "draw=$DR16" axes=0,1,2
  emit R2 "$H12" "$G12" "$(E 2)" bits "draw=$DR16"
  EP2=$(node -e 'const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt("0x" + process.argv[1])); d.setFloat64(0, d.getFloat64(0) + 1e-9); console.log(d.getBigUint64(0).toString(16));' "$(E 2)")
  emit R2 "$H12" "$G12" "$EP2" bits_p2 "draw=$DR16"
  node "$HOST" gturn "$D"; } > "$LG/gturn.txt" 2>&1
need gturn "G-TURN GREEN"; need gturn ": CONVICTED"; echo "G-TURN green, plants P3 and P3b convicted"

# G-BITS and plant P2: the referee in kernel mode against lane R on the first 16 drawn modes at rung 2
{ rm -f "${D:?}/bits.ref.tab" "${D:?}/bits_p2.ref.tab"; lane R2; lane bits; sched "referee, kernel mode (G-BITS)" 1.5 "$BIN/br1ref" answer kernel "$D/bits.req" "$D/bits.ref.tab" "$TH"; sched "referee, kernel mode (plant P2)" 1.5 "$BIN/br1ref" answer kernel "$D/bits_p2.req" "$D/bits_p2.ref.tab" "$TH"; node "$HOST" gbits "$D"; } > "$LG/gbits.txt" 2>&1
need gbits "G-BITS GREEN"; need gbits ": CONVICTED"; echo "G-BITS green, plant P2 convicted"

# the answers of the other rungs and strengths; G-ONE-EXP and plant P4
{ for t in R0 R1 R3 Q34 Q14 X6 X8; do lane "$t"; done
  P4=$(node "$HOST" p4draw "$D"); echo "plant P4's modes: $P4"; emit P4 "$HW" "$G12" "$(E 3)" P4 "draw=$P4" first=1; lane P4
  node "$HOST" gone "$D"; } > "$LG/gone.txt" 2>&1
need gone "G-ONE-EXP GREEN"; need gone ": CONVICTED"; echo "G-ONE-EXP green, plant P4 convicted"

# the reader's plants, each printing its own line alone, then the read
{ for p in p7 p8 p9; do node "$HOST" read "$D" --plant "$p"; done; } > "$LG/reader_plants.txt" 2>&1
grep -q "BRANCH line S: S-SECOND" "$LG/reader_plants.txt" && { echo "STOP: plant P7 not convicted"; exit 1; }
grep -q "BRANCH line F: F-FORM" "$LG/reader_plants.txt" && { echo "STOP: plant P8 not convicted"; exit 1; }
grep -q "BRANCH line Q: Q-FROZEN" "$LG/reader_plants.txt" && { echo "STOP: plant P9 not convicted"; exit 1; }
[ "$(grep -c '^BRANCH' "$LG/reader_plants.txt")" = 3 ] || { echo "STOP: the reader's plants did not print 3 lines"; exit 1; }
echo "plants P7, P8, P9 convicted"
node "$HOST" read "$D" > "$LG/read.txt" 2>&1; grep -E "^BRANCH" "$LG/read.txt"; echo "READ-DONE"

#!/bin/bash
# TURN-ONE-2, amendment 5 item 3: the earlier runs' files that this run reads, made again here and held to the record before they are used.
#   data-mirror1/  MIRROR-1's tables C0 C1 C2 C34 C14 (G-FORM-PIN reads them), by lane R's kernel, canonical digests RANK_RATIO1_STAKE.md's
#   data-tone/     TURN-ONE-1's requests SO, SF on box 21, sha256 the record's (logs/replay_raw.txt); its table SO.tab (P-START), one-rate
#                  counts the stake's (section 5); its 12 form files without vec (G-FORM-PIN's vec clause), by TURN-ONE-1's own script
# The commands are the two drivers' own (mirror1_run/drive.sh, turn_one1_runs/drive.sh). Whatever differs from the record stops it, and the
# file that differs is removed.
# usage: remake.sh <directory holding br3ref and br1ref> <data root's parent> [threads]
set -u
BIN="$1"; P="$2"; TH="${3:-4}"
U=$(cd "$(dirname "$0")/../.." && pwd); TL="$U/break_rank_one1_run/tools"; H1="$U/turn_one1_runs/tools/one_host.mjs"; H2="$U/turn_one2_runs/tools/two_host.mjs"
M="$P/data-mirror1"; R="$P/data-tone"; mkdir -p "$M" "$R"
bits() { node -e 'const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, eval(process.argv[1])); console.log(d.getBigUint64(0).toString(16));' "$1"; }
sched() { node -e 'const L = Number(process.argv[1]), T = Number(process.argv[2]); console.log("AS1 " + Array.from({ length: T }, (_, b) => (54 * b) % (2 * L)).join(" "));' "$1" "$2"; }
stop() { echo "STOPPED: $*"; exit 1; }
lane() { # <dir> <tag>: the table by lane R's kernel; every request answered, none refused, or it stops
  rm -f "${1:?}/$2.tab"; local o; o=$(nice -n 19 node "$TL/mr1_run.mjs" "$1/$2.req" "$1/$2.tab" "$TH" "$TL/kernel.wasm" 2>&1 | grep "^mr1_run:")
  echo "$2: $(echo "$o" | sed 's|^mr1_run: ||; s| on [^;]*||')"
  [[ "$o" =~ ^mr1_run:\ ([1-9][0-9]*)\ of\ ([0-9]+)\ records ]] && [ "${BASH_REMATCH[1]}" = "${BASH_REMATCH[2]}" ] && [[ "$o" != *RED* ]] || stop "$2 is not answered whole"; }
want() { [ "$2" = "$3" ] && echo "$1: the record's ($2)" || { rm -f "${4:?}"; stop "$1 differs from the record: $2 for $3"; }; }
H34=$(bits "Math.log(4)"); H12=$(bits "Math.log(2)"); H14=$(bits "Math.log(4/3)"); HS=$(bits "2 / 512"); G0=$(bits "0.14"); Z=$(bits 0)
TS=$(node -e 'console.log(1 - Math.exp(-2 / 512))')
gamma() { # <dir> <L>: the three tables at no turn, and Gamma_b from them (G-ZERO)
  local s h; for s in 34 12 14; do h=H$s; "$BIN/br3ref" mirror "$2" "$1/sched.txt" "${!h}" "$G0" "$Z" "Z$s" "$1/Z$s.req" sect=1 > /dev/null; lane "$1" "Z$s"; done
  if [ "$2" = 21 ]; then "$BIN/br3ref" mirror 21 "$1/sched.txt" "$H12" "$G0" "$Z" PZ "$1/PZ.req" sect=1 ch=2 > /dev/null; lane "$1" PZ; fi
  node "$H2" gzero "$1" "$2" > "$1/gzero.txt"; grep "GREEN\|RED" "$1/gzero.txt"; grep -q "GREEN" "$1/gzero.txt" || stop "G-ZERO on box $2"; }
# MIRROR-1
sched 21 512 > "$M/sched.txt"; gamma "$M" 21; GB=$(awk '$1 == "1/2" { print $2 }' "$M/gamma.txt"); [ -n "$GB" ] || stop "no Gamma_b"
for r in "0 $H12 0.0009765625" "1 $H12 0.001953125" "2 $H12 0.00390625" "34 $H34 0.001953125" "14 $H14 0.001953125"; do set -- $r
  "$BIN/br3ref" mirror 21 "$M/sched.txt" "$2" "$GB" "$(bits "$3")" "C$1" "$M/C$1.req" mid=3 > /dev/null; lane "$M" "C$1"; done
node "$H2" canon "$M" > "$M/canon.txt"
while read -r t d; do want "MIRROR-1 $t" "$(awk -v t="$t.tab" '$1 == t { print $2 }' "$M/canon.txt")" "$d" "$M/$t.tab"; done <<'DIG' || exit 1
C0 c84823b67a0b77e7f0ac49a074352eddc177c67628db679190094a50fef694cf
C1 aa3f613c63ec8e8717b2599afab5d9c305638b9567194d896f9a213ebc7623bc
C2 8f8d0064b370eff31b3f297dac735bb60a1ca21d4edb600469f5fb87ce2f363f
C34 51d6177791c94a5b82035a80e912b2e8775389805cbff54b7abab58804be1c50
C14 7e227a23e86857bb483728b08d0a054c39193f4e498e4b53644674887bd2d129
DIG
# TURN-ONE-1, its form files by its own form script: the one its log binds (turn_one1_runs/logs/digests.txt), from its instrument commit
F1="$R/sixspin_turn_one1.mjs"; git -C "$U" show ae2e4cfcc:conformance/unify/six_spin/sixspin_one.mjs > "$F1"
want "TURN-ONE-1 form script" "$(sha256sum < "$F1" | cut -d' ' -f1)" "$(awk '$2 ~ /sixspin_one/ { print $1 }' "$U/turn_one1_runs/logs/digests.txt")" "$F1"
for L in 15 21 27; do D="$R/L$L"; mkdir -p "$D/S"; sched "$L" 512 > "$D/sched.txt"; sched "$L" 4096 > "$D/S/sched.txt"; gamma "$D" "$L"; GB=$(awk '$1 == "1/2" { print $2 }' "$D/gamma.txt"); [ -n "$GB" ] || stop "no Gamma_b on box $L"
  "$BIN/br3ref" mirror "$L" "$D/sched.txt" "$H12" "$GB" "$Z" KO1x12 "$D/KO1x12.req" own=1 "subv=$(node "$H1" vec O 1 1 bits)" > /dev/null
  for c in "O 1 O11" "O s O1s" "F 1 F11" "F s F1s"; do set -- $c; rm -f "$D/$3.flev"; nice -n 19 node "$F1" lev "$D/KO1x12.req.ref" "$3" "$(node "$H1" vec "$1" 1 "$2")" "$TS" "$L" 54 "$D/$3.flev" > /dev/null; done
  n=$(cat "$D"/O11.flev "$D"/O1s.flev "$D"/F11.flev "$D"/F1s.flev | wc -l); [ "$n" = $((4 * ($(wc -l < "$D/KO1x12.req") / 6))) ] || stop "box $L: $n form rows"
  echo "TURN-ONE-1 box $L: $n form rows"; done
L=21; D="$R/L21"; GB=$(awk '$1 == "1/2" { print $2 }' "$D/gamma.txt")
for c in O F; do "$BIN/br3ref" mirror 21 "$D/S/sched.txt" "$HS" "$GB" "$Z" "S$c" "$D/S/S$c.req" own=1 "subv=$(node "$H1" vec "$c" 1 1 bits)" > /dev/null
  want "TURN-ONE-1 S$c.req" "$(sha256sum < "$D/S/S$c.req" | cut -d' ' -f1)" "$(awk -v t="S$c" '$1 == t { print $3 }' "$U/turn_one2_runs/logs/replay_raw.txt")" "$D/S/S$c.req"; done
lane "$D/S" SO
ps=$(node "$H2" gcells - --plant start "$D/S/SO.tab"); echo "$ps" | sed 's/; G-ONE-P.*//'
[[ "$ps" == *"one rate at 0, 108, 108, 0, 108, 0 of 108;"* ]] || { rm -f "$D/S/SO.tab"; stop "SO.tab's one-rate counts are not the stake's"; }
echo "REMADE"

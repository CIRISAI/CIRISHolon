#!/usr/bin/env bash
# SPEC_WC amendment 1, WA6 (every earlier tier's gate script in its recorded state on the joined kernel; every earlier pin
# byte-identical when regenerated) and WA3's file items (src/c1_table_wc.wat regenerates byte-identical, 65fc32f2...; in
# every pins*.sha256 only the kernel.wasm line changes). Run under grace-sched.
# usage: CARGO_TARGET_DIR=<dir> regimewca.sh
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EX="${CARGO_TARGET_DIR:?set CARGO_TARGET_DIR}/release/examples"
cd "$HERE"
bad=0

echo "== the earlier tiers' gates on the joined kernel (recorded: S0 9/9, S1 9/9, S2 8/8, S1P 6 of 7 with Q5 red, S3 7/7, S4 8/8, S1R 6/6, L1 PASS)"
# "<id> <name>: PASS|FAIL" lines; the recorded state of each tier
tally() { grep -oE "^$1[0-9]+[a-z]?[^:]*: (PASS|FAIL)" | sed -E 's/^([A-Z]+[0-9]+[a-z]?).*: (PASS|FAIL)$/\1 \2/' | sort -u | tr '\n' ' '; }
check() { # tier, output, want-string
  local got; got=$(echo "$2" | tally "$4")
  if [ "$got" = "$3" ]; then echo "$1: as recorded ($got)"; else echo "$1: NOT as recorded: got '$got' want '$3'"; bad=1; fi
}
out=$(node gate.mjs kernel.wasm 2>&1); echo "$out" | grep -q "^S0 kernel gates: 9/9" && echo "S0: as recorded (9/9)" || { echo "S0: NOT as recorded"; bad=1; }
check S1 "$(node gate3.mjs kernel.wasm 2>&1)" "J1 PASS J2 PASS J3 PASS J4 PASS J5 PASS J6 PASS J7 PASS " "J"
check S1-Y "$(node gate3.mjs kernel.wasm 2>&1)" "Y1 PASS Y2 PASS " "Y"
check S2 "$(node gate2.mjs kernel.wasm 2>&1)" "G1 PASS G2 PASS G3 PASS G4 PASS G5 PASS G6 PASS G7 PASS G8 PASS " "G"
check S1P "$(node gate3p.mjs kernel.wasm 2>&1)" "Q1 PASS Q2 PASS Q3 PASS Q4 PASS Q5 FAIL Q6 PASS Q7 PASS " "Q"
check S3 "$(node gate3n.mjs kernel.wasm 2>&1)" "N1 PASS N2 PASS N3 PASS N4 PASS N5 PASS N6 PASS N7 PASS " "N"
check S4 "$(node gate4.mjs kernel.wasm 2>&1)" "A1 PASS A2 PASS A3 PASS A4 PASS A5 PASS A6 PASS A7 PASS A8 PASS " "A"
out=$(node gate1r.mjs kernel.wasm 2>&1); echo "$out" | grep -q "^S1R: 6 of 6 gates green" && echo "S1R: as recorded (6 of 6)" || { echo "S1R: NOT as recorded"; bad=1; }
out=$(node gatel1.mjs kernel.wasm --no-speed 2>&1); echo "$out" | grep -q "^L1 kernel gates: PASS" && echo "L1: as recorded (PASS)" || { echo "L1: NOT as recorded"; bad=1; }

echo "== every earlier pin regenerated (the referee writes into kernel/; git compares the bytes)"
for p in pin pin2 pin3 pin3n pin3p pin4 pin1r pinl1 pinwc; do
  if "$EX/$p" > "build/regen_$p.log" 2>&1; then echo "$p: rc 0"; else echo "$p: rc $? (see build/regen_$p.log)"; bad=1; fi
done
changed=$(git status --porcelain -- pins.json pins2.json pins3.json pins3n.json pins3p.json pins4.json pins1r.json pinsl1.json pinswc.json src/91_table2.wat src/61_table3.wat src/96_table3n.wat src/62_table3p.wat src/98_table4.wat src/a1_table1r.wat src/b1_table_l1.wat src/c1_table_wc.wat)
if [ -n "$changed" ]; then echo "CHANGED after regeneration:"; echo "$changed"; bad=1; else echo "every pins*.json and every generated table byte-identical (git status clean)"; fi

echo "== the recorded digests: each pins*.sha256 line but kernel.wasm"
for f in pins*.sha256; do
  [ "$f" = pinswca.sha256 ] && continue
  while read -r sum file; do
    [ "$file" = kernel.wasm ] && continue
    got=$(sha256sum "$file" | cut -d' ' -f1)
    if [ "$got" != "$sum" ]; then echo "$f: $file $got recorded $sum"; bad=1; fi
  done < "$f"
done
echo "c1_table_wc.wat $(sha256sum src_wc/c1_table_wc.wat | cut -c1-8)... (bound 65fc32f2...)"
[ "$(sha256sum src_wc/c1_table_wc.wat | cut -d' ' -f1)" = 65fc32f2c095e24b94350336a0ba42ca079a2887bea4e417b1b42ce8e0b4a073 ] || bad=1
echo "regimewca: $([ $bad = 0 ] && echo PASS || echo FAIL)"
exit $bad

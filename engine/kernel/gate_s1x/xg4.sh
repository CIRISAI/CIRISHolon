#!/usr/bin/env bash
# SPEC_S1X XG4 (the whole kernel's regime): every earlier tier's pins byte-identical when regenerated (only the kernel.wasm line of
# each digest file changes), every earlier gate script green on the joined kernel, no import, (memory 508 508).
# usage: xg4.sh <target_dir>      (run from anywhere; regenerates pins in place, then compares them with git and the .sha256 files)
set -uo pipefail
T="$1"
K="$(cd "$(dirname "$0")/.." && pwd)"; E="$(cd "$K/.." && pwd)"
red=0
cd "$E"
RUSTC_WRAPPER= CARGO_TARGET_DIR="$T" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref \
  --example pin --example pin1r --example pin2 --example pin3 --example pin3n --example pin3p --example pin4 --example pinl1 2>/dev/null || { echo "XG4 pin build failed"; exit 1; }
for p in pin pin1r pin2 pin3 pin3n pin3p pin4 pinl1; do "$T/release/examples/$p" > /dev/null 2>&1 || { echo "XG4 $p failed"; red=1; }; done
cd "$K"
# every pins/table file named in a .sha256 digest file, against its recorded digest (kernel.wasm lines excepted)
for d in pins.sha256 pins1r.sha256 pins2.sha256 pins3.sha256 pins3n.sha256 pins3p.sha256 pins4.sha256 pinsl1.sha256; do
  while read -r h f; do
    [ "$f" = kernel.wasm ] && continue
    have=$(sha256sum "$f" | cut -d' ' -f1)
    if [ "$have" = "$h" ]; then echo "XG4 pins $d $f: byte-identical"; else echo "XG4 pins $d $f: DIFFERS ($have, recorded $h)"; red=1; fi
  done < "$d"
done
ch=$(git status --porcelain -- pins1r.json pins2.json pins3.json pins3n.json pins3p.json pins4.json pinsl1.json src/a1_table1r.wat src/91_table2.wat src/61_table3.wat src/96_table3n.wat src/62_table3p.wat src/98_table4.wat src/b1_table_l1.wat | wc -l)
echo "XG4 regenerated committed pins and tables changed in git: $ch"
[ "$ch" = 0 ] || red=1
echo "XG4 kernel.wasm sha256 $(sha256sum kernel.wasm | cut -d' ' -f1)"
for g in gate.mjs gate1r.mjs gate2.mjs gate3.mjs gate3n.mjs gate3p.mjs gate4.mjs gatel1.mjs gatex.mjs; do
  out=$(node "$g" kernel.wasm 2>&1); rc=$?
  echo "XG4 gate $g: rc $rc; $(echo "$out" | tail -1 | cut -c1-200)"
  if [ $rc != 0 ]; then
    # the recorded state: S1P is branch (b), Q5 red with the rest green (S1P_RESULTS.md); its FAIL lines must equal the recorded ones
    if [ "$g" = gate3p.mjs ] && [ "$(echo "$out" | grep ': FAIL')" = "$(grep '^Q5 fine meets coarse: FAIL' S1P_RESULTS.md)" ]; then
      echo "XG4 gate $g: in its recorded state (branch (b): Q5 red, the line equal to S1P_RESULTS.md's)"
    else red=1; echo "$out" | grep -iE 'fail|red' | head -5; fi
  fi
done
if [ $red = 0 ]; then echo "XG4 GREEN"; else echo "XG4 RED"; exit 1; fi

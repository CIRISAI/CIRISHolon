#!/bin/bash
# L2G4 (SPEC_L2 section 9), the earlier tiers: regenerate every earlier tier's pins with its pin writer, check them
# byte-identical against the committed pins*.sha256 (only the kernel.wasm line may move), then run every earlier gate
# script on the joined kernel and print its exit status. usage: TGT=<cargo target dir> l2g4.sh
set -u
cd "$(dirname "$0")"
for e in pin pin1r pin2 pin3 pin3n pin3p pin4 pinl1; do
  ( cd .. && "$TGT/release/examples/$e" > /dev/null 2>&1 ); echo "pin writer $e: rc $?"
done
for s in pins.sha256 pins1r.sha256 pins2.sha256 pins3.sha256 pins3n.sha256 pins3p.sha256 pins4.sha256 pinsl1.sha256; do
  grep -v ' kernel.wasm$' "$s" | sed 's/  */  /' | sha256sum -c --quiet - && echo "$s: pins byte-identical" || echo "$s: PINS DIFFER"
done
for g in gate gate1r gate2 gate3 gate3n gate3p gate4; do
  node $g.mjs > l2_runs/L2G4_$g.log 2>&1; echo "$g: rc $?"
done
node gatel1.mjs --no-speed > l2_runs/L2G4_gatel1.log 2>&1; echo "gatel1: rc $?"

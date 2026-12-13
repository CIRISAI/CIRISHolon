#!/bin/bash
# CELL-BEAT-3 (conformance/unify/CELL_BEAT3_STAKE.md) section 3: the cheap gates G1, G1E, G5P, G5E, G8E, G-BR and the plants
# P1, P5, P10, P9, P-BR. Each gate and plant ends in a line `VERDICT <name> GREEN|RED|CAUGHT|NOT-CAUGHT`.
# usage: cellbeat3_gates.sh <the twin's pin_cell_on binary>
# Arm E's pins are written by the twin (--arm-e) to pins_cell_on192_arme.json before the kernel is run on them.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
PIN="$1"
cd "$HERE"
v() { echo "VERDICT $1 $2"; }
echo "CELL-BEAT-3 gates, taken $(date -Is), on the fork for chains of 192 sites"
echo "kernel_cell_on192.wasm sha256 $(sha256sum kernel_cell_on192.wasm | cut -d' ' -f1)"

echo "--- G1, the tier: the fork's own pins (seed 3)"
node gate_cell_on.mjs --wasm kernel_cell_on192.wasm --pins pins_cell_on192.json --nt 0x30000; a=$?
echo "--- G1, the frozen fragment's pins and tier CELL's on the fork"
node gate_cell_on.mjs --wasm kernel_cell_on192.wasm --nt 0x30000; b=$?
echo "--- G1, the twin's frozen pins written again"
s0=$("$PIN" | sha256sum | cut -d' ' -f1); s1=$("$PIN" --fork192 | sha256sum | cut -d' ' -f1)
w0=$(cut -d' ' -f1 pins_cell_on.sha256); w1=$(cut -d' ' -f1 pins_cell_on192.sha256)
echo "the frozen fragment's pins written again: $s0 (frozen $w0)"
echo "the fork's pins written again: $s1 (frozen $w1)"
imp=$(wasm-tools print kernel_cell_on192.wasm | grep -c '(import' || true)
echo "imports $imp"
if [ $a -eq 0 ] && [ $b -eq 0 ] && [ "$s0" = "$w0" ] && [ "$s1" = "$w1" ] && [ "$imp" = 0 ]; then v G1 GREEN; else v G1 RED; fi

echo "--- G1E: arm E's own pins, written by the twin's --arm-e mode, then the kernel against them"
"$PIN" --arm-e > pins_cell_on192_arme.json
sha256sum pins_cell_on192_arme.json | tee pins_cell_on192_arme.sha256
node gate_cell_on.mjs --wasm kernel_cell_on192.wasm --pins pins_cell_on192_arme.json --nt 0x30000; c=$?
if [ $c -eq 0 ]; then v G1E GREEN; else v G1E RED; fi

echo "--- P1: one multiply dropped in the fork's eigenvalue routine (\$eig, the off-diagonal scale g taken without its multiply by scale; a first choice, h += t t taken as h += t, left the bisection unconverged and ran past 30 minutes on the first pin set, and was stopped)"
P=build/cellbeat3_p1; rm -rf "${P:?}"; mkdir -p "$P"; cp src_cell_on192/*.wat "$P/"
node -e '
  const fs = require("fs"); const f = process.argv[1]; const s = fs.readFileSync(f, "utf8");
  const o = "(call $es (local.get $i) (f64.mul (local.get $scale) (local.get $g)))";
  const i = s.indexOf(o); if (i < 0) { console.error("PLANT EDIT FOUND NOTHING"); process.exit(1); }
  fs.writeFileSync(f, s.slice(0, i) + "(call $es (local.get $i) (local.get $g))" + s.slice(i + o.length));' "$P/00_cell.wat" || { v P1 NOT-CAUGHT; exit 1; }
bash build.sh "$P" "build/cellbeat3_p1.wasm" > /dev/null
echo "planted kernel sha256 $(sha256sum build/cellbeat3_p1.wasm | cut -d' ' -f1)"
node gate_cell_on.mjs --wasm build/cellbeat3_p1.wasm --pins pins_cell_on192.json --nt 0x30000; p1a=$?
node gate_cell_on.mjs --wasm build/cellbeat3_p1.wasm --pins pins_cell_on192_arme.json --nt 0x30000; p1b=$?
if [ $p1a -ne 0 ] && [ $p1b -ne 0 ]; then v P1 CAUGHT; else v P1 NOT-CAUGHT; fi

echo "--- G1E-PARS, G5P, P5, G5E, G8E, P10, P9, G-BR, P-BR"
CELL2_FORK=192 node cellbeat2.mjs gates3 pins_cell_on192_arme.json
echo "CHEAP-GATES-DONE"

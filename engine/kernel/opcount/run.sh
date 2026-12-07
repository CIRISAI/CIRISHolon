#!/bin/sh
# F, the f64 operations a point (SPEC_L2_AMEND1 section 10), on L2G2(b)'s 4096 points of P and d9.
# usage: REF=<gatel2_ref> run.sh   (writes into opcount/out/)
set -e; cd "$(dirname "$0")"; mkdir -p out
wasm-tools print ../kernel.wasm > out/flat.wat
node instrument.mjs out/flat.wat out/fc.wat && wasm-tools parse out/fc.wat -o out/fc.wasm
$REF points Cc00o0 out/ptsP.txt; $REF points Cc55o0 out/ptsd9.txt
echo "== P";  node opcount.mjs out/fc.wasm out/ptsP.txt 0 0 0
echo "== d9"; node opcount.mjs out/fc.wasm out/ptsd9.txt 0 85 0

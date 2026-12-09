#!/usr/bin/env bash
# SPEC_B2X XG0 (amendment 1 item 5): the joined kernel's own earlier gates on the kernel with X2 joined. The kernel's chain
# gate_s1x/xa0.sh (xk0.sh, xr4.sh, xg4.sh: S0..L1's pins and gates, lane M, lane R and amendment 5), gatek.mjs and
# gatea.mjs in full (lane R amendments 5 and 6, pinsra.json regenerated), TS (tables, pinsts.json, gatets.mjs), lanes C and D
# (pinsc.json, pinsd.json, gatec.mjs, gated.mjs), S1R's r1_init(2, 15, 0) == 0, no earlier pin or table changed in git, and the
# regime (no import, memory 1785 1785 before and after).
# usage: gatex2_xg0.sh <target_dir> <scratch_dir>
set -uo pipefail
T="$1"; S="$2"
K="$(cd "$(dirname "$0")" && pwd)"; E="$(cd "$K/.." && pwd)"
red=0
mkdir -p "$S"
cd "$E"
RUSTC_WRAPPER= CARGO_TARGET_DIR="$T" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref \
  --example pin --example pin1r --example pin2 --example pin3 --example pin3n --example pin3p --example pin4 --example pinl1 \
  --example pinx --example pinr --example pints --example tsframes --example pinc --example pind 2>/dev/null \
  || { echo "XG0 build failed"; exit 1; }
cd "$K"
bash "$K/gate_s1x/xa0.sh" "$T" | sed 's/^/XG0 (xa0) /'; [ "${PIPESTATUS[0]}" = 0 ] || red=1
node "$K/gate_s1x/gatek.mjs" "$K/kernel.wasm" "$K/pinsrk.json" | sed 's/^/XG0 (gatek, full) /'; [ "${PIPESTATUS[0]}" = 0 ] || red=1
"$T/release/examples/pinr" --scripts a > /dev/null 2>&1 || { echo "XG0 pinr stage a failed"; red=1; }
node "$K/gate_s1x/gatea.mjs" "$K/kernel.wasm" "$K/pinsra.json" | sed 's/^/XG0 (gatea, full) /'; [ "${PIPESTATUS[0]}" = 0 ] || red=1
"$T/release/examples/tsframes" "$S/ts_tables" > /dev/null 2>&1 || { echo "XG0 tsframes failed"; red=1; }
"$T/release/examples/pints" "$S/ts_tables" "$K" > /dev/null 2>&1 || { echo "XG0 pints failed"; red=1; }
node "$K/gatets.mjs" "$S/ts_tables" --wasm "$K/kernel.wasm" --pins "$K/pinsts.json" | sed 's/^/XG0 (gatets) /'; [ "${PIPESTATUS[0]}" = 0 ] || red=1
"$T/release/examples/pinc" "$K/pinsc.json" > /dev/null 2>&1 || { echo "XG0 pinc failed"; red=1; }
"$T/release/examples/pind" "$K/pinsd.json" > /dev/null 2>&1 || { echo "XG0 pind failed"; red=1; }
node "$K/gatec.mjs" "$K/kernel.wasm" "$K/pinsc.json" | sed 's/^/XG0 (gatec) /'; [ "${PIPESTATUS[0]}" = 0 ] || red=1
node "$K/gated.mjs" "$K/kernel.wasm" "$K/pinsd.json" | sed 's/^/XG0 (gated) /'; [ "${PIPESTATUS[0]}" = 0 ] || red=1
r1=$(node -e 'const m=new WebAssembly.Module(require("fs").readFileSync(process.argv[1]));const i=new WebAssembly.Instance(m,{});const a=i.exports.memory.buffer.byteLength/65536;const r=i.exports.r1_init(2,15,0);console.log(r, a, i.exports.memory.buffer.byteLength/65536, WebAssembly.Module.imports(m).length)' "$K/kernel.wasm")
echo "XG0 r1_init(2, 15, 0), pages before/after, imports: $r1"
[ "$r1" = "0 1785 1785 0" ] || red=1
ch=$(git status --porcelain -- 'pins*.json' 'pins*.sha256' 'src/*table*.wat' ts_calls | wc -l)
echo "XG0 earlier pins, sha256 files, tables and TS calls changed in git: $ch"; [ "$ch" = 0 ] || red=1
grep -q '(memory (export "memory") 1785 1785)' src/00_memory.wat || red=1
if [ $red = 0 ]; then echo "XG0 GREEN"; else echo "XG0 RED"; exit 1; fi

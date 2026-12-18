#!/usr/bin/env bash
# SPEC_S1X amendment 5 XK0 and XK5: every earlier pin and table file regenerates byte-identical (xr4.sh's whole list, then lane R's
# pinsr.json and d5_table_s1x_r.wat from pinr's default scripts, compared with git), none edited in git, XR1 green on the kernel
# with sxr_kread; and the regime (no import, no memory.grow, (memory 1785 1785) before and after).
# usage: xk0.sh <target_dir>
set -uo pipefail
T="$1"
K="$(cd "$(dirname "$0")/.." && pwd)"; E="$(cd "$K/.." && pwd)"
red=0
bash "$K/gate_s1x/xr4.sh" "$T" | sed 's/^XR4/XK0 (xr4)/' || red=1
"$T/release/examples/pinr" > /dev/null 2>&1 || { echo "XK0 pinr (default scripts) failed"; red=1; }
cd "$K"
for f in pinsr.json src/d5_table_s1x_r.wat; do
  if git diff --quiet -- "$f"; then echo "XK0 $f regenerated: byte-identical with git ($(git rev-parse --short HEAD:engine/kernel/$f))"; else echo "XK0 $f: DIFFERS"; red=1; fi
done
ch=$(git status --porcelain -- 'pins*.json' 'pins*.sha256' 'src/*table*.wat' | grep -vE 'pinsr[ka]\.' | wc -l)
echo "XK0 earlier pins, sha256 files and tables changed in git: $ch"; [ "$ch" = 0 ] || red=1
node "$K/gater.mjs" "$K/kernel.wasm" "$K/pinsr.json" | sed 's/^/XK0 (lane R on this kernel) /' || red=1
imp=$(cat src/*.wat | grep -c "(import"); grow=$(cat src/*.wat | grep -v "^ *;;" | grep -c "memory.grow")
pages=$(node -e 'const m=new WebAssembly.Module(require("fs").readFileSync(process.argv[1]));const i=new WebAssembly.Instance(m,{});const a=i.exports.memory.buffer.byteLength/65536;i.exports.sxr_kread(1,0,0);console.log(a, i.exports.memory.buffer.byteLength/65536, WebAssembly.Module.imports(m).length)' "$K/kernel.wasm")
echo "XK5 regime: imports $imp, memory.grow $grow, pages before/after and module imports: $pages"
if [ "$imp" = 0 ] && [ "$grow" = 0 ] && [ "$pages" = "1785 1785 0" ]; then echo "XK5 GREEN"; else echo "XK5 RED"; red=1; fi
if [ $red = 0 ]; then echo "XK0 GREEN"; else echo "XK0 RED"; exit 1; fi

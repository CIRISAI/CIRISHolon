#!/usr/bin/env bash
# SPEC_S1X amendment 2 (lane R) XR4: the regime (no import, no memory.grow, (memory 1786 1786)) and every earlier pin byte-identical:
# xg4.sh's whole list (every earlier tier's pins regenerated and every earlier gate green on the joined kernel, gatex.mjs with
# lane M's regime moved to 1786 pages), then lane M's own pins (pinx) regenerated and compared with pinsx.sha256 and git.
# usage: xr4.sh <target_dir>
set -uo pipefail
T="$1"
K="$(cd "$(dirname "$0")/.." && pwd)"; E="$(cd "$K/.." && pwd)"
red=0
bash "$K/gate_s1x/xg4.sh" "$T" | sed 's/^XG4/XR4 (xg4)/' || red=1
cd "$E"
RUSTC_WRAPPER= CARGO_TARGET_DIR="$T" CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice cargo build -q --release -p holon-kernel-ref --example pinx 2>/dev/null \
  && "$T/release/examples/pinx" > /dev/null 2>&1 || { echo "XR4 pinx failed"; red=1; }
cd "$K"
while read -r h f; do
  [ "$f" = kernel.wasm ] && continue
  have=$(sha256sum "$f" | cut -d' ' -f1)
  if [ "$have" = "$h" ]; then echo "XR4 pins pinsx.sha256 $f: byte-identical"; else echo "XR4 pins pinsx.sha256 $f: DIFFERS"; red=1; fi
done < pinsx.sha256
ch=$(git status --porcelain -- pinsx.json src/d4_table_s1x.wat | wc -l)
echo "XR4 lane M's pins and table changed in git: $ch"; [ "$ch" = 0 ] || red=1
imp=$(cat src/*.wat | grep -c "(import"); grow=$(cat src/*.wat | grep -v "^ *;;" | grep -c "memory.grow")
echo "XR4 regime: imports $imp, memory.grow $grow, $(grep -o '(memory (export "memory") [0-9]* [0-9]*)' src/00_memory.wat)"
[ "$imp" = 0 ] && [ "$grow" = 0 ] && grep -q '1786 1786' src/00_memory.wat || red=1
if [ $red = 0 ]; then echo "XR4 GREEN"; else echo "XR4 RED"; exit 1; fi

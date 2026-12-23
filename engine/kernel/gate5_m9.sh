#!/usr/bin/env bash
# Gate M9's joined-kernel half (SCAFFOLD.md section 15.4; SPEC_S5 section 2 and Amendment 2 items 1 and 2).
# 1. The fork base: fifteen files of src_s5/ equal 65e35171's src/, 00_memory.wat begins with 65e35171's file whole,
#    and those sixteen files build to 65e35171's kernel.wasm.
# 2. S0's to S4's gates and plants as they stand at 65e35171 (the page check already reads 489), staged in
#    build/s5_m9/ with src/ a copy of src_s5/, each gate run on kernel_s5.wasm in its own process.
# usage: bash gate5_m9.sh   (needs git, node, wasm-tools; cargo when pins.json is absent: examples/pin.rs writes it,
#        it is in no commit, and its sha256 is checked against 65e35171's pins.sha256)
# exit 0 only if the fork-base check holds and every gate and plant driver exits 0.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENGINE="$(cd "$HERE/.." && pwd)"
cd "$HERE"

BASE=65e35171
FORK_SHA=63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae   # 65e35171:engine/kernel/kernel.wasm
PINS_SHA=bf71fa38ee54a09e27998a794ab62bde266299f1c7e9a4c77e63c88d0909aa7c   # 65e35171:engine/kernel/pins.sha256, pins.json
WASM="$HERE/kernel_s5.wasm"
FORK="$HERE/build/s5_fork"
STAGE="$HERE/build/s5_m9"
SAME=(10_walk.wat 20_acuity.wat 30_coarse.wat 40_marks.wat 50_exact.wat 60_walk3.wat 61_table3.wat 70_acuity3.wat
      80_exact3.wat 90_links2.wat 91_table2.wat 95_nucleus3.wat 96_table3n.wat 97_atom4.wat 98_table4.wat)
GATES=(gate.mjs gate2.mjs gate3.mjs gate3n.mjs gate4.mjs)
PLANTS=(plants2.mjs plants3.mjs plants3n.mjs plants4.mjs)
FROM_BASE=("${GATES[@]}" plants.sh "${PLANTS[@]}" pins2.json pins3.json pins3n.json pins4.json build.sh)

fork_ok=1
runs=0
green=0
red() { echo "FAIL $*"; }

# ---- 1. the fork base ---------------------------------------------------------------------------
rm -rf "${FORK:?}"
mkdir -p "$FORK/src"
same=0
for f in "${SAME[@]}"; do
  git show "$BASE:engine/kernel/src/$f" > "$FORK/src/$f"
  if cmp -s "$FORK/src/$f" "src_s5/$f"; then same=$((same + 1)); else red "src_s5/$f differs from $BASE:engine/kernel/src/$f"; fork_ok=0; fi
done
git show "$BASE:engine/kernel/src/00_memory.wat" > "$FORK/src/00_memory.wat"
n=$(wc -c < "$FORK/src/00_memory.wat")
if head -c "$n" src_s5/00_memory.wat | cmp -s - "$FORK/src/00_memory.wat"; then prefix=equal; else prefix=differs; fork_ok=0; red "src_s5/00_memory.wat's first $n bytes differ from $BASE's 00_memory.wat"; fi
if bash build.sh "$FORK/src" "$FORK/s5_fork.wasm" > "$FORK/build.log" 2>&1; then
  sha=$(sha256sum < "$FORK/s5_fork.wasm" | cut -d' ' -f1)
else
  sha="build failed: $(tail -1 "$FORK/build.log")"
fi
[ "$sha" = "$FORK_SHA" ] || { fork_ok=0; red "the sixteen fork-base files build to $sha, want $FORK_SHA"; }
echo "fork base $BASE: $same of ${#SAME[@]} files equal, 00_memory.wat's first $n bytes $prefix, the sixteen build to $sha"

# ---- 2. the stage ---------------------------------------------------------------------------------
rm -rf "${STAGE:?}"
mkdir -p "$STAGE/src"
for f in "${FROM_BASE[@]}"; do git show "$BASE:engine/kernel/$f" > "$STAGE/$f" || { red "git show $BASE:engine/kernel/$f"; fork_ok=0; }; done
chmod +x "$STAGE/build.sh" "$STAGE/plants.sh"
# SPEC_S5 Amendment 11 item 7: on the staged copies only, K7's regime is M9's (fixed-width v128 on, relaxed SIMD off),
# and K7's plant is one relaxed instruction. Each replacement must match exactly once.
a=$(grep -c -- '--features=-simd,-relaxed-simd,' "$STAGE/build.sh" || true)
b=$(grep -c -F '(drop (v128.const i64x2 0 0))' "$STAGE/plants.sh" || true)
if [ "$a" = 1 ] && [ "$b" = 1 ]; then
  sed -i 's/--features=-simd,-relaxed-simd,/--features=-relaxed-simd,/' "$STAGE/build.sh"
  sed -i 's/(drop (v128.const i64x2 0 0))/(drop (f64x2.relaxed_madd (v128.const i64x2 0 0) (v128.const i64x2 0 0) (v128.const i64x2 0 0)))/' "$STAGE/plants.sh"
else
  red "the staged build.sh's regime line matched $a times and plants.sh's K7 plant $b times, want 1 and 1"; fork_ok=0
fi
cp src_s5/*.wat "$STAGE/src/"
pins_sha() { if [ -f "$HERE/pins.json" ]; then sha256sum < "$HERE/pins.json" | cut -d' ' -f1; else echo absent; fi; }
if [ "$(pins_sha)" != "$PINS_SHA" ]; then
  echo "pins.json $(pins_sha): writing it with examples/pin.rs"
  (cd "$ENGINE" && RUSTC_WRAPPER= CARGO_BUILD_JOBS="${CARGO_BUILD_JOBS:-4}" CARGO_INCREMENTAL=0 nice -n 19 \
     cargo run -q --release -p holon-kernel-ref --example pin > /dev/null 2>&1) || red "cargo run --release -p holon-kernel-ref --example pin"
fi
psha=$(pins_sha)
if [ "$psha" = "$PINS_SHA" ]; then cp "$HERE/pins.json" "$STAGE/pins.json"; else fork_ok=0; red "pins.json sha256 $psha, $BASE's pins.sha256 says $PINS_SHA"; fi
echo "staged build/s5_m9: ${#FROM_BASE[@]} files from $BASE, pins.json ($psha), src/ = src_s5/ ($(ls "$STAGE/src" | wc -l) files)"

# ---- 3. S0's to S4's gates on kernel_s5.wasm, then their plants ---------------------------------------
run() {   # a label, then the command, run in the stage
  local label=$1; shift
  echo "---- $label"
  (cd "$STAGE" && "$@")
  local rc=$?
  runs=$((runs + 1))
  [ "$rc" -eq 0 ] && green=$((green + 1))
  echo "---- $label exit $rc"
}
for g in "${GATES[@]}"; do run "node $g kernel_s5.wasm" node "$g" "$WASM"; done
run "bash plants.sh" bash plants.sh
for p in "${PLANTS[@]}"; do run "node $p" node "$p"; done

echo "S5a M9 joined kernel: fork base $([ "$fork_ok" -eq 1 ] && echo held || echo FAIL); $green of $runs gate and plant runs exit 0"
[ "$fork_ok" -eq 1 ] && [ "$green" -eq "$runs" ]

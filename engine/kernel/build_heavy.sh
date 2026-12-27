#!/usr/bin/env bash
# Build heavy water's law 7 (briefs/HEAVY.md, B1 to B5): the arms' words at deuterium's mass, law 7's numbers formed
# of them, and the modules that walk and count it. No earlier text, module or pin is written: every fork stands in a
# folder of its own, and the staged copies in build/.
#   1. build/kernel_s4d_heavy.wasm   S4d's ten fragments with src_s4d_heavy/97d_arms4.wat, whose one global $v_MH is
#                                    twice hydrogen's.
#   2. node heavy.mjs lone           the lone water's ten states at that mass, from the lines of water_runs/heavy/s4d.
#   3. src_s4r_heavy/9n_pulls4.wat   run4r.mjs form --lay on the rows with those states; build/kernel_s4r_heavy.wasm.
#   4. water_runs/heavy/words.json   run4r.mjs words: the arms' word of each row of map5s.json at that mass.
#   5. src_s5s_heavy/9n_numbers5.wat map5s.mjs --arms and --lay on a copy of the rows; kernel_s5s_heavy.wasm, with
#                                    src_s5s_heavy/9l_law7.wat, whose record 7 holds two deuterons.
#   6. build/kernel_count_{light,heavy}.wasm   law 7 and its heavy fork, each with the book and the count past it
#                                    (build_s5n.sh on build_s5v.sh, COUNTED.md B1).
# usage: build_heavy.sh [--light DIR | --again DIR S4D.wasm]
#   --again DIR S4D.wasm  the heavy chain, steps 2 to 5, into DIR from that module, with nothing written to the tree:
#                the two formed records are then the committed ones by bytes (gate_heavy.mjs, H2)
#   --light DIR  the same chain at hydrogen's mass into DIR, steps 2 to 5 on the tree's own modules: its two formed
#                records are then the tree's by bytes, and the gate reads that (gate_heavy.mjs, H1).
# PATH holds wasm-tools.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$HERE"
B="$HERE/build"; RUNS="$HERE/water_runs/heavy"
mkdir -p "$B"
stage() {  # stage NAME FROM OVER...: FROM's fragments in build/NAME, and each OVER file over them
  local to="$B/$1"; rm -rf "${to:?}"; mkdir -p "$to"; cp "$HERE/$2"/*.wat "$to/"; shift 2
  for f in "$@"; do cp "$f" "$to/"; done
  echo "$to"
}
chain() {  # chain OUT S4D_WASM MASS RUNS: steps 2 to 5 into OUT, which then holds 9n_pulls4.wat and 9n_numbers5.wat
  local out="$1" s4d="$2" mass="$3" runs="$4"
  mkdir -p "$out"
  node heavy.mjs lone --mass "$mass" --wasm "$s4d" --runs "$runs" --out "$out"
  local r; r="$(stage "s4r_$(basename "$out")" src_s4r)"
  node run4r.mjs form --lay --rows "$out/rows4r.json" --wat "$r" | tail -3
  bash build_s4r.sh "$B/kernel_s4r_$(basename "$out").wasm" "$r" | tail -1
  cp "$r/9n_pulls4.wat" "$out/"
  node run4r.mjs words --file map5s.json --out "$out/words.json" --wasm "$B/kernel_s4r_$(basename "$out").wasm" \
    | tail -2
  cp map5s.json map5s.bin "$out/"
  node map5s.mjs --arms "$out/words.json" --file "$out/map5s.json" | tail -1
  local s; s="$(stage "s5s_$(basename "$out")" src_s5s)"
  node map5s.mjs --lay --file "$out/map5s.json" --wat "$s" | tail -2
  cp "$s/9n_numbers5.wat" "$out/"
}
if [ "${1:-}" = "--light" ]; then
  chain "$(realpath -m -- "${2:?--light takes a folder}")" "$HERE/kernel_s4d.wasm" 1 "$HERE/s4d_runs"
  exit 0
fi
if [ "${1:-}" = "--again" ]; then  # the heavy chain into a folder, from a module of S4d's that the caller built
  chain "$(realpath -m -- "${2:?--again takes a folder}")" "$(realpath -- "${3:?and a module}")" 2 "$RUNS/s4d"
  exit 0
fi
bash build_s4d.sh "$B/kernel_s4d_heavy.wasm" src_s4d_heavy | tail -1
chain "$RUNS" "$B/kernel_s4d_heavy.wasm" 2 "$RUNS/s4d"
cp "$RUNS/9n_pulls4.wat" src_s4r_heavy/9n_pulls4.wat
cp "$RUNS/9n_numbers5.wat" src_s5s_heavy/9n_numbers5.wat
rm "$RUNS/9n_pulls4.wat" "$RUNS/9n_numbers5.wat"
s="$(stage s5s_heavy src_s5s src_s5s_heavy/9l_law7.wat src_s5s_heavy/9n_numbers5.wat)"
bash build_s5s.sh "$HERE/kernel_s5s_heavy.wasm" "$s" | tail -3
# the counted modules: the law's fold as row5s.mjs lays it, the heavy one with the two forked files over it
node row5s.mjs fold "$B/fold_light" > /dev/null
node row5s.mjs fold "$B/fold_heavy" > /dev/null
cp src_s5s_heavy/9l_law7.wat src_s5s_heavy/9n_numbers5.wat "$B/fold_heavy/"
for w in light heavy; do
  bash build_s5n.sh "$B/kernel_count_$w.wasm" "" s5v --law "$B/fold_$w" | tail -2
done

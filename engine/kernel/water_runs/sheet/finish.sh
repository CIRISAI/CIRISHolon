#!/usr/bin/env bash
# From a folder whose units are all read to the page's files (briefs/KEPT.md, part 8).
# usage: bash water_runs/sheet/finish.sh FOLDER     (from engine/kernel)
# In turn, and it stops at the first that fails: every unit of the list is read; whether the liquid stood still
# (settled5e.mjs; its misses are printed and kept in FOLDER/out/settled.txt, and it does not stop there); the ice's lattice at 240 K of the ten
# columns R1w; the melting, the row and the readings, FOLDER/out/readings.json; the sheet by the referee's builder,
# FOLDER/out/sheet5v.json and sheet5v.bin; the sheet's own critical point beside the boxes and slabs it was read at
# (sheet5e.mjs); the sheet's gate with a pool of the cube that freezes and boils on it. The cube's files
# are sheet5v.json and sheet5v.bin of FOLDER/out. The page takes FOLDER/out/readings.json, its region.pmax set to 1000,
# with the readings of the same law's walks under more pressure (S6B_RESULTS.md), by its own lay.sh. CARGO_TARGET_DIR
# is taken where it is set.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
FOLDER="${1:?a folder}"; PASS="water_runs/sheet/$FOLDER"; OUT="$PASS/out"
node law5e.mjs stand "$PASS"
missing="$(while IFS= read -r l; do u="$(printf '%s\n' "$l" | awk '{print $6}')"; node pass5e.mjs stands "$PASS/${u//:/_}.json" || echo "$u"; done < "$PASS/pass.list")"
if [ -n "$missing" ]; then echo "not read: $(echo $missing)"; exit 1; fi
echo "== 0. did the liquid stand still"
mkdir -p "$OUT"; node settled5e.mjs "$PASS" > "$OUT/settled.txt" || true
grep -E 'NOT STILL|^told|stood still' "$OUT/settled.txt"
echo "== 1. the ice at 240 K";      node row5e.mjs R1w --out "$PASS" --scale "$(node -p "JSON.parse(require('fs').readFileSync('$PASS/law.json')).scale")"
echo "== 2. the readings";          mkdir -p "$OUT"; node readings5e.mjs --row "$PASS"
echo "== 3. the sheet"
build() { (cd .. && RUSTC_WRAPPER= CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo run -q --release -p holon-kernel-ref --example sheet5v -- "kernel/$OUT/readings.json" --out "kernel/$OUT" "$@") > "$OUT/builder.txt" 2>&1 || { tail -20 "$OUT/builder.txt" | cut -c1-400; exit 1; }; tail -2 "$OUT/builder.txt"; }
build
echo "== 4. the sheet and its places"
node sheet5e.mjs "$PASS" && ok=0 || ok=$?
if [ "$ok" = 3 ]; then echo "the builder is asked for the wider form"; build --wide; node sheet5e.mjs "$PASS"; elif [ "$ok" != 0 ]; then exit "$ok"; fi
echo "== 5. the sheet's gate, and a pool of the cube on it"
nice -n 19 node sheetgate5v.mjs --water "$OUT" > "$OUT/gate.txt" 2>&1 && ok=0 || ok=$?
grep -E '^(PASS|FAIL|ok|not)|green|RED' "$OUT/gate.txt" | cut -c1-220 || tail -5 "$OUT/gate.txt"
[ "$ok" = 0 ] || { echo "the sheet's gate is RED: $OUT/gate.txt"; exit 1; }
echo "== 6. how far the errors of the liquid are widened"
node settled5e.mjs "$PASS" --widen "$OUT"
echo "the page takes $OUT/readings.json, its region.pmax set to 1000: bash engine/kernel/water_runs/page/lay.sh READINGS.json PRESSED.json"

#!/usr/bin/env bash
# One command that lays a new sheet of the kernel's own water into the site's page and checks the page after it.
#   bash engine/kernel/water_runs/page/lay.sh READINGS.json PRESSED.json [--law RECORD.bin] [--rehearsal]
#        [--no-browser] [--pictures]
# READINGS.json and PRESSED.json are a pass's readings in the shape the referee's builder takes (examples/sheet6b.rs):
# those of the first walks, and those of the walks under more pressure. The page's own stand in
# engine/kernel/live5h/own/ as readings.json and pressed.json. In the place of the two a folder may be named that holds
# sheet6b.json, sheet6b.bin and the readings they were built from. It is taken as it stands, and the builder is not
# run. A widen.json beside the readings, { widen, of, why }, multiplies the errors that the page prints of the numbers
# it names; without it they are the sheet's own.
# It does, in turn, and stops at the first that fails:
#   1. the builder: sheet6b.bin and sheet6b.json, into engine/kernel/live5h/own/ (the .bin is not kept there);
#   2. waters.mjs: docs/water-cube/waters.js and docs/water-cube/sheet6b.bin, from them. The zoom's molecules are laid
#      by the new sheet's weights (set_law.mjs --sheet), and the states they show that lie past what was run are run
#      (own_runs.mjs --left names them), four side by side.
#      With --law, the law's record goes to the zoom's molecules too (set_law.mjs), a liquid is walked under it
#      (make_own_liquid.mjs), and every state the page shows is run (own_runs.mjs, and
#      model_steam.mjs for the steam that the model stands in for), at the weights of the new sheet. RECORD.bin is
#      the 25,376 bytes that the sheet's walks were made with. A sheet of another law without --law stops here.
#      --rehearsal lays a law beside a sheet that is not its own, to try the way; a real run never carries it;
#   3. docs/water-cube/smoke.mjs, which runs smoke-waters.mjs;
#   4. live5h/check.mjs: the engine on beats against the engine on ticks, both waters, and its cost;
#   5. live5h/falls.mjs: the own water thrown against the walls under its most air (real water's table does not change
#      with a new sheet); and live5h/plants.mjs: the planted faults of smoke-waters.mjs, in two halves side by side;
#   6. the page in Chromium, on a server of this machine and as one file: live5h/browser.cjs, with pictures into
#      engine/kernel/water_runs/page/shots/, and the dives to the molecules (dive.cjs), into the water, the one fluid,
#      the ices of three scenes, the steam and the air. --no-browser leaves this out.
# --pictures lays the page (1 and 2) and takes its pictures, and checks nothing: a look before the checks.
# CARGO_TARGET_DIR is taken where it is set.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../../../.." && pwd)"; live="$root/engine/kernel/live5h"; site="$root/docs/water-cube"
use="usage: lay.sh READINGS.json PRESSED.json | DIR [--law RECORD.bin] [--no-browser]"; src="${1:?$use}"; shift; over=""; if [ ! -d "$src" ]; then over="${1:?$use}"; shift; fi; browser=1; pictures=0; law=""; rehearsal=""
while [ $# -gt 0 ]; do case "$1" in --no-browser) browser=0;; --pictures) pictures=1;; --rehearsal) rehearsal=--rehearsal; export REHEARSAL=1;; --law) law="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"; shift;; *) echo "lay.sh does not know $1"; exit 2;; esac; shift; done
PAGE="$site/index.html"
own="$live/own"; mkdir -p "$own" "$here/shots"

echo "== 1. the sheet"
if [ -d "$src" ]; then
  if [ "$(cd "$src" && pwd)" != "$own" ]; then cp "$src/sheet6b.json" "$src/sheet6b.bin" "$src/readings.json" "$src/pressed.json" "$own/"; rm -f "${own:?}/widen.json"; if [ -f "$src/widen.json" ]; then cp "$src/widen.json" "$own/"; fi; fi
else
  src="$(cd "$(dirname "$src")" && pwd)/$(basename "$src")"; over="$(cd "$(dirname "$over")" && pwd)/$(basename "$over")"
  (cd "$root/engine" && RUSTC_WRAPPER= CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo run -q --release -p holon-kernel-ref --example sheet6b -- "$src" "$over" --out "$own" 2> "$here/shots/builder.log" | tail -3) || { tail -20 "$here/shots/builder.log"; exit 1; }
  if [ "$src" != "$own/readings.json" ]; then cp "$src" "$own/readings.json"; rm -f "${own:?}/widen.json"; if [ -f "$(dirname "$src")/widen.json" ]; then cp "$(dirname "$src")/widen.json" "$own/"; fi; fi
  if [ "$over" != "$own/pressed.json" ]; then cp "$over" "$own/pressed.json"; fi
fi
echo "== 2. waters.js"
(cd "$live" && node waters.mjs --own "$own" | cut -c1-160)
if [ -n "$law" ]; then
  echo "== 2b. the zoom's molecules under the law's record"
  node "$here/set_law.mjs" "$law" $rehearsal; node "$here/make_own_liquid.mjs"
else
  node "$here/set_law.mjs" --sheet
fi
if [ "$pictures" = 1 ]; then
  echo "== the pictures alone: nothing is checked yet"
  node "$here/serve.mjs" "$site" 8765 > /dev/null & server=$!; trap 'kill "$server" 2>/dev/null || true' EXIT; sleep 1
  node "$here/whole.cjs" "http://127.0.0.1:8765/" "$here/shots"; node "$here/dive.cjs" "http://127.0.0.1:8765/" "$here/shots" --only own | grep -v '^      '; exit 0
fi
# each line is a number and the name of a state of program $1: four are walked side by side, each into its own file
runs="$(mktemp -d)"
each() { xargs -P 4 -I{} sh -c 'l="{}"; node "$0" --only "${l#* }" > "$1/${l%% *}.txt"' "$here/$1" "$runs" || true; }
if [ -n "$law" ]; then
  states() { runs="$(mktemp -d)"; node -e 'import(process.argv[2]).then((m) => m[process.argv[3]].forEach((r, i) => console.log(String(i).padStart(2, "0") + " " + (Array.isArray(r) ? r[0] : r))))' list "$here/$1" "$2" | each "$1"; node "$here/$1" --join "$runs"/*.txt; }
  states own_runs.mjs RUNS
  states model_steam.mjs HEATS
elif ! node "$here/own_runs.mjs" --left > "$runs/left"; then
  echo "== 2c. the zoom's states past what was run: $(wc -l < "$runs/left")"
  awk '{ printf "%02d %s\n", NR, $0 }' "$runs/left" | each own_runs.mjs
  node "$here/own_runs.mjs" --join "$here/own_runs.txt" "$runs"/*.txt | grep -v '^ok'
fi
echo "== 3. the smoke test"
node "$site/smoke.mjs" > "$here/shots/smoke.txt" || { grep -v '^ok' "$here/shots/smoke.txt"; exit 1; }; tail -1 "$here/shots/smoke.txt"
echo "== 4. the engine's check"
(cd "$live" && nice -n 19 node check.mjs | tee "$here/shots/check.txt" | grep -v '^      ')
echo "== 5. the falls and the planted faults"
(cd "$live" && node falls.mjs --water own > "$here/shots/falls.txt"); tail -1 "$here/shots/falls.txt"
(cd "$live" && node plants.mjs --page "$PAGE" W7 > "$here/shots/plants_w7.txt") & half=$!
(cd "$live" && node plants.mjs --page "$PAGE" rest > "$here/shots/plants.txt") || { grep -v '^ok' "$here/shots/plants.txt"; exit 1; }
wait "$half" || { grep -v '^ok' "$here/shots/plants_w7.txt"; exit 1; }; tail -1 "$here/shots/plants.txt"; tail -1 "$here/shots/plants_w7.txt"
if [ "$browser" = 1 ]; then
  echo "== 6. the page in Chromium"
  out="$(mktemp -d)"; port=8765
  (cd "$live" && node build_live.mjs "$out/water-cube.html" --page "$PAGE")
  node "$here/serve.mjs" "$site" "$port" > "$out/serve.log" & server=$!; trap 'kill "$server" 2>/dev/null || true' EXIT; sleep 1
  (cd "$live" && nice -n 19 node browser.cjs "http://127.0.0.1:$port/" "$here/shots" | tee "$here/shots/browser_served.txt" | grep -v '^      ')
  mkdir -p "$out/file"; (cd "$live" && nice -n 19 node browser.cjs "$out/water-cube.html" "$out/file" --only frame,phone | tee "$here/shots/browser_file.txt" | grep -v '^      ')
  node "$here/dive.cjs" "http://127.0.0.1:$port/" "$here/shots" | tee "$here/shots/dive.txt" | grep -v '^      '
  node "$here/dive.cjs" "http://127.0.0.1:$port/" "$here/shots" --scene sc | tee "$here/shots/dive_sc.txt" | grep -v '^      '
  node "$here/dive.cjs" "http://127.0.0.1:$port/" "$here/shots" --scene freeze --part ice --only own | tee "$here/shots/dive_ice.txt" | grep -v '^      '
  for ice in ice6 ice7; do node "$here/dive.cjs" "http://127.0.0.1:$port/" "$here/shots" --scene "$ice" --part ice | tee "$here/shots/dive_$ice.txt" | grep -v '^      '; done
  node "$here/dive.cjs" "http://127.0.0.1:$port/" "$here/shots" --scene boil --part steam --only own | tee "$here/shots/dive_steam.txt" | grep -v '^      '
  node "$here/dive.cjs" "http://127.0.0.1:$port/" "$here/shots" --part air --only own | tee "$here/shots/dive_air.txt" | grep -v '^      '
  node "$here/whole.cjs" "http://127.0.0.1:$port/" "$here/shots"
fi
echo "== laid: $(node -e 'import("'"$site"'/waters.js").then((m) => console.log(m.default.own.law, m.default.own.sheet.sha256))')"

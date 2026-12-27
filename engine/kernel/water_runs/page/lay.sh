#!/usr/bin/env bash
# One command that lays a new sheet of the kernel's own water into the site's page and checks the page after it.
#   bash engine/kernel/water_runs/page/lay.sh READINGS.json [--no-browser]
# READINGS.json is a pass's readings in the shape the referee's builder takes (examples/sheet5v.rs), such as
# engine/kernel/s5s_runs/press/counted/readings_counted.json. A folder that holds sheet5v.json and sheet5v.bin is
# taken as it stands, and the builder is not run.
# It does, in turn, and stops at the first that fails:
#   1. the builder: sheet5v.bin and sheet5v.json, into engine/kernel/live5h/own/ (the .bin is not kept in the tree);
#   2. waters.mjs: docs/water-cube/waters.js and docs/water-cube/sheet5v.bin, from them;
#   3. docs/water-cube/smoke.mjs, which runs smoke-waters.mjs; until the page stands in docs/water-cube/index.html
#      it runs smoke-waters.mjs alone on PAGE;
#   4. live5h/check.mjs: the engine on beats against the engine on ticks, both waters, and its cost;
#   5. live5h/plants.mjs: the planted faults of smoke-waters.mjs;
#   6. the page in Chromium, on a server of this machine and as one file: live5h/browser.cjs, with pictures into
#      engine/kernel/water_runs/page/shots/. --no-browser leaves this out.
# CARGO_TARGET_DIR is taken where it is set.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; root="$(cd "$here/../../../.." && pwd)"; live="$root/engine/kernel/live5h"; site="$root/docs/water-cube"
src="${1:?usage: lay.sh READINGS.json|DIR [--no-browser]}"; browser=1; [ "${2:-}" = "--no-browser" ] && browser=0
PAGE="$site/index.html"; grep -q 'from "./waters.js"' "$PAGE" || PAGE="$live/live.html"
own="$live/own"; mkdir -p "$own" "$here/shots"

echo "== 1. the sheet"
if [ -d "$src" ]; then
  [ "$(cd "$src" && pwd)" = "$own" ] || cp "$src/sheet5v.json" "$src/sheet5v.bin" "$own/"
else
  src="$(cd "$(dirname "$src")" && pwd)/$(basename "$src")"
  (cd "$root/engine" && RUSTC_WRAPPER= CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo run -q --release -p holon-kernel-ref --example sheet5v -- "$src" --out "$own" 2> "$here/shots/builder.log" | tail -3) || { tail -20 "$here/shots/builder.log"; exit 1; }
fi
echo "== 2. waters.js"
(cd "$live" && node waters.mjs --own "$own" | cut -c1-160)
echo "== 3. the smoke test"
if [ "$PAGE" = "$site/index.html" ]; then node "$site/smoke.mjs" | grep -v '^ok' || true; node "$site/smoke.mjs" > /dev/null
else node "$site/smoke-waters.mjs" --page "$PAGE"; fi
echo "== 4. the engine's check"
(cd "$live" && nice -n 19 node check.mjs | tee "$here/shots/check.txt" | grep -v '^      ')
echo "== 5. the planted faults"
(cd "$live" && node plants.mjs --page "$PAGE" | tee "$here/shots/plants.txt" | tail -1)
if [ "$browser" = 1 ]; then
  echo "== 6. the page in Chromium"
  out="$(mktemp -d)"; port=8765
  (cd "$live" && node build_live.mjs "$out/water-cube.html" --page "$PAGE")
  node "$here/serve.mjs" "$site" "$port" --index "$PAGE" > "$out/serve.log" & server=$!; trap 'kill "$server" 2>/dev/null || true' EXIT; sleep 1
  (cd "$live" && nice -n 19 node browser.cjs "http://127.0.0.1:$port/" "$here/shots" | tee "$here/shots/browser_served.txt" | grep -v '^      ')
  mkdir -p "$out/file"; (cd "$live" && nice -n 19 node browser.cjs "$out/water-cube.html" "$out/file" --only frame,phone | tee "$here/shots/browser_file.txt" | grep -v '^      ')
  node "$here/dive.cjs" "http://127.0.0.1:$port/" "$here/shots" | tee "$here/shots/dive.txt"
fi
echo "== laid: $(node -e 'import("'"$site"'/waters.js").then((m) => console.log(m.default.own.law, m.default.own.sheet.sha256))')"

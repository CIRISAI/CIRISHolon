#!/bin/sh
# PRICE-FORM-2 run 2: replay committed cells on the certified WASM kernel (pf2_replay.mjs), one at a time, under nice,
# smallest first; one log per cell under price_form2/run2/<cal|runs>/P/, committed after each cell. Skips a cell whose
# log is on disk, any cell whose point count exceeds $PF2_MAXPTS, and stops if free disk falls under $PF2_DISK_KB.
# usage: pf2_run2.sh cal|run [threads]
set -u
cd "$(dirname "$0")"
MODE=$1; T=${2:-4}
WT=$(git rev-parse --show-toplevel)
K=$WT/engine/kernel/certified/f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac.wasm
SRC=$WT/conformance/unify/price_form2/runs/P; [ "$MODE" = cal ] && SRC=$WT/conformance/unify/price_form2/cal/P
OUT=$WT/conformance/unify/price_form2/run2/runs/P; [ "$MODE" = cal ] && OUT=$WT/conformance/unify/price_form2/run2/cal/P
MAXPTS=${PF2_MAXPTS:-480000000}; DISK_KB=${PF2_DISK_KB:-4980000}
mkdir -p "$OUT"
for f in "$SRC"/*.json; do
  case $f in *.meta.json) continue;; esac
  echo "$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1])).points)' "$f") $f"
done | sort -n | while read -r pts f; do
  c=$(basename "$f" .json)
  [ -s "$OUT/$c.run2.json" ] && { echo "$c on disk"; continue; }
  [ "$pts" -gt "$MAXPTS" ] && { echo "$c SKIPPED: $pts points over $MAXPTS"; continue; }
  free=$(df -k / | tail -1 | awk '{print $4}')
  [ "$free" -lt "$DISK_KB" ] && { echo "STOP: disk $free KB free"; exit 9; }
  nice -n 19 node pf2_replay.mjs "$f" "$MODE" --wasm "$K" --threads "$T" --out "$OUT/$c.run2.json.tmp" > "$OUT/$c.run2.txt.tmp" 2>&1
  rc=$?
  [ $rc -ne 0 ] && { echo "$c FAILED rc $rc"; cat "$OUT/$c.run2.txt.tmp"; rm -f "$OUT/$c.run2.json.tmp" "$OUT/$c.run2.txt.tmp"; exit $rc; }
  mv "$OUT/$c.run2.json.tmp" "$OUT/$c.run2.json"; mv "$OUT/$c.run2.txt.tmp" "$OUT/$c.run2.txt"
  line=$(cat "$OUT/$c.run2.txt"); echo "$line"
  (cd "$WT" && git add "$OUT/$c.run2.json" "$OUT/$c.run2.txt" && git commit -q -m "PRICE-FORM-2 run 2: $line

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_012q7dLeY2TvtuUEpLz3ctcg")
done

#!/bin/bash
# The recorded combine and audit (h5egpu_run.mjs --combine, ff9ade86) run on this Mac over the card's slices
# (bank/hand8-electron-runs 93fb9967), each run on its record's kernel, audit seed as the card's (default, s = 493);
# then this record against the card's, every field but gpu_digest (no device binary here: --bin /dev/null) and secs_total.
set -u
G=/Users/macmini/CIRISHolon-wt/h5-electron/engine/kernel
CARD=/Users/macmini/hand8-recert-runs/electron_card/engine/kernel/h5e/gpu/build/runs
OUT=/Users/macmini/hand8-recert-runs/electron_mac_seed2
for spec in L3_lam1_F3:3:32:3:kernel_h8e2.wasm L4_lam1_F3:4:48:3:kernel_h8e2.wasm L3_lam1_F5:3:32:5:kernel_h8e.wasm L4_lam1_F5:4:48:5:kernel_h8e.wasm; do
  IFS=: read -r r lv ns f k <<< "$spec"
  mkdir -p "$OUT/$r"; for x in "$CARD/$r"/slice*.out "$CARD/$r"/slice*.json; do ln -sf "$x" "$OUT/$r/"; done
  t0=$(date '+%F %T')
  ( cd "$G/h5e/gpu" && nice -n 19 node h5egpu_run.mjs 1 0 "$lv" --dir "$OUT/$r" --slices "$ns" --combine --wasm "$G/$k" --form "$f" --bin /dev/null --seed 20261218 ) > "$OUT/$r/combine.out" 2> "$OUT/$r/combine.err" || { echo "$r: combine FAILED"; continue; }
  node -e '
    const fs = require("fs"), [m, c] = process.argv.slice(1).map((p) => JSON.parse(fs.readFileSync(p, "utf8")));
    const skip = new Set(["gpu_digest", "secs_total", "audit"]), keys = [...new Set([...Object.keys(m), ...Object.keys(c)])].filter((k) => !skip.has(k));
    const diff = keys.filter((k) => JSON.stringify(m[k]) !== JSON.stringify(c[k]));
    console.log(process.argv[3] + ": " + (diff.length ? "DIFFER in " + diff.join(", ") : "equal to the card'"'"'s record in all " + keys.length + " fields but gpu_digest and secs_total") +
      "; x_mean " + m.x_mean + "; audit " + (m.audit.ok ? "GREEN" : "RED") + " (sample " + m.audit.sample.directions + " directions, " + m.audit.sample.differ + " differ; volume " + m.audit.volume.differ + " differ)");
  ' "$OUT/$r/record.json" "$CARD/$r/record.json" "$r"
  echo "  started $t0, ended $(date '+%F %T')"
done
echo "ELECTRON CHECK DONE"

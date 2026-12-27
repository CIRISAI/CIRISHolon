#!/usr/bin/env bash
# The counted sheet with the step right (water_runs/notes/PASS.md, task 5), by the tree's own programs:
#   count7.mjs rows       the tree's units, every counted row formed again from its kept spectrum with the step right
#   count5v.mjs readings  readings_counted.json from those units and the tree's classical readings and sheet
#   sheet5v               the counted sheet from it (holon-kernel-ref's example; SHEET5V names the built program)
#   count5v.mjs read      every number of the sheet; count5v.mjs test, D4 on the rows and D5 on the sheet;
#   count7.mjs sheet      the table of COUNTED_RESULTS.md
# usage: bash water_runs/pass/sheet7.sh WORK     (from engine/kernel; WORK holds the units, a scratch folder)
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; KERNEL="$(cd "$HERE/../.." && pwd)"
WORK="${1:?a scratch folder}"; OUT="$HERE/counted"
SHEET5V="${SHEET5V:-cargo run -q --release -p holon-kernel-ref --example sheet5v --}"
cd "$KERNEL"
node water_runs/pass/count7.mjs rows --out "$WORK/units"
node count5v.mjs readings --press "$WORK/units/press" --row "$WORK/units/row" --readings s5s_runs/press/readings.json \
  --sheet s5s_runs/press --out "$OUT" > "$OUT.readings.txt"
$SHEET5V "$OUT/readings_counted.json" --out "$OUT" | tee "$OUT.sheet5v.txt"
node count5v.mjs read --press "$WORK/units/press" --row "$WORK/units/row" --sheet s5s_runs/press --counted "$OUT" \
  > "$HERE/read.txt"
node count5v.mjs test --press "$WORK/units/press" --row "$WORK/units/row" --sheet s5s_runs/press --counted "$OUT" \
  | tee "$HERE/test5v.txt"
rm -f "$OUT/sheet5v.bin"   # 2.7 MB, made again by sheet5v; the tree's counted folder holds none either
node water_runs/pass/count7.mjs sheet --counted "$OUT"

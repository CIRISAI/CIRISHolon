#!/usr/bin/env bash
# A law's folder, from its record to its list: the one call before the shares (briefs/KEPT.md, part 8).
# usage: bash water_runs/sheet/begin.sh FOLDER LAW EDITION [SCALE]     (from engine/kernel)
#   FOLDER   a name under water_runs/sheet
#   LAW      the law's module, or a file of its record
#   EDITION  the edition of the spread walk that the pass's module is built on, a word that every record keeps
#   SCALE    every span times SCALE, 1; at another scale the folder is a rehearsal and its numbers are no readings
# It writes FOLDER/law.bin (the record), law.json, clock.json, the module from the record, R1.json (the ice's own side
# under this law, three to five columns side by side, a quarter of an hour of four processors) and pass.list. What
# another machine needs is then in the folder but the module, which walk.sh lays of law.bin.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
FOLDER="${1:?a folder}"; LAW="${2:?a law}"; EDITION="${3:?an edition}"; SCALE="${4:-1}"
PASS="water_runs/sheet/$FOLDER"
mkdir -p "$PASS"
node law5e.mjs folder "$PASS" "$LAW" "$EDITION" "$SCALE"
# law 7's folder of free energies stands first: the units L:<phase>:<T>:7 lie at its side, the melting reads its units F
if [ "$FOLDER" != root7 ] && [ ! -e water_runs/sheet/root7/R1.json ]; then
  echo "begin.sh: water_runs/sheet/root7 is not laid: FREES=1 bash water_runs/sheet/begin.sh root7 water_runs/sheet/kernel_row5e.wasm $EDITION"; exit 1
fi
[ -e "$PASS/clock.json" ] || cp water_runs/sheet/clock.json "$PASS/clock.json"
[ -e "$PASS/R1.json" ] || nice -n 19 node row5e.mjs lay --out "$PASS" --scale "$SCALE"
node row5e.mjs list --out "$PASS" --scale "$SCALE" ${FREES:+--frees} > "$PASS/pass.list.new"
mv "$PASS/pass.list.new" "$PASS/pass.list"
echo "$PASS/pass.list: $(wc -l < "$PASS/pass.list") units"
node pass5e.mjs shares "$PASS/pass.list" "${OF:-12}"

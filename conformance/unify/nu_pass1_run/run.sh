#!/bin/bash
# NU-PASS-1: G-CERT (NU-DOSE-1's seven gates, then G-REF and G-MODE at L = 32), G-FREE, G-ONE-PASS, G-BAND, G-TRACE, then the
# read. Each stage a scheduler job on the processor (nice 19); a red gate or a plant not convicted stops the run.
# usage: run.sh <log dir>
set -u
HERE=$(cd "$(dirname "$0")" && pwd); LOG="$1"; mkdir -p "$LOG"; KD="$HERE/../nu_dose1_run/kernel"
chk() { local got; got=$(sha256sum "$1" | cut -d' ' -f1); [ "$got" = "$2" ] || { echo "REFUSED: $1 has $got, not $2"; exit 2; }; }
chk "$KD/certified.wasm" 6e83934a1fb0c82e52572140909dfb31a3201d021282488598ba3eb85d090481
chk "$KD/fork.wasm" 3920bcb84c34108f0b5846ae68fe68ee3ba8db48a191f55f22d935403dff45f3
chk "$KD/plant_fork.wasm" "$(cat "$KD/PLANT_SHA256")"
chk "$HERE/../nu_dose1_run/nudose1.mjs" "$(cat "$HERE/../nu_dose1_run/HOST_SHA256")"
chk "$HERE/pass1.mjs" "$(cat "$HERE/HOST_SHA256")"
job() { ~/.local/bin/grace-sched run --owner holon --kind "c118 nu-pass1 $2" --peak 2 --priority low --timeout 14400 --wait 86400 -- \
          nice -n 19 node "$1" "$2" "$KD" > "$LOG/$2.txt" 2>&1; }
for st in fork replay ref cpt mode zero range; do
  job "$HERE/../nu_dose1_run/nudose1.mjs" "$st"; rc=$?; grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] && grep -q "GREEN; plant CONVICTED" "$LOG/$st.txt" || { echo "STOP at $st (rc $rc)"; exit 1; }
done
for st in ref32 mode32 free onepass band trace; do
  job "$HERE/pass1.mjs" "$st"; rc=$?; grep -v '^grace-sched' "$LOG/$st.txt"
  [ $rc -eq 0 ] && grep -q "GREEN; plant CONVICTED" "$LOG/$st.txt" || { echo "STOP at $st (rc $rc)"; exit 1; }
done
job "$HERE/pass1.mjs" read; rc=$?; grep -v '^grace-sched' "$LOG/read.txt"; [ $rc -eq 0 ] || { echo "READ failed (rc $rc)"; exit 1; }
echo "DONE"

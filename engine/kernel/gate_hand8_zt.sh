#!/usr/bin/env bash
# Gate G-ZT of HAND6_STAKE.md (SPEC_HAND6_DRIVE.md section 6): at lam = 0.3, N = 32, nr = nc = 24, np = 48, the driver on 1 and
# 2 CPU threads, the twin (hand6_drive_ref), and with --device the driver on the device server: every bit pattern and count
# equal; plant P-ZT, the driver at lam = 0.30000000000000004 against the twin at 0.3, must differ. No value is printed. The
# CPU lines go through the scheduler; the device line takes the GPU lock slice by slice.
# HAND-8 (SPEC_HAND6_DRIVE_AMEND3): G-ZT at a form word, the driver on kernel_h8.wasm and the device server hand8_points.
# usage: gate_hand8_zt.sh <twin binary> <outdir> <form word> [--device <hand8_points>]
set -euo pipefail
cd "$(dirname "$0")"
TWIN="$1"; OUT="$2"; FORM="$3"; DEV="${5:-}"
mkdir -p "$OUT"
A="0.3 32 0"; O="--nr 24 --nc 24 --np 48 --form $FORM"
strip() { tr ' ' '\n' | grep -v '^threads=\|^secs=' | tr '\n' ' '; }
run() { # tag command...
  local tag="$1"; shift
  [ -s "$OUT/$tag.txt" ] || ~/.local/bin/grace-sched run --owner holon --kind "HAND-8 G-ZT $FORM $tag" --peak 0.25 --priority low --wait 86400 \
    --timeout 7200 -- nice -n 19 "$@" | grep '^OK' > "$OUT/$tag.txt"
  cat "$OUT/$tag.txt"
}
d1=$(run drv1 node hand6_drive.mjs $A 1 $O)
d2=$(run drv2 node hand6_drive.mjs $A 2 $O)
tw=$(run twin "$TWIN" $A 2 $O)
pl=$(run plant node hand6_drive.mjs 0.30000000000000004 32 0 2 $O)
fail=0
if [ "$(echo "$d1" | strip)" = "$(echo "$d2" | strip)" ] && [ "$(echo "$d2" | strip)" = "$(echo "$tw" | strip)" ] && [ -n "$d1" ]; then
  echo "G-ZT: match (driver 1 and 2 CPU threads, twin; every bit pattern and count)"
else echo "G-ZT: DIFFER"; fail=1; fi
if [ -n "$DEV" ]; then
  [ -s "$OUT/dev.txt" ] || systemd-inhibit --what=sleep:idle --why="HAND-8 G-ZT" nice -n 19 node hand6_drive.mjs $A 2 $O --rules "$DEV" --slice 25 | grep '^OK' > "$OUT/dev.txt"
  if [ "$(strip < "$OUT/dev.txt")" = "$(echo "$tw" | strip)" ]; then echo "G-ZT device: match (the device server against the twin)"; else echo "G-ZT device: DIFFER"; fail=1; fi
fi
a=$(echo "$pl" | strip | tr ' ' '\n' | grep -v '^lam=' | tr '\n' ' '); b=$(echo "$tw" | strip | tr ' ' '\n' | grep -v '^lam=' | tr '\n' ' ')
if [ "$a" != "$b" ]; then echo "P-ZT: CAUGHT (one unit in the last place of lam moves the line)"; else echo "P-ZT: NOT CAUGHT"; fail=1; fi
[ "$fail" -eq 0 ] && echo "GATE G-ZT PASS" || { echo "GATE G-ZT FAIL"; exit 1; }

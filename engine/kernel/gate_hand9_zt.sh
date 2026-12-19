#!/usr/bin/env bash
# Gate G-ZT of HAND6_STAKE.md (SPEC_HAND6_DRIVE.md section 6): at lam = 0.3, N = 32, nr = nc = 24, np = 48, the driver on 1 and
# 2 CPU threads, the twin (hand6_drive_ref): every bit pattern and count
# equal; plant P-ZT, the driver at lam = 0.30000000000000004 against the twin at 0.3, must differ. No value is printed. The
# lines go through the machine's scheduler where it has one (SCHED).
# HAND-9 (SPEC_HAND6_DRIVE_AMEND4): G-ZT at a kept form word 9, 10 or 11, the driver on kernel_h9.wasm, processor path only (HAND9_AMEND1).
# usage: gate_hand9_zt.sh <twin binary> <outdir> <form word>; set SCHED to a scheduler prefix where the machine has one
set -euo pipefail
cd "$(dirname "$0")"
TWIN="$1"; OUT="$2"; FORM="$3"
mkdir -p "$OUT"
A="0.3 32 0"; O="--nr 24 --nc 24 --np 48 --form $FORM"
strip() { tr ' ' '\n' | grep -v '^threads=\|^secs=' | tr '\n' ' '; }
run() { # tag command...
  local tag="$1"; shift
  [ -s "$OUT/$tag.txt" ] || ${SCHED:-} nice -n 19 "$@" | grep '^OK' > "$OUT/$tag.txt"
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
a=$(echo "$pl" | strip | tr ' ' '\n' | grep -v '^lam=' | tr '\n' ' '); b=$(echo "$tw" | strip | tr ' ' '\n' | grep -v '^lam=' | tr '\n' ' ')
if [ "$a" != "$b" ]; then echo "P-ZT: CAUGHT (one unit in the last place of lam moves the line)"; else echo "P-ZT: NOT CAUGHT"; fail=1; fi
[ "$fail" -eq 0 ] && echo "GATE G-ZT PASS" || { echo "GATE G-ZT FAIL"; exit 1; }

#!/bin/bash
# HAND-8 re-certification on the Mac mini (Apple M4): light's five lines on the CPU kernel, the arguments of
# run_hand8_read.sh with the device server replaced by the driver's CPU path (kernel_h8.wasm on worker threads).
# usage: light_lines.sh <form> <lam> <N> <N'> <N''> <outdir> <pass tag> <threads> [--wasm path]
set -u
FORM="$1"; LAM="$2"; N="$3"; NP="$4"; NPP="$5"; OUT="$6"; P="$7"; T="$8"; shift 8
EXTRA=("$@")
K=/Users/macmini/CIRISHolon-wt/hand8-recert/engine/kernel
mkdir -p "$OUT"
line() { # tag args...
  local tag="$1"; shift
  local f="$OUT/${tag}_${P}.txt"
  if grep -q '^OK' "$f" 2>/dev/null; then echo "$tag $P: present"; return 0; fi
  local t0; t0=$(date '+%Y-%m-%d %H:%M:%S')
  ( cd "$K" && nice -n 19 caffeinate -i node hand6_drive.mjs "$LAM" "$@" --form "$FORM" ${EXTRA[@]+"${EXTRA[@]}"} ) > "$f.tmp" 2> "$OUT/${tag}_${P}.err"
  local rc=$?
  if [ $rc -ne 0 ] || ! grep -q '^OK' "$f.tmp"; then echo "$tag $P: FAILED rc $rc"; return 1; fi
  grep '^OK' "$f.tmp" > "$f"; rm -f "$f.tmp"
  echo "$tag $P: done, started $t0, ended $(date '+%Y-%m-%d %H:%M:%S')"
}
line main "$N" 0 "$T" || exit 1
line np "$NP" 0 "$T" --no-ball || exit 1
line npp "$NPP" 0 "$T" --no-ball || exit 1
line b34 "$N" 0 "$T" --nr 36 --nc 36 --np 72 --no-ext || exit 1
line half "$NP" 0 "$T" --hscale 0.5 || exit 1
echo "pass $P complete"

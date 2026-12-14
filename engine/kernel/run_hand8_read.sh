#!/bin/bash
# HAND-8 (SPEC_HAND6_DRIVE_AMEND3): HAND-6's read at a form word on gpu/build_h8/hand8_points. HAND-6's read on the device (HAND6_STAKE section 3, SPEC_HAND6_DRIVE with amendments 1 and 2): at one strength, the
# five lines (the read at N with the ball; the exterior at N' and at N''; the ball at three quarters of its orders; the
# step-halved line at N' with its ball), each made twice in order with the bytes compared. Each line takes the GPU lock
# slice by slice at or below 75 C (the driver's --slice), checkpoints every unit, and resumes from its checkpoint.
# usage: run_hand8_read.sh <form word> <lam> <N> <N'> <N''> <outdir> [pass ...]
set -u
cd "$(dirname "$0")"
FORM="$1"; LAM="$2"; N="$3"; NP="$4"; NPP="$5"; OUT="$6"; shift 6
PASSES="${*:-1 2}"
DEV=gpu/build_h8/hand8_points
mkdir -p "$OUT"
line() { # tag pass args...
  local tag="$1" pass="$2"; shift 2
  local f="$OUT/${tag}_p${pass}.txt"
  if grep -q '^OK' "$f" 2>/dev/null; then echo "$tag pass $pass: present"; return 0; fi
  systemd-inhibit --what=sleep:idle --why="HAND-8 read F$FORM $LAM $tag" nice -n 19 node hand6_drive.mjs "$LAM" "$@" \
    --form "$FORM" --rules "$DEV" --slice 25 --checkpoint "$OUT/${tag}_p${pass}.ck" > "$f.tmp" 2> "$OUT/${tag}_p${pass}.err"
  local rc=$?
  if [ $rc -ne 0 ] || ! grep -q '^OK' "$f.tmp"; then echo "$tag pass $pass: FAILED rc $rc"; return 1; fi
  grep '^OK' "$f.tmp" > "$f"; rm -f "$f.tmp"
  echo "$tag pass $pass: done"
}
for pass in $PASSES; do
  line main "$pass" "$N" 0 1 || exit 1
  line np "$pass" "$NP" 0 1 --no-ball || exit 1
  line npp "$pass" "$NPP" 0 1 --no-ball || exit 1
  line b34 "$pass" "$N" 0 1 --nr 36 --nc 36 --np 72 --no-ext || exit 1
  line half "$pass" "$NP" 0 1 --hscale 0.5 || exit 1
done
strip() { tr ' ' '\n' | grep -v '^threads=\|^secs=' | tr '\n' ' '; }
fail=0
for tag in main np npp b34 half; do
  if [ -s "$OUT/${tag}_p1.txt" ] && [ -s "$OUT/${tag}_p2.txt" ]; then
    if [ "$(strip < "$OUT/${tag}_p1.txt")" = "$(strip < "$OUT/${tag}_p2.txt")" ]; then echo "$tag: the two passes equal, every field"; else echo "$tag: the two passes DIFFER"; fail=1; fi
  fi
done
exit $fail

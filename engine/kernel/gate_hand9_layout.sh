#!/usr/bin/env bash
# HAND-9 amendment 3 section 4 item 7: G-ZT on a layout of boxes, G-RT on a layout of rays, each with P-ZT and P-PT, and the places,
# steps and weights of every layout of the read equal in driver and twin. No value is printed.
# usage: bash gate_hand9_layout.sh <directory of the built holon-kernel-ref examples> <outdir> <form word> [zt|rt|points ...]
set -euo pipefail
cd "$(dirname "$0")"
EX="${1:?examples directory}"; OUT="${2:?outdir}"; FORM="${3:?form word}"; shift 3
LAY=../../conformance/unify/hand9_layout
READ="${H9_LAY:-$LAY}" # the folder of A, B, E and E1: another carrier's for item 13
mkdir -p "$OUT"
fail=0
strip() { grep '^OK' "$1" | tr ' ' '\n' | grep -v -E '^(threads|secs|layout|X|delta_f|weight|resumed)=' | tr '\n' ' '; }
nolam() { tr ' ' '\n' | grep -v '^lam=' | tr '\n' ' '; }
# a line into its file, in the background; a file that holds its line already is kept
run() { local f="$OUT/$1.txt"; shift; if grep -q '^OK' "$f" 2>/dev/null; then return 0; fi; (nice -n 2 "$@" > "$f.tmp" && mv "$f.tmp" "$f") & }
say() { echo "$1"; case "$1" in *DIFFER*|*"NOT CAUGHT"*) fail=1 ;; esac; }
# one letter of a light layout: the first x of the first cell becomes y; of a ray layout: the first closing letter moves by one
turn() { awk -v kind="$1" '/^#/ || /^shift/ || /^rays/ || done { print; next } { if (kind == "x") { if (sub(/x/, "y")) done = 1 } else { if (match($0, /[a-w]/)) { c = substr($0, RSTART, 1); $0 = substr($0, 1, RSTART - 1) substr("bcdefghijklmnopqrstuvwx", index("abcdefghijklmnopqrstuvw", c), 1) substr($0, RSTART + 1); done = 1 } } print }' "$2"; }
judge() { # name, one thread, three threads, twin, lam's plant, the letter's plant
  local a b c; a="$(strip "$2")"; b="$(strip "$3")"; c="$(strip "$4")"
  if [ -n "$a" ] && [ "$a" = "$b" ] && [ "$b" = "$c" ]; then say "$1: match (driver on 1 and 3 threads and the twin; every bit pattern and count)"; else say "$1: DIFFER"; fi
  if [ "$(strip "$5" | nolam)" != "$(echo "$c" | nolam)" ]; then say "P-ZT: CAUGHT (one unit in the last place of lam moves the line)"; else say "P-ZT: NOT CAUGHT"; fi
  if [ "$(strip "$6")" != "$c" ]; then say "P-PT: CAUGHT (one letter of the layout's text moves the line)"; else say "P-PT: NOT CAUGHT"; fi
}
for g in ${*:-zt rt points}; do
  case "$g" in
    zt)
      N=$(grep -v -E '^#|^shift' "$LAY/T.txt" | tr -cd '.' | wc -c); O="--form $FORM --order 2 --nr 24 --nc 24 --np 48"; W="--wasm kernel_h9.wasm"
      turn x "$LAY/T.txt" > "$OUT/T_plant.txt"
      run zt_1 node hand6_drive.mjs 0.3 "$N" 0 1 $O $W --layout "$LAY/T.txt"
      run zt_3 node hand6_drive.mjs 0.3 "$N" 0 3 $O $W --layout "$LAY/T.txt"
      run zt_twin "$EX/hand6_drive_ref" 0.3 "$N" 0 3 $O --layout "$LAY/T.txt"
      run zt_pzt node hand6_drive.mjs 0.30000000000000004 "$N" 0 3 $O $W --layout "$LAY/T.txt"
      run zt_ppt node hand6_drive.mjs 0.3 "$N" 0 3 $O $W --layout "$OUT/T_plant.txt"
      wait
      judge "G-ZT, form $FORM, $N boxes at order 2, lam 0.3" "$OUT/zt_1.txt" "$OUT/zt_3.txt" "$OUT/zt_twin.txt" "$OUT/zt_pzt.txt" "$OUT/zt_ppt.txt" ;;
    rt)
      turn a "$LAY/RT.txt" > "$OUT/RT_plant.txt"; O="--order 2 --inner 4 --polar 8 --panels 6"
      run rt_1 node hand9_rays.mjs "$FORM" 0.3 0 1 --layout "$LAY/RT.txt" $O
      run rt_3 node hand9_rays.mjs "$FORM" 0.3 0 3 --layout "$LAY/RT.txt" $O
      run rt_twin "$EX/hand9_rays_ref" "$FORM" 0.3 0 3 "$LAY/RT.txt" 2 4 8 6
      run rt_pzt node hand9_rays.mjs "$FORM" 0.30000000000000004 0 3 --layout "$LAY/RT.txt" $O
      run rt_ppt node hand9_rays.mjs "$FORM" 0.3 0 3 --layout "$OUT/RT_plant.txt" $O
      wait
      judge "G-RT, form $FORM, 96 cells at order 2, lam 0.3" "$OUT/rt_1.txt" "$OUT/rt_3.txt" "$OUT/rt_twin.txt" "$OUT/rt_pzt.txt" "$OUT/rt_ppt.txt"
      "$EX/hand9_rays_ref" "$FORM" 1 0 1 "$READ/E.txt" 8 8 16 12 --fold ;;
    points)
      for c in "A 6" "A 5" "B 5"; do
        set -- $c; L="$READ/$1.txt"; N=$(grep -v -E '^#|^shift' "$L" | tr -cd '.' | wc -c)
        d=$(node hand6_drive.mjs 1 "$N" 0 1 --form "$FORM" --wasm kernel_h9.wasm --layout "$L" --order "$2" --points)
        t=$("$EX/hand6_drive_ref" 1 "$N" 0 1 --form "$FORM" --layout "$L" --order "$2" --points 2> "$OUT/points_twin.txt" | sha256sum | cut -d' ' -f1)
        dig=$(echo "$d" | grep -o 'sha256=[0-9a-f]*' | cut -d= -f2); wb=$(echo "$d" | grep -o 'weight_bits=[0-9a-fx]*'); ct=$(echo "$d" | grep -o 'points_ext=[0-9]*')
        if [ "$dig" = "$t" ] && grep -q "$wb" "$OUT/points_twin.txt" && grep -q "$ct" "$OUT/points_twin.txt"; then say "places, $1 at order $2: $ct, $wb, sha256 ${dig:0:16}: driver and twin equal"; else say "places, $1 at order $2: DIFFER"; fi
      done
      for c in "E 8 8 16 12" "E1 6 6 12 10"; do
        set -- $c; L="$READ/$1.txt"
        d=$(node hand9_rays.mjs "$FORM" 1 0 1 --layout "$L" --order "$2" --inner "$3" --polar "$4" --panels "$5" --points)
        t=$("$EX/hand9_rays_ref" "$FORM" 1 0 1 "$L" "$2" "$3" "$4" "$5" --points 2> "$OUT/points_twin.txt" | sha256sum | cut -d' ' -f1)
        dig=$(echo "$d" | grep -o 'sha256=[0-9a-f]*' | cut -d= -f2); wb=$(echo "$d" | grep -o 'weight_bits=[0-9a-fx]*'); ct=$(echo "$d" | grep -o 'points=[0-9]*')
        if [ "$dig" = "$t" ] && grep -q "$wb" "$OUT/points_twin.txt" && grep -q "$ct" "$OUT/points_twin.txt"; then say "places, $1 at order $2: $ct, $wb, sha256 ${dig:0:16}: driver and twin equal"; else say "places, $1 at order $2: DIFFER"; fi
      done ;;
    *) echo "gates: zt rt points"; exit 2 ;;
  esac
done
[ "$fail" = 0 ] && echo "GATE GREEN" || { echo "GATE RED"; exit 1; }

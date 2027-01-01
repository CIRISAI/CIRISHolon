#!/usr/bin/env bash
# HAND-9's read under amendment 3 (conformance/unify/HAND9_AMEND3.md section 4 items 2, 4 and 10): light's five lines on the layouts A and
# B, the electron's three on E and E1 (the third, e1h, with the point's steps halved, is the referee's), the planted lines of P-Z3 and
# P-E, then the check that the lines are the list's, and the certified reader with its plants. A driver's line is made on the processor
# path (amendment 1), checkpointed unit by unit and resumed from its checkpoint; a line's numbers go to its file and only its count and
# seconds are shown. Run after every gate of gate_hand9_amend3.sh reads as wanted.
# usage: bash run_hand9_read.sh <directory of the built examples> <outdir> <main|np|npp|b34|half|e|e1|e1h|pz3|pe|reader> ...
# H9_FORM and H9_LAY (default 9 and conformance/unify/hand9_layout) take the same lines on another kept form's layouts
set -uo pipefail
cd "$(dirname "$0")"
EX="${1:?examples directory}"; OUT="${2:?outdir}"; shift 2
F="${H9_FORM:-9}"; LAY="${H9_LAY:-../../conformance/unify/hand9_layout}"; T="${H9_THREADS:-4}"
mkdir -p "$OUT"
fail=0
line() { # name, command ...
  local n="$1" f="$OUT/$1.txt"; shift
  if ! grep -q '^OK' "$f" 2>/dev/null; then
    local ck=(--checkpoint "$OUT/$n.ck"); [ "$n" = e1h ] && ck=()
    nice -n 2 "$@" "${ck[@]}" > "$f.tmp" 2> "$OUT/$n.err" && grep '^OK' "$f.tmp" > "$f" || { echo "$n: FAILED"; tail -n 2 "$OUT/$n.err"; fail=1; return 1; }
    rm -f "$f.tmp"
  fi
  echo "$n: done; $(grep -o -E '(points|points_ext|points_ball|secs)=[0-9.]*' "$f" | tr '\n' ' ')"
}
boxes() { grep -v -E '^#|^shift' "$1" | tr -cd '.' | wc -c; }
light() { local n="$1" L="$LAY/$2.txt" o="$3"; shift 3; line "$n" node hand6_drive.mjs 1 "$(boxes "$L")" 0 "$T" --form "$F" --wasm kernel_h9.wasm --layout "$L" --order "$o" "$@"; }
rays() { line "$1" node hand9_rays.mjs "$F" 1 0 "$T" --layout "$LAY/$2.txt" --order "$3" --inner "$4" --polar "$5" --panels "$6"; }
for w in "$@"; do
  case "$w" in
    main) light main A 6 ;;
    np) light np A 5 --no-ball ;;
    npp) light npp B 5 --no-ball ;;
    b34) light b34 A 6 --nr 36 --nc 36 --np 72 --no-ext ;;
    half) light half A 5 --hscale 0.5 ;;
    e) rays e E 8 8 16 12 ;;
    e1) rays e1 E1 6 6 12 10 ;;
    e1h) line e1h "$EX/hand9_rays_ref" "$F" 1 0 "$T" "$LAY/E1.txt" 6 6 12 10 --hscale 0.5 ;;
    pz3) light pz3 U 3 --no-ball ;;
    pe) rays pe RU 2 8 16 12 ;;
    reader)
      R="$EX/hand6_read"; L=("$OUT/main.txt" "$OUT/np.txt" "$OUT/npp.txt" "$OUT/b34.txt" "$OUT/half.txt")
      E3=("$OUT/e.txt" "$OUT/e1.txt" "$OUT/e1h.txt")
      # the lines are the list's, or no read is taken; P-L: N' in the place of N'' is refused
      if ! node gate_hand9_known.mjs lines "$LAY" "$F" "${L[@]}" "${E3[@]}" > "$OUT/READ_lines.txt"; then cat "$OUT/READ_lines.txt"; echo "the lines are not the list's: NO READ"; exit 1; fi
      cat "$OUT/READ_lines.txt"
      if node gate_hand9_known.mjs lines "$LAY" "$F" "${L[0]}" "${L[1]}" "${L[1]}" "${L[@]:3}" "${E3[@]}" > "$OUT/READ_plant_P-L.txt"; then echo "P-L: NOT CAUGHT"; fail=1; else echo "P-L: caught; $(grep -o "NOT THE LIST'S.*" "$OUT/READ_plant_P-L.txt" | head -n 1)"; fi
      node gate_hand9_known.mjs pair "${E3[@]}" > "$OUT/READ_electron.txt" || fail=1
      cat "$OUT/READ_electron.txt"
      if node gate_hand9_known.mjs pair "$OUT/e.txt" "$OUT/pe.txt" > "$OUT/READ_plant_pe.txt"; then echo "P-E: NOT CAUGHT"; fail=1; else echo "P-E: caught; $(cut -d: -f2- "$OUT/READ_plant_pe.txt")"; fi
      A=$(node gate_hand9_known.mjs args "${E3[@]}")
      plant() { # name, the words that convict, the reader's arguments
        local n="$1" w="$2"; shift 2; "$R" read "$@" > "$OUT/READ_plant_$n.txt" 2>&1
        if grep -q -E "$w" "$OUT/READ_plant_$n.txt"; then echo "$n: caught; $(grep -o -E "$w.*" "$OUT/READ_plant_$n.txt" | head -n 1 | cut -c1-60)"; else echo "$n: NOT CAUGHT"; fail=1; fi
      }
      plant P-Z2b 'b / 10 = 2\.0e-6: RED' "${L[@]}" --plant-zero-consts
      plant P-Z3 'b / 3 = 6\.667e-6: RED' "${L[0]}" "$OUT/pz3.txt" "${L[@]:2}"
      plant P-Z5c 'b / 30 = 6\.667e-7: RED' "${L[@]}" --plant-z5c
      plant P-Z9 'FIRES' "${L[@]}" --plant-p9
      "$R" read "${L[@]}" --plant-p6 > "$OUT/READ_plant_P-Z6.txt" 2>&1
      "$R" read "${L[@]}" $A > "$OUT/READ.txt" 2>&1 || fail=1
      node gate_hand9_known.mjs z6 "$OUT/READ.txt" "$OUT/READ_plant_P-Z6.txt" || fail=1
      cat "$OUT/READ.txt" ;;
    *) echo "lines: main np npp b34 half e e1 e1h pz3 pe; then reader"; exit 2 ;;
  esac
done
exit "$fail"

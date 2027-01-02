#!/usr/bin/env bash
# HAND-9 amendments 3 and 4 (conformance/unify/HAND9_AMEND3.md section 4, HAND9_AMEND4.md): the gates with their plants, one word each, every line kept in
# <outdir>. A gate must read green and a plant RED. No value of the carrier's integral is printed: the gate that takes one, on the
# test layout (test), prints verdicts and differences.
#   make            every layout made afresh by its generator and compared byte for byte
#   layout          G-ZT, G-RT, P-ZT, P-PT, the places of every layout of the read (gate_hand9_layout.sh)
#   k0              G-K0, P-K0 on the recorded sets (gate_hand9_k0.sh), then at G-Z1's 200 modes about the word's own nodes
#   k3              G-K3 with the electron's clause, P-K3
#   w               G-W0, G-W3, G-W6, G-W8, G-W9 with P-W5, P-W2, P-W10, P-W1, P-W8, at lam = 1
#   w1              G-W1's electron clause at f = 0, lam = 0, with P-W9a, P-W9b
#   w1_light        G-W1's light clause at f = 0, lam = 0, with P-W4
#   ka_light ka_electron   G-KA with P-KA, P-KAe
#   ka_light_more   G-KA's light lines on F0 at 0.90 and 0.86 against the record, and at 0.785402668 where the carrier's half-gap stands
#   ball            G-BALL on the cones, P-BALL
#   z1 z2 z4        G-Z1 (P-Z1, P-Z1b, P-Z1c); G-Z2 (i), (ii), (iv) (P-Z2a, P-Z2d, P-Z2c); G-Z4 (P-Z4)
#   z8i z8ii        G-Z8 (i), the two balls and the halved steps with it, and P-Z0; (ii) with P-Z8
#   test            on the test layout at lam = 1: G-Z5's scalar clause with P-Z5b; G-Z7 at this read's steps and at the stake's cap, with P-Z7, P-Z7b at both
#   beside          item 13's two carriers, forms 10 and 11: their masses against the certified kernel's with a plant, G-BALL's rule on their
#                   layouts, and G-ZT and G-RT on each (H9_LAY)
#   k0_pins         no gate of the texts: the referee's pins after k0 against those of the record's own source (d0e49452b), built on this machine
#                   with its examples in H9_RECORD_EX
# usage: bash gate_hand9_amend3.sh <directory of the built examples of holon-kernel-ref and holon-unify> <outdir> <gate> ...
set -uo pipefail
cd "$(dirname "$0")"
EX="${1:?examples directory}"; OUT="${2:?outdir}"; shift 2
LAY=../../conformance/unify/hand9_layout; REC=../../conformance/unify
mkdir -p "$OUT"
T="${H9_THREADS:-4}"; fail=0
# run <green|red> <name> <command ...>
run() {
  local want="$1" f="$OUT/$2.txt" rc=0 got; shift 2
  "$@" > "$f" 2> "$f.err" || rc=$?
  tail -n "${SHOW:-12}" "$f" | cut -c1-420
  if grep -q -w 'RED' "$f"; then got=red; elif grep -q -i -w 'green' "$f"; then got=green; else got="no verdict (exit $rc)"; fi
  [ -s "$f.err" ] || rm -f "$f.err"
  if [ "$got" = "$want" ]; then echo "  -> $(basename "$f" .txt): $([ "$want" = red ] && echo 'the plant is convicted' || echo green)"; else echo "  -> $(basename "$f" .txt): WANTED $want, GOT $got"; fail=1; fi
}
# line <name> <command ...>: a driver's line into <outdir>/<name>.txt, never shown; a file that holds its line already is kept
line() {
  local f="$OUT/$1.txt"; shift
  if grep -q '^OK' "$f" 2>/dev/null; then return 0; fi
  nice -n 2 "$@" > "$f.tmp" 2> "$f.err" && grep '^OK' "$f.tmp" > "$f" && rm -f "$f.tmp" "$f.err" || { echo "  -> $(basename "$f" .txt): the line FAILED"; fail=1; return 1; }
}
boxes() { grep -v -E '^#|^shift' "$1" | tr -cd '.' | wc -c; }
light() { # name form lam plants layout order more...
  local name="$1" form="$2" lam="$3" pl="$4" L="$LAY/$5.txt" n="$6"; shift 6
  line "$name" node hand6_drive.mjs "$lam" "$(boxes "$L")" "$pl" "$T" --form "$form" --wasm kernel_h9.wasm --layout "$L" --order "$n" "$@"
}
rays() { # name form lam plants layout order inner polar panels
  line "$1" node hand9_rays.mjs "$2" "$3" "$4" "$T" --layout "$LAY/$5.txt" --order "$6" --inner "$7" --polar "$8" --panels "$9"
}
C="$EX/hand6_checks"
for g in "$@"; do
  echo "== $g"
  case "$g" in
    make) run green make bash -c "bash $LAY/make_layouts.sh --check && echo GATE GREEN || echo GATE RED" ;;
    layout) run green layout bash gate_hand9_layout.sh "$EX" "$OUT/layout" 9 ;;
    beside)
      run green beside_masses bash -c "if node $LAY/beside.mjs kernel_h9.wasm; then echo GATE GREEN; else echo GATE RED; fi"
      for f in 10 11; do
        for c in "A 6" "A 5" "B 5"; do set -- $c; run green "beside_ball_${f}_$1_$2" node "$LAY/layout.mjs" cones "K$f" 1 "$LAY/f$f/$1.txt" "$2" 10; done
        run green "beside_layout_$f" env H9_LAY="$LAY/f$f" bash gate_hand9_layout.sh "$EX" "$OUT/layout_f$f" "$f"
      done ;;
    k0)
      SHOW=3 run green k0 bash -c "if bash gate_hand9_k0.sh '$EX'; then echo GATE GREEN; else echo GATE RED; fi"
      P=build/hand9_pins; F=""
      for w in 9 10 11; do for l in 0 0.25 1; do "$EX/hand9_pins" light "$w" "$l" 0 --spheres "$LAY/A.txt" > "$P/spheres_${w}_$l.txt" || fail=1; F="$F $P/spheres_${w}_$l.txt"; done; done
      SHOW=30 run green k0_spheres bash -c "sha256sum $F | sed 's|  .*/|  |'; if node gate_hand9_mass.mjs kernel_h9.wasm $F; then echo GATE GREEN; else echo GATE RED; fi" ;;
    k0_pins)
      export RX="${H9_RECORD_EX:?the examples built from the record source}" REC
      run green k0_pins bash -c 'P=build/hand9_pins; D=$(mktemp -d); one() { "$RX/hand9_pins" light "$1" "$2" $3 > "$D/$4" 2> /dev/null; if cmp -s "$D/$4" "$P/$4"; then echo "$4 the same, sha256 $(sha256sum < "$P/$4" | cut -c1-16)"; else echo "$4 NOT THE SAME"; fi; }; export -f one; export P D
        { for w in 9 10 11 3 5; do for l in 0 0.25 1; do echo "$w $l 0 pins_${w}_$l.txt"; done; done; echo "9 0.25 1 pins_9_0.25_pw2.txt"; } | xargs -P 4 -L 1 bash -c "one \$0 \$1 \$2 \$3" | sort > "$D/all"; cat "$D/all"; n=$(grep -c "the same," "$D/all"); rm -r "${D:?}"
        e=$(sha256sum < "$P/pins_h9e.json" | cut -d" " -f1); grep -q "$e" "$REC/hand9_runs/gk0_wasm.txt" && m=1 || m=0
        echo "$n of 16 light files byte for byte the record source'"'"'s on this machine; the electron'"'"'s file $([ $m = 1 ] && echo has || echo has NOT) the record'"'"'s sha256"; if [ "$n" = 16 ] && [ $m = 1 ]; then echo GATE GREEN; else echo GATE RED; fi' ;;
    k3) run green k3 bash -c "cd .. && '$EX/hand9_gates' gk3"; run red k3_pk3 bash -c "cd .. && '$EX/hand9_gates' gk3 --plant-pk3" ;;
    w) run green w "$EX/hand5_checks_forms" "$REC/hand5_runs" --form 9 1 ;;
    w1)
      rays w1 0 0 0 RZ 5 8 16 12; rays w1_pw9a 0 0 1 RZ 5 8 16 12; rays w1_pw9b 0 0 2 RZ 5 8 16 12
      run green w1_read node gate_hand9_known.mjs zero "$OUT/w1.txt"
      run red w1_pw9a_read node gate_hand9_known.mjs zero "$OUT/w1_pw9a.txt"; run red w1_pw9b_read node gate_hand9_known.mjs zero "$OUT/w1_pw9b.txt" ;;
    w1_light) run green w1_light bash -c "'$EX/hand5_checks_forms' '$REC/hand5_runs' --form 0 1 | grep -E 'G-W1 light|P-W4'; f='$OUT/w1_light.txt'; if grep -q 'G-W1 light.*: green' \"\$f\" && grep -q 'P-W4.*: convicted' \"\$f\"; then echo GATE GREEN; else echo GATE RED; fi" ;;
    ka_light_more)
      for l in 0.90 0.86; do light "ka_f0_$l" 0 "$l" 0 "F0_$l" 5; run green "ka_f0_${l}_read" node gate_hand9_known.mjs light "$REC/hand6_runs/read_ladder/l$l/main_p1.txt" "$OUT/ka_f0_$l.txt" --ball; done
      light ka_f0_gap 0 0.785402668 0 F0_0.785402668 5; run green ka_f0_gap_read node gate_hand9_known.mjs side "$OUT/ka_f0_gap.txt" ;;
    ka_light)
      light ka_f0 0 0.95 0 F0_0.95 5; light ka_f5 5 1 0 F5_1 5; light ka_pka 5 1 0 U 3
      run green ka_f0_read node gate_hand9_known.mjs light "$REC/hand6_runs/read_ladder/l0.95/main_p1.txt" "$OUT/ka_f0.txt" --ball
      run green ka_f5_read node gate_hand9_known.mjs light "$REC/hand8_runs/f5/main_p1.txt" "$OUT/ka_f5.txt"
      run red ka_pka_read node gate_hand9_known.mjs light "$REC/hand8_runs/f5/main_p1.txt" "$OUT/ka_pka.txt" ;;
    ka_electron)
      for f in 0 3 5; do rays "ka_e$f" "$f" 1 0 "RF$f" 8 8 16 12; run green "ka_e${f}_read" node gate_hand9_known.mjs electron "$OUT/ka_e$f.txt"; done
      rays ka_pkae 3 1 0 RU 2 8 16 12; run red ka_pkae_read node gate_hand9_known.mjs electron "$OUT/ka_pkae.txt" ;;
    ball)
      for c in "A 6" "A 5" "B 5"; do set -- $c; run green "ball_$1_$2" node "$LAY/layout.mjs" cones K9 1 "$LAY/$1.txt" "$2" 10; done
      run red ball_pball node "$LAY/layout.mjs" cones K9 1 "$LAY/PBALL.txt" 5 10 ;;
    z1)
      run green z1 "$C" gz1 1 --form 9 --layout "$LAY/A.txt"
      for p in onesided phi1 coef; do run red "z1_$p" "$C" gz1 1 --form 9 --layout "$LAY/A.txt" "--plant-$p"; done ;;
    z2)
      run green z2 "$C" gz2 1 --form 9; run red z2_pz2a "$C" gz2 1 --form 9 --plant-hball; run red z2_pz2d "$C" gz2 1 --form 9 --plant-shift
      run green z2iv "$C" gz2iv --form 9; run red z2iv_pz2c "$C" gz2iv --form 9 --plant-co ;;
    z4) run green z4 bash -c "cd ../.. && '$C' gz4 --form 9"; run red z4_pz4 bash -c "cd ../.. && '$C' gz4 --form 9 --plant-nf" ;;
    z8i)
      run green z8i_A "$C" gz8box 1 0.03849 6 5 --halved 5 --form 9 --layout "$LAY/A.txt"; run green z8i_B "$C" gz8box 1 0.03849 5 --form 9 --layout "$LAY/B.txt"
      run red z8i_pz0 "$C" gz8box 1 0.03849 2 --form 9 --layout "$LAY/A.txt" --drop ;;
    z8ii) run green z8ii "$C" gz8ii 1 --form 9; run red z8ii_pz8 "$C" gz8ii 0 1 --form 9 ;;
    test)
      B="--nr 24 --nc 24 --np 48"; N=$(boxes "$LAY/T.txt"); R="$EX/hand6_drive_ref"
      light test_forward 9 1 0 T 2 $B; light test_pz5b 9 1 8 T 2 $B; light test_pz7 9 1 32 T 2 --mirror $B; light test_pz7b 9 1 16 T 2 --mirror $B
      line test_reversed "$R" 1 "$N" 16 "$T" --form 9 --layout "$LAY/T.txt" --order 2 --mirror --mass-rev $B
      for c in "green z5_scalar forward" "red z5b_scalar pz5b"; do set -- $c; run "$1" "$2" bash -c "'$EX/hand6_read' gz5 '$OUT/test_$3.txt' | grep -o \"the scalar's .*\" | sed 's/^/G-Z5 on the test layout: /'"; done
      # the same lines at the stake's step cap, every step doubled (HAND9_AMEND4 section 3)
      light test2_forward 9 1 0 T 2 --hscale 2 $B; light test2_pz7 9 1 32 T 2 --mirror --hscale 2 $B; light test2_pz7b 9 1 16 T 2 --mirror --hscale 2 $B
      line test2_reversed "$R" 1 "$N" 16 "$T" --form 9 --layout "$LAY/T.txt" --order 2 --mirror --mass-rev --hscale 2 $B
      for c in "test z7" "test2 z7_stake_cap"; do set -- $c
        run green "$2" node gate_hand9_known.mjs z7 "$OUT/$1_forward.txt" "$OUT/$1_reversed.txt"
        for p in pz7 pz7b; do run red "$2_$p" node gate_hand9_known.mjs z7 "$OUT/$1_forward.txt" "$OUT/$1_$p.txt"; done
      done ;;
    *) echo "no gate $g"; exit 2 ;;
  esac
done
[ "$fail" = 0 ] && echo "ALL AS WANTED" || { echo "NOT ALL AS WANTED"; exit 1; }

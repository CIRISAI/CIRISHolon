#!/bin/sh
# PRICE-FORM-2's queue: cells one at a time through pf2_cell.sh (each its own scheduler job, the GPU lock released
# between cells), in the stake's order of work; a push after each group. A file STOP beside this script halts the queue
# between cells. usage: pf2_queue.sh <group ...>   groups: gold rowA cal arms12 rowB dirw rowC split
set -u
cd "$(dirname "$0")"
WT=$(git rev-parse --show-toplevel)
cell() { [ -e STOP ] && { echo "STOP file: halting before $*"; exit 9; }; ./pf2_cell.sh "$@" || { echo "cell $* failed rc $?"; exit 1; }; }
push() { (cd "$WT" && git push -q origin unify/price-form2-run && echo "pushed after $1"); }
for g in "$@"; do
  case $g in
    gold)
      export PF2_DIR=$WT/conformance/unify/price_form2/gates/gold
      for k in 2 3 4; do cell Pgold level_L$k $k level; done
      cell Pgold rule2_L2 9,5,0.5,5,9,5,6,0
      cell Pgold rule2_L3 12,6,0.25,6,12,6,6,0
      cell Pgold rule2_L4 15,6,0.25,6,15,6,6,0
      cell Pgold arm_FP_coarse 9,5,0.25,6,15,6,6,0
      cell Pgold arm_FP_refined 9,5,0.125,8,15,8,6,0
      cell Pgold arm_FPdir_ng8 12,8,0.25,6,12,6,6,0
      unset PF2_DIR;;
    rowA) cell P A9 9,6,0.25,6,9,6,6,0;;
    cal)
      for m in 9 12 15 18 21; do cell P A$m $m,6,0.25,6,$m,6,6,0 cal; cell P B$m $m,8,0.25,12,$m,8,5,1 cal; done
      for m in 12 15 18 21; do cell P C$m $m,10,0.125,10,$m,10,5,2 cal; done
      for m in 12 15 18; do cell P As$m $m,6,0.25,6,$m,6,5,0 cal; done
      cell P IN025_8 12,6,0.25,8,12,6,5,0 cal; cell P IN025_12 12,6,0.25,12,12,6,5,0 cal; cell P IN025_16 12,6,0.25,16,12,6,5,0 cal
      cell P IN0125_6 12,6,0.125,6,12,6,5,0 cal; cell P IN0125_10 12,6,0.125,10,12,6,5,0 cal
      for m in 12 15 18; do cell P DIR8_$m $m,8,0.25,6,$m,6,5,0 cal; cell P W8_$m $m,6,0.25,6,$m,8,5,0 cal; done
      for m in 15 18; do cell P DIR10_$m $m,10,0.25,6,$m,6,5,0 cal; cell P W10_$m $m,6,0.25,6,$m,10,5,0 cal; done;;
    arms12)
      cell P As12 12,6,0.25,6,12,6,5,0
      for f in 1 2 3; do cell P ST$((1 << f)) 12,6,0.25,6,12,6,5,$f; done
      cell P IN025_8 12,6,0.25,8,12,6,5,0; cell P IN025_12 12,6,0.25,12,12,6,5,0; cell P IN025_16 12,6,0.25,16,12,6,5,0
      cell P IN0125_6 12,6,0.125,6,12,6,5,0; cell P IN0125_10 12,6,0.125,10,12,6,5,0
      for k in 3 4; do cell P CORE1_$k 12,6,0.125,10,12,6,$k,0; done
      for k in 3 4 5; do cell P CORE4_$k 12,6,0.125,10,12,6,$k,2; cell P CORE4b_$k 12,6,0.25,16,12,6,$k,2; done;;
    rowB) for m in 9 12 15 18 21; do cell P B$m $m,8,0.25,12,$m,8,5,1; done;;
    dirw)
      for m in 15 18; do cell P As$m $m,6,0.25,6,$m,6,5,0; done
      for m in 12 15 18; do cell P DIR8_$m $m,8,0.25,6,$m,6,5,0; cell P W8_$m $m,6,0.25,6,$m,8,5,0; done
      for m in 15 18; do cell P DIR10_$m $m,10,0.25,6,$m,6,5,0; cell P W10_$m $m,6,0.25,6,$m,10,5,0; done;;
    rowC) for m in 12 15 18 21; do cell P C$m $m,10,0.125,10,$m,10,5,2; done;;
    split) cell P SPLIT18_15 18,6,0.25,6,15,6,5,0; cell P SPLIT15_18 15,6,0.25,6,18,6,5,0;;
    ctl_*)
      w=${g#ctl_}
      for m in 9 12 15 18 21; do cell $w A$m $m,6,0.25,6,$m,6,6,0; done; push "$w rowA"
      for m in 9 12 15 18 21; do cell $w B$m $m,8,0.25,12,$m,8,5,1; done; push "$w rowB"
      for m in 15 18; do cell $w C$m $m,10,0.125,10,$m,10,5,2; done
      cell $w As12 12,6,0.25,6,12,6,5,0
      for k in 3 4 5; do cell $w CORE4_$k 12,6,0.125,10,12,6,$k,2; done
      for f in 1 2 3; do cell $w ST$((1 << f)) 12,6,0.25,6,12,6,5,$f; done;;
    *) echo "unknown group $g"; exit 2;;
  esac
  push "$g"
done
echo "queue done: $*"

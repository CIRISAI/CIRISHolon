#!/bin/sh
cd "$(dirname "$0")"
T1=$(awk 'BEGIN{printf "%.17g", log(1.5707963267948966)}')
for m in 0.2 0.05; do
  T0=$(awk -v m=$m 'BEGIN{printf "%.17g", log(1e-8*m)}')
  NS=$(awk -v a=$T0 -v b=$T1 'BEGIN{x=b-a; n=int(x); if(n<x)n++; print n}')
  for mode in 2 3; do
    if [ $m = 0.2 ]; then if [ $mode = 2 ]; then EX=0.8783915161335; else EX=1.0558987130376; fi
    else if [ $mode = 2 ]; then EX=0.97864655342; else EX=1.64208434922; fi; fi
    for D in 0 1 2 3; do
      ./l1gpu $mode 1 1 $m 0 0 $T0 $T1 $NS $D 2>/dev/null | awk -v m=$m -v mode=$mode -v D=$D -v ex=$EX 'NR==1{v=$2/(2*3.14159265358979323846)^3; printf "m=%s I_%d D=%d value=%.13f exact=%s err=%.3e\n", m, mode-1, D, v, ex, v-ex}'
    done
  done
done

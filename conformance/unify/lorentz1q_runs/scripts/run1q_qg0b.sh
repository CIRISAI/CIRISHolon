#!/bin/bash
# QG0b: test functions against exact integrals. usage: run1q_qg0b.sh <rundir> [plant coefficient on I_2]
S=${L1Q_WORK:?set L1Q_WORK to the directory holding run1q/, lane1q/, gpu-l1/, gpu-l1v/, tgt-fast/ and a checkout as wt-1q/}
R=${1:-$S/run1q}; PL=${2:-0}
for k in 0 1 2 3 4 5 6 7 8 9; do for md in 2 3; do
  ex=$(grep "LG7 mind 3 k $k m .* mode $md " $S/l1_gates_ref.txt | grep -o 'exact [^ ]*' | cut -d' ' -f2)
  for s in S1 S2; do f=$R/T${md}_k${k}_$s.txt; [ -s $f ] || { echo "MISSING $f"; continue; }
    v=$(grep -o 'value=[^ ]*' $f | cut -d= -f2)
    awk -v v=$v -v e=$ex -v k=$k -v md=$md -v s=$s -v pl=$PL 'BEGIN{m=0.2/2^k; if(md==3) v+=pl*log(1/m); d=v-e; if(d<0)d=-d; printf "k%d mode%d %s computed=%.12f exact=%.12f err=%.3e %s\n",k,md,s,v,e,d,(d<=1e-6?"ok":"OVER")}'
  done; done; done

#!/bin/bash
# QG0: run pieces at k=0..3, S1, against the stored records. usage: run1q_qg0.sh <rundir>
S=${L1Q_WORK:?set L1Q_WORK to the directory holding run1q/, lane1q/, gpu-l1/, gpu-l1v/, tgt-fast/ and a checkout as wt-1q/}
R=${1:-$S/run1q}; U=$S/wt-1q/conformance/unify; worst=0; n=0
val(){ grep -o 'value=[^ ]*' "$1" | head -1 | cut -d= -f2; }
mus=(0.2 0.1 0.05 0.025)
for k in 0 1 2 3; do m=${mus[$k]}
  for p in A B0 B1 B2; do
    for arm in C P; do
      f=$R/${p}_${arm}_k${k}_S1.txt; [ -s $f ] || { echo "MISSING $f"; continue; }
      if [ $arm = P ]; then st=$(val $U/lorentz1p_runs/${p}_eight_mu${m}_t3e-6.txt)
      elif [ $p = A ] && [ $k = 3 ]; then st=0.17846153937
      else st=$(val $U/lorentz1_runs/${p}_mu${m}_rho1_t5.txt); fi
      v=$(val $f)
      awk -v v=$v -v s=$st -v n="$p $arm k$k" 'BEGIN{d=v-s; if(d<0)d=-d; printf "%-10s run=%.12f stored=%.12f diff=%.3e %s\n", n, v, s, d, (d<=1e-6?"ok":"OVER")}'
    done
  done
done

#!/bin/bash
# QG1b: the uniform grid on the GPU for each piece at k=5..9 (Amendment 2). Reads each piece's lane line.
S=${L1Q_WORK:?set L1Q_WORK to the directory holding run1q/, lane1q/, gpu-l1/, gpu-l1v/, tgt-fast/ and a checkout as wt-1q/}
R=$S/run1q; O=$S/lane1q; G=$S/gpu-l1/l1gpu
kv(){ echo "$1" | grep -o "$2=[^ ]*" | head -1 | cut -d= -f2; }
tot(){ "$@" | grep '^total' ; }
# lane <piece> <arm> <k> <D>  -> writes value file, echoes value
lane(){ p=$1; arm=$2; k=$3; D=$4; out=$O/${p}_${arm}_k${k}_D$D.txt
  [ -s $out ] && { cat $out; return; }
  f=$R/${p}_${arm}_k${k}_S1.txt
  until grep -q '^lane' $f 2>/dev/null; do sleep 20; done
  L=$(grep '^lane' $f); im=$(kv "$L" images); z=$(kv "$L" z); t0=$(kv "$L" t0); t1=$(kv "$L" t1); ns=$(kv "$L" nslab)
  if [ $p = A ]; then
    T=$(tot $G 1 $im $z 0 0 0 $t0 $t1 $ns $D)
    v=$(echo "$T" | awk -v z=$z 'BEGIN{pi=atan2(0,-1)}{printf "%.15e", -$2/(8*pi^3)/(z-1)}')
  else
    j=${p#B}; pj=$(echo "$L" | grep -o 'p_j=+-[^ ]*' | cut -d- -f2-); vj=$(kv "$L" v_j)
    case $j in 0) P="$pj 0 0"; M="-$pj 0 0";; 1) P="0 $pj 0"; M="0 -$pj 0";; 2) P="0 0 $pj"; M="0 0 -$pj";; esac
    TP=$(tot $G 0 $im $z $P $t0 $t1 $ns $D); TM=$(tot $G 0 $im $z $M $t0 $t1 $ns $D)
    v=$(echo "$TP $TM" | awk -v j=$j -v vj=$vj 'BEGIN{pi=atan2(0,-1)}{c=5+2*j; printf "%.15e", -($c-$(c+9))*0.5/vj/(8*pi^3)}')
  fi
  echo $v > $out; echo $v; }
near(){ awk -v a=$1 -v b=$2 'BEGIN{d=a-b; if(d<0)d=-d; exit !(d<=2.5e-7)}'; }
for k in 9 5; do for arm in C P; do for p in A B0 B1 B2; do
  prev=$(lane $p $arm $k 2); res=none
  for D in 3 4 5; do cur=$(lane $p $arm $k $D); if near $cur $prev; then res=$D; break; fi; prev=$cur; done
  echo "$p $arm k$k resolved=$res value=$cur" | tee -a $O/resolved.txt
done; done; done
for k in 8 7 6; do for arm in C P; do
  echo "A $arm k$k D3 value=$(lane A $arm $k 3)" | tee -a $O/fixed.txt
  for p in B0 B1 B2; do echo "$p $arm k$k D4 value=$(lane $p $arm $k 4)" | tee -a $O/fixed.txt; done
done; done
touch $O/DONE

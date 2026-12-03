#!/bin/bash
# Amendment 4: G with the contraction rule, V at the resolved depth, the lane's test functions at the staked m.
S=${L1Q_WORK:?set L1Q_WORK to the directory holding run1q/, lane1q/, gpu-l1/, gpu-l1v/, tgt-fast/ and a checkout as wt-1q/}
R=$S/run1q; O=$S/lane1q
kv(){ echo "$1" | grep -o "$2=[^ ]*" | head -1 | cut -d= -f2; }
tot(){ "$@" 2>/dev/null | grep '^total' ; }
# lane <piece> <arm> <k> <D> [V]
lane(){ p=$1; arm=$2; k=$3; D=$4; tag=${5:-}; G=$S/gpu-l1/l1gpu; [ -n "$tag" ] && G=$S/gpu-l1v/l1gpu
  out=$O/${p}_${arm}_k${k}_${tag}D$D.txt; [ -s $out ] && { cat $out; return; }
  L=$(grep '^lane' $R/${p}_${arm}_k${k}_S1.txt); im=$(kv "$L" images); z=$(kv "$L" z); t0=$(kv "$L" t0); t1=$(kv "$L" t1); ns=$(kv "$L" nslab)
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
res(){ awk -v a=$1 -v b=$2 -v c=$3 'BEGIN{d1=a-b; if(d1<0)d1=-d1; d2=b-c; if(d2<0)d2=-d2; exit !((d1<=2.5e-7 && d1<=0.5*d2) || (d1<=6.25e-8 && d2<=6.25e-8))}'; }
: > $O/resolved2.txt
for k in 9 8 7 6 5; do for arm in C P; do for p in A B0 B1 B2; do
  v1=$(lane $p $arm $k 1); v2=$(lane $p $arm $k 2); r=none
  for D in 3 4 5; do v3=$(lane $p $arm $k $D); if res $v3 $v2 $v1; then r=$D; break; fi; v1=$v2; v2=$v3; done
  vv=none; [ $r != none ] && vv=$(lane $p $arm $k $r V)
  echo "$p $arm k$k resolved=$r G=$v3 V=$vv" | tee -a $O/resolved2.txt
done; done; done
# the lane's test functions at each staked m, at every depth a piece of that k is taken
T1=$(awk 'BEGIN{printf "%.17g", log(1.5707963267948966)}'); : > $O/lanetest.txt
for k in 5 6 7 8 9; do m=$(python3 -c "print(repr(0.2/2**$k))"); T0=$(awk -v m=$m 'BEGIN{printf "%.17g", log(1e-8*m)}')
  NS=$(awk -v a=$T0 -v b=$T1 'BEGIN{x=b-a; n=int(x); if(n<x)n++; print n}')
  for D in $(grep " k$k " $O/resolved2.txt | grep -o 'resolved=[0-9]' | cut -d= -f2 | sort -u); do for mode in 2 3; do
    ex=$(grep "LG7 mind 3 k $k m .* mode $mode " $S/l1_gates_ref.txt | grep -o 'exact [^ ]*' | cut -d' ' -f2)
    $S/gpu-l1/l1gpu $mode 1 1 $m 0 0 $T0 $T1 $NS $D 2>/dev/null | awk -v m=$m -v k=$k -v mode=$mode -v D=$D -v ex=$ex 'NR==1{pi=atan2(0,-1); v=$2/(2*pi)^3; e=v-ex; if(e<0)e=-e; bar=1e-6*0.8*m; printf "k%d I_%d D=%d value=%.13f exact=%s err=%.3e bar=%.3e %s\n", k, mode-1, D, v, ex, e, bar, (e<=bar?"ok":"OVER")}' | tee -a $O/lanetest.txt
  done; done; done
touch $O/DONE2

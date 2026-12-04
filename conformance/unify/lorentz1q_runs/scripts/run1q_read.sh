#!/bin/bash
# Amendment 4: QG1, QG1b, QG1c, QG0b's addition, QP5, and the reading at S1 with S2p, G, V as alternates.
S=${L1Q_WORK:?set L1Q_WORK to the directory holding run1q/, lane1q/, gpu-l1/, gpu-l1v/, tgt-fast/ and a checkout as wt-1q/}
R=$S/run1q; O=$S/lane1q; T=$S/tgt-fast/release/examples/lorentz1q; W=$S/read1q; mkdir -p $W
val(){ grep -o 'value=[^ ]*' "$1" | head -1 | cut -d= -f2; }
mu(){ python3 -c "print(repr(0.2/2**$1))"; }
gv(){ grep "^$1 $2 k$3 " $O/resolved2.txt | grep -o "$4=[^ ]*" | cut -d= -f2; }   # piece arm k G|V|resolved
cmp1(){ awk -v a=$1 -v b=$2 -v n="$3" 'BEGIN{d=a-b; if(d<0)d=-d; printf "%-14s %.13f %.13f diff=%.3e %s\n", n,a,b,d,(d<=1e-6?"ok":"OVER")}'; }
for g in QG1:S2p QG1b:G QG1c:V; do name=${g%%:*}; set=${g##*:}; echo "== $name ($set)"
  for arm in C P; do for k in 5 6 7 8 9; do for p in A B0 B1 B2; do
    s1=$(val $R/${p}_${arm}_k${k}_S1.txt)
    case $set in S2p) cmp1 $s1 $(val $R/${p}_${arm}_k${k}_S2p.txt) "$p $arm k$k";;
      G) cmp1 $s1 $(gv $p $arm $k G) "$p $arm k$k D$(gv $p $arm $k resolved)";;
      V) cmp1 $(gv $p $arm $k G) $(gv $p $arm $k V) "$p $arm k$k";; esac
  done; done; done > $W/$name.txt
  echo "$(grep -c ' ok$' $W/$name.txt) ok, $(grep -vc ' ok$' $W/$name.txt) not; worst: $(sort -t= -k2 -g $W/$name.txt | tail -1)"
done
echo "== QG0b addition (test functions at B_j's tolerance)"
for k in 5 6 7 8 9; do for md in 2 3; do ex=$(grep "LG7 mind 3 k $k m .* mode $md " $S/l1_gates_ref.txt | grep -o 'exact [^ ]*' | cut -d' ' -f2)
  awk -v v=$(val $R/TB${md}_k${k}.txt) -v e=$ex -v k=$k -v md=$md 'BEGIN{m=0.2/2^k; d=v-e; if(d<0)d=-d; b=1e-6*0.8*m; printf "k%d I_%d err=%.3e bar=%.3e %s\n",k,md-1,d,b,(d<=b?"ok":"OVER")}'; done; done
echo "== QP5"; s1=$(val $R/B0_C_k9_S1.txt); for D in 0 1 2 3 4; do f=$O/B0_C_k9_D$D.txt; [ -s $f ] && cmp1 $(cat $f) $s1 "B0 C k9 D$D"; done
echo "== reading"
for arm in C P; do for j in 0 1 2; do
  for set in S1 S2p G V; do : > $W/${arm}_$j.$set
    for k in 5 6 7 8 9; do case $set in
      S1|S2p) echo "$(mu $k) $(val $R/A_${arm}_k${k}_$set.txt) $(val $R/B${j}_${arm}_k${k}_$set.txt)";;
      *) echo "$(mu $k) $(gv A $arm $k $set) $(gv B$j $arm $k $set)";; esac >> $W/${arm}_$j.$set; done; done
  echo "-- arm $arm axis $j"
  for set in S2p G V; do $T WIN alt:$W/${arm}_$j.$set < $W/${arm}_$j.S1 | tail -1 | sed "s/^/alt $set: /"; done
  $T WIN alt:$W/${arm}_$j.S2p < $W/${arm}_$j.S1 | sed -n 2,3p
done; done

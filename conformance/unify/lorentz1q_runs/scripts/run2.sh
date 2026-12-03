#!/bin/bash
# Amendment 4: S2p (frozen S2 settings, product-form phase), and the test functions at B_j's tolerance.
S=${L1Q_WORK:?set L1Q_WORK to the directory holding run1q/, lane1q/, gpu-l1/, gpu-l1v/, tgt-fast/ and a checkout as wt-1q/}
L=$S/tgt-fast/release/examples/l1piece; O=$S/run1q; export LORENTZ3_THREADS=14
mu(){ python3 -c "print(repr(0.2/2**$1))"; }
one(){ f=$O/$1.txt; shift; [ -s $f ] && return; timeout 1800 nice -n 10 $L "$@" > $f.tmp 2>&1; rc=$?
  if [ $rc = 0 ]; then mv $f.tmp $f; else echo "UNFINISHED rc=$rc after 1800 s: $*" > $f; rm -f $f.tmp; fi; }
for k in 5 6 7 8 9; do m=$(mu $k); tb=$(python3 -c "print(repr(3e-6*0.8*$m))"); for md in 2 3; do one TB${md}_k${k} T $md $m $tb 1e-8 1; done; done
export L1PIECE_PHASE=product
for k in 9 8 7 6 5; do m=$(mu $k); for a in "C 1" "P 4"; do set -- $a; arm=$1; im=$2
  one A_${arm}_k${k}_S2p A $m $im 3e-7 1e-10 1
  for j in 0 1 2; do one B${j}_${arm}_k${k}_S2p B $j $m $im 3e-7 1e-10 1; done
done; done
touch $O/DONE2

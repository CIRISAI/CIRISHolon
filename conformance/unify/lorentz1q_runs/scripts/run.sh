#!/bin/bash
# LORENTZ-1Q on the L1 referee: mind = 1 (amendment 1). S1: tol 3e-6 rmin 1e-8 mu; S2: tol 3e-7 rmin 1e-10 mu.
L=$S/tgt-fast/release/examples/l1piece; O=$S/run1q; export LORENTZ3_THREADS=14
mu(){ python3 -c "print(repr(0.2/2**$1))"; }
one(){ f=$O/$1.txt; shift; [ -s $f ] && grep -q seconds $f && return; nice -n 10 $L "$@" > $f 2>&1; }
piece(){ k=$1; arm=$2; im=$3; s=$4; tol=$5; rf=$6; m=$(mu $k)
  one A_${arm}_k${k}_$s A $m $im $tol $rf 1
  for j in 0 1 2; do one B${j}_${arm}_k${k}_$s B $j $m $im $tol $rf 1; done; }
# QG0b first: the test functions at every regulator, both settings
for k in 0 1 2 3 4 5 6 7 8 9; do m=$(mu $k); for md in 2 3; do one T${md}_k${k}_S1 T $md $m 3e-6 1e-8 1; one T${md}_k${k}_S2 T $md $m 3e-7 1e-10 1; done; done
# QG0: the stored regulators at S1
for k in 0 1 2 3; do piece $k C 1 S1 3e-6 1e-8; piece $k P 4 S1 3e-6 1e-8; done
# the run
for k in 9 8 7 6 5 4; do piece $k C 1 S1 3e-6 1e-8; piece $k P 4 S1 3e-6 1e-8; done
for k in 9 8 7 6 5; do piece $k C 1 S2 3e-7 1e-10; piece $k P 4 S2 3e-7 1e-10; done
touch $O/DONE

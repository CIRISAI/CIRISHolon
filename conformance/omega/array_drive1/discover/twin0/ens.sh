#!/bin/bash
for arm in c0 s n w f; do for seed in $(seq 1 40); do array-medium1-twin $arm 0.05 0.001 1.1 3000 1.0 200 $seed 1e-6 1e-3 1e-1 | awk -v a=$arm -v s=$seed 'NR>1{print a, s, $1, $3, $4, $5}'; done; done > ens.txt

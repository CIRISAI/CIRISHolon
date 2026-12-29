#!/bin/bash
# go_tie.sh [N]: ice VI and ice VII set beside each other by their free energies at 300 K, N processes at a time (all cores).
# Four spread walks at 2.3 GPa give the gaps; the crystals are cooled to rest between walls held there; every way their waters
# can move is counted (rest/*.sum.json); twenty walks between the same walls add what the count leaves out (held/).
cd "$(dirname "$0")"; export OPENBLAS_NUM_THREADS=1; N=${1:-$(nproc)}; NP=${NUMPY:-python3}
bash go.sh lists/ices60.txt ices $N || exit 1
[ "$(ls ices/*_300_2.3_*.json | wc -l)" = 4 ] || { echo "a walk is missing"; exit 1; }
mkdir -p rest held; python3 tie.py || exit 1
each() { nice -n 5 bash -c "$1" >> tie.log 2>&1 || echo "failed: $1"; }
export -f each
tr '\n' '\0' < tie1.txt | xargs -0 -P $N -I{} bash -c 'each "{}"'; echo "rests done"
cat tie3.txt tie2.txt | tr '\n' '\0' | xargs -0 -P $N -I{} bash -c 'each "{}"'; echo "walks and counts done"
for t in vii_1 vii_2 vi_1 vi_2; do node count.mjs sum rest/$t.json 8 300 >> tie.log 2>&1 && $NP count_sum.py rest/$t.json 75,150,225,300 >> tie.log 2>&1 || echo "failed: the sum of $t"; done
echo "tie done"

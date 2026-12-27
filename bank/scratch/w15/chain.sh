#!/bin/bash
# one slot: whichever of this line's two jobs comes first takes each stage, and a stage is taken once.
#   the long one: the second half of the 600 pairs; the lines into the tree's folder, the rule, the table; the arms
#     on the kept frames; the copies; the whole gate three times; the referee again
#   the planted faults
#   on trial, CCSD(T)'s share of the inner part on two more pairs in the triple space
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel
E=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/electrons
F=/tmp/claude-0/s/584917408965/scratchpad/tmp/walk7/out
export PATH=/tmp/claude-0/s/584917408965/scratchpad/bin:$PATH
if mkdir $W/logs/long.taken 2>/dev/null; then
  echo "== pairs 2/2 $(date -u +%H:%M:%S)"
  node $K/run4i.mjs pairs 2/2 --places $W/places/liquid600.json --runs $W/runs > $W/logs/pairs_2of2.log 2>&1
  echo "PAIRS 2/2 DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/pairs_2of2.log)"
  echo "== the lines into the tree, the rule, the table $(date -u +%H:%M:%S)"
  bash $W/final.sh tree > $W/logs/final_tree.log 2>&1
  echo "TREE DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/final_tree.log | cut -c1-120)"
  echo "== arms on the frames $(date -u +%H:%M:%S)"
  cd $W/copy && node $W/copy/arms.mjs $W/copy/arms_frames.jsonl $E/box_zero.json:zero $E/box_hi.json:hi \
    $F/fr_q7_1.json:slab1 $F/fr_q7_2.json:slab2 $F/fr_q7_3.json:slab3 $F/fr_q7_4.json:slab4 \
    $F/fr_q7_5.json:slab5 $F/fr_q7_6.json:slab6 $F/fr_q7_7.json:slab7 $F/fr_q7_8.json:slab8 > $W/logs/arms.log 2>&1
  echo "ARMS DONE $(date -u +%H:%M:%S) $(wc -l < $W/copy/arms_frames.jsonl) frames"
  echo "== the copies $(date -u +%H:%M:%S)"
  bash $W/final.sh copies > $W/logs/final_copies.log 2>&1
  echo "COPIES DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/final_copies.log | cut -c1-120)"
  echo "== the whole gate, three times $(date -u +%H:%M:%S)"
  for x in a b c; do
    cd $K && node gate4i.mjs --parts --workers 1 > $W/logs/gate_$x.log 2>&1
    echo "GATE $x DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/gate_$x.log)"
  done
  echo "== the referee again $(date -u +%H:%M:%S)"
  for t in kernel4l_ref kernel4w_ref kernel4n_ref kernel4h_ref; do
    echo "-- $t $(date -u +%H:%M:%S)"
    $W/cargo.sh test --release -j 2 -p holon-kernel-ref --test $t -- --test-threads 1 pins 2>&1 \
      | grep -E "^test |test result|panicked|another|^error" | tail -20
  done
  echo OLDER DONE $(date -u +%H:%M:%S)
  $W/cargo.sh build --release -j 2 -p holon-kernel-ref --example pin4i 2>&1 | grep -E "^error|Finished" | tail -3
  /tmp/claude-0/s/584917408965/scratchpad/target_b_w15/release/examples/pin4i > /dev/null
  (cd $K && sha256sum -c --quiet pins4i.sha256 && echo "pins4i.sha256 holds after pin4i")
  $W/cargo.sh test --release -j 2 -p holon-kernel-ref --test kernel4i_ref -- --nocapture --test-threads 1 2>&1 \
    | grep -E "^test |test result|numbers|off|panicked|another" | tail -30
  echo REFEREE DONE $(date -u +%H:%M:%S)
else echo "the long stage is the other job's"; fi
if mkdir $W/logs/plants.taken 2>/dev/null; then
  echo "== plants $(date -u +%H:%M:%S)"
  cd $K && node plants4i.mjs > $W/logs/plants.log 2>&1
  echo "PLANTS DONE $(date -u +%H:%M:%S) $(tail -1 $W/logs/plants.log)"
else echo "the plants are the other job's"; fi
if mkdir $W/logs/higher.taken 2>/dev/null; then
  echo "== higher $(date -u +%H:%M:%S)"
  cd $W/higher && OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MKL_NUM_THREADS=1 \
    /tmp/claude-0/s/584917408965/scratchpad/tmp/next/basis/venv/bin/python -B $E/higher.py ws 3 >> $W/higher/higher.log 2>&1
  echo "HIGHER DONE $(date -u +%H:%M:%S) $(tail -1 $W/higher/higher.log)"
else echo "the trial's pairs are the other job's"; fi
echo "CHAIN DONE $(date -u +%H:%M:%S)"

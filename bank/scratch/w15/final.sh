#!/bin/bash
# once the 600 lines stand: the lines into the tree's folder, the rule, the table; then the copies, on trial
# usage: final.sh tree | copies
W=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/w15
K=/tmp/claude-0/s/584917408965/scratchpad/wt/b_w15/engine/kernel
set -e
case "$1" in
tree)
  cd $K
  node run4i.mjs gather --places $W/places/liquid600.json --runs $W/runs
  # the folder comes into the tree whole, by one move
  if [ ! -d $K/s4i_runs ]; then
    mkdir -p $K/s4i_runs.new
    cp $W/runs/pairs_liquid.jsonl $W/runs/pairs_1of1.jsonl $W/runs/water_1of1.jsonl $W/runs/twins.json $K/s4i_runs.new/
    mv -T $K/s4i_runs.new $K/s4i_runs
  else
    cp $W/runs/pairs_liquid.jsonl $W/runs/pairs_1of1.jsonl $W/runs/water_1of1.jsonl $W/runs/twins.json $K/s4i_runs/
  fi
  node run4i.mjs rule --out $K/s4i_runs/rule.json > $W/logs/rule.txt 2>&1 || true
  tail -30 $W/logs/rule.txt
  node run4i.mjs read > $W/logs/read.txt 2>&1 || true
  cat $W/logs/read.txt
  ;;
copies)
  cd $K
  node run4i.mjs rows --map map5s.json --rule $K/s4i_runs/rule.json --out $W/copy/words.json | tail -1
  cd $W/copy
  W15_RUNS=$K/s4i_runs node law.mjs $W/copy/words.json $W/copy/out --plant | tail -1
  W15_RUNS=$K/s4i_runs node law.mjs $W/copy/words.json $W/copy/out > $W/logs/law.txt 2>&1 || true
  cat $W/logs/law.txt
  cd $W/liquid && node liquid.mjs $K/s4i_runs/rule.json $W/liquid/out.json > $W/logs/liquid.txt 2>&1 || true
  cat $W/logs/liquid.txt
  cd $W/copy && node arms.mjs --read $W/copy/arms_frames.jsonl $W/copy/arms_read.json > $W/logs/arms_read.txt 2>&1 || true
  cat $W/logs/arms_read.txt
  python3 $W/try/far.py $K/s4i_runs/pairs_liquid.jsonl > $W/logs/far.txt 2>&1 || true
  cat $W/logs/far.txt
  python3 $W/try/shells.py $K/s4i_runs/pairs_liquid.jsonl $K/s4i_runs/twins.json > $W/logs/shells.txt 2>&1 || true
  cat $W/logs/shells.txt
  python3 $W/try/fi8.py $W/liquid/out.json $W/copy/arms_read.json > $W/logs/fi8.txt 2>&1 || true
  cat $W/logs/fi8.txt
  ;;
esac

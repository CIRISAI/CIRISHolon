#!/bin/bash
# Scratch: the slider walk over several seeds, three at a time.  bash walks.sh <cells> <seconds> <seed>...
n=$1; secs=$2; shift 2
mkdir -p out
run() { node t_walk.mjs $n $secs $1 > out/walk${n}_$1.txt 2>&1; }
while [ $# -gt 0 ]; do
  for s in $1 $2 $3; do [ -n "$s" ] && run $s & done; wait
  shift; [ $# -gt 0 ] && shift; [ $# -gt 0 ] && shift
done

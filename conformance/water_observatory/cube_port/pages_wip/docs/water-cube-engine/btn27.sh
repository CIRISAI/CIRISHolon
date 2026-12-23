#!/bin/bash
# Scratch: the page's buttons through the controls at 27 cells a side, three at a time.
mkdir -p out
run() { node t_buttons.mjs $1 27 150 > out/btn27_$1.txt 2>&1; }
for trio in "boil freeze ice7" "ice6 sc triple" "thaw slosh liquid"; do for b in $trio; do run $b & done; wait; done
echo done > out/btn27.done

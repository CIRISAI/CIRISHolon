#!/bin/bash
# Scratch: after the 27-cubed buttons, the checks owed after the controls' edits: slice against cube, the slider walks
# (condensing lid, then steam let out), the buttons at 15 cells.
while [ ! -f out/btn27.done ]; do sleep 5; done
node t_3v2.mjs 27 300 > out/t3v2_27.txt 2>&1
bash walks.sh 9 3000 1 2 3 4 5 6 7 8
for s in 1 2 3 4 5 6 7 8; do mv out/walk9_$s.txt out/walk9_lid_$s.txt; done
run() { REFLUX=0 node t_walk.mjs 9 3000 $1 > out/walk9_open_$1.txt 2>&1; }
for trio in "1 2 3" "4 5 6" "7 8"; do for s in $trio; do run $s & done; wait; done
b15() { node t_buttons.mjs $1 15 150 > out/btn15_$1.txt 2>&1; }
for trio in "boil freeze ice7" "ice6 sc triple" "thaw slosh liquid"; do for b in $trio; do b15 $b & done; wait; done
echo done > out/runall.done

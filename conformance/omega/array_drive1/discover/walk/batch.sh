#!/bin/bash
cd ~/.local/share/holon/array_drive1/walk
for mode in sync free; do for arm in c0 s n w f; do echo "### $mode $arm"; timeout 300 array-walk1 $arm $mode 16 800 45 0 ${mode}_$arm; done; done
for pl in 1 2 3; do echo "### plant $pl"; timeout 300 array-walk1 c0 sync 16 800 45 $pl plant$pl; done

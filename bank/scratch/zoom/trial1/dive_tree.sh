#!/bin/bash
# One runner of the three jobs left to this line. A runner takes the next job no runner has taken and does one thing
# at a time; two runners wait in the queue at the most.
Z=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom
W=/tmp/claude-0/s/584917408965/scratchpad/wt/page
E=$W/conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine
mkdir -p $Z/claims
say() { echo "$(date -u +%H:%M:%S) $$ $*" >> $Z/logs/worker.txt; }
if mkdir $Z/claims/wide 2>/dev/null; then say "wide begins"
  SMALL=1 node $Z/trial1/shot3.mjs $Z/shots_wide wide sc > $Z/logs/dive_wide.txt 2>&1; say "wide ends $?"; fi
if mkdir $Z/claims/tree 2>/dev/null; then say "tree begins"
  (cd $E && OUT=$Z/shots_tree node t_zoom.cjs $W/docs water-cube/ sc "scene sc; until time 180 900; z cube; shot cube; part water; until mol - 600; wait 30; z mol; shot mol"; echo "EXIT $?") > $Z/logs/dive_tree_run.txt 2>&1; say "tree ends"; fi
if mkdir $Z/claims/plants 2>/dev/null; then say "plants begin"
  (cd $E && node t_smoke_plants.mjs fluid; echo "EXIT $?") > $Z/logs/plants_c.txt 2>&1; say "plants end"; fi
say "runner done"
# added while this runner was at its plants: the dive by the tree's own program, in the same slot
if mkdir $Z/claims/tree2 2>/dev/null; then say "tree2 begins (first runner)"
  (cd $E && OUT=$Z/shots_tree node t_zoom.cjs $W/docs water-cube/ sc "scene sc; until time 300 1500; z cube; shot cube; part water; until mol - 600; wait 30; z mol; shot mol"; echo "EXIT $?") > $Z/logs/dive_tree_run.txt 2>&1; say "tree2 ends"; fi
say "runner done 2"

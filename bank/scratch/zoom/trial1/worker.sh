#!/bin/bash
# The last jobs of this line, in one slot: the dive by the tree's own program (it waits 8 s for the page to start, as
# the tree's readings do, then for the cube's 330 s, then presses Zoom in), and one read of the engine for a hot floor.
Z=/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom
W=/tmp/claude-0/s/584917408965/scratchpad/wt/page
E=$W/conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine
mkdir -p $Z/claims
say() { echo "$(date -u +%H:%M:%S) $$ $*" >> $Z/logs/worker.txt; }
if mkdir $Z/claims/tree3 2>/dev/null; then say "tree3 begins"
  (cd $E && OUT=$Z/shots_tree node t_zoom.cjs $W/docs water-cube/ sc "wait 8; scene sc; until time 330 1800; z cube; shot cube; tap b-dive; until mol - 900; wait 30; z mol; shot mol; wait 40; z later; shot later"; echo "EXIT $?") > $Z/logs/dive_tree_run.txt 2>&1; say "tree3 ends"; fi
if mkdir $Z/claims/boil 2>/dev/null; then say "boil begins"
  (timeout 900 node $Z/trial1/boil.mjs 9 690 100 300; echo "EXIT $?") > $Z/logs/boil_9_690_100.txt 2>&1; say "boil ends"; fi
say "runner done"

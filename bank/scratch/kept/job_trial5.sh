#!/bin/bash
# the trial's own mover on the published ice at 22.0 angstrom, at 5 fs with the turnings as they are, from the frame
# that its 10 fs walk left: a control of the bar's source
S=/tmp/claude-0/s/584917408965/scratchpad; D=$S/tmp/gap/build/kept/try/trial
W=0.000908,0.02083,0.00776,0.01161
cd $D && node $D/spread_copy.mjs sp5_22.0 sp 240 24 --ice 22.0 --tau 5 --heavy 1 --gamma 5 --gammaR 10 --settle 2 --every 1 --quiet 0 --widths $W --seed 9 --from $S/tmp/gap/walk/sp_22.0.frame.json

#!/bin/bash
# usage: read_runs.sh <run#: 1|2> <phase: lean|gates|profile|tighter> [candidate] [passing]
# The read runs of conformance/unify/A5_OMITTED_BOUND_STAKE.md (frozen d8136186) under amendments 1 and 2.
# run 1: forward order, reference sample() on 4 workers; run 2: --reverse, 1 worker.
set -u
R=/Users/macmini/CIRISHolon-wt/fwd-b; L=$R/conformance/unify/a5_runs/logs; k=$1; phase=$2
head=$(git -C $R rev-parse HEAD)
hdr() { echo "# run $k $(date '+%Y-%m-%d %H:%M:%S %z') HEAD $head (stake d8136186; amendment 1 203a88c2; amendment 2 ad4f6462): $*"; }
if [ $k = 1 ]; then W="--workers 4"; REV=""; else W="--workers 1"; REV="--reverse"; fi
cd $R
case $phase in
lean)
  export PATH=/Users/macmini/.elan/bin:$PATH
  { hdr "lake env lean (G0 and rule LEAN)"; cd $R/lean
    for f in CIRISHolon/A5OmittedBound.lean ../conformance/unify/a5_runs/plants/RowColTwin.lean ../conformance/unify/a5_runs/plants/RowColHalved.lean; do
      echo "## nice -n 19 lake env lean $f"; nice -n 19 lake env lean $f 2>&1 | head -40; echo "exit=${PIPESTATUS[0]}"; done
    echo "# ended $(date '+%Y-%m-%d %H:%M:%S %z')"; } > $L/run${k}_G0.log 2>&1 ;;
gates)
  { hdr "nice -n 19 node conformance/unify/a5_runs/a5_gates.mjs $REV --dump conformance/unify/a5_runs/logs/run${k}_gnorm_dump.json"
    nice -n 19 node conformance/unify/a5_runs/a5_gates.mjs $REV --dump conformance/unify/a5_runs/logs/run${k}_gnorm_dump.json 2>&1; echo "exit=$?"; } > $L/run${k}_a5_gates.log
  { hdr "nice -n 19 node conformance/unify/a5_runs/a5_gnorm.mjs conformance/unify/a5_runs/logs/run${k}_gnorm_dump.json"
    nice -n 19 node conformance/unify/a5_runs/a5_gnorm.mjs conformance/unify/a5_runs/logs/run${k}_gnorm_dump.json 2>&1; echo "exit=$?"; } > $L/run${k}_gnorm.log
  { hdr "nice -n 19 node conformance/unify/a5_runs/a5_heldout.mjs $REV $W --read"
    nice -n 19 node conformance/unify/a5_runs/a5_heldout.mjs $REV $W --read 2>&1; echo "exit=$?"; } > $L/run${k}_a5_heldout.log ;;
profile)
  { hdr "nice -n 19 node conformance/unify/a5_runs/a4a_profile.mjs $REV --candidate $3"
    nice -n 19 node conformance/unify/a5_runs/a4a_profile.mjs $REV --candidate $3 2>&1; echo "exit=$?"; } > $L/run${k}_a4a_profile.log ;;
tighter)
  # amendment 2 item 4: the per-j minimum over passing candidates, 'tighter, not staked'; stopped at one hour
  { hdr "nice -n 19 node (stopped by alarm at 3600 s) conformance/unify/a5_runs/a4a_profile.mjs $REV --candidate $3 --passing $4"
    nice -n 19 perl -e 'alarm 3600; exec @ARGV' node conformance/unify/a5_runs/a4a_profile.mjs $REV --candidate $3 --passing $4 2>&1; echo "exit=$?"; echo "# ended $(date '+%Y-%m-%d %H:%M:%S %z')"; } > $L/run${k}_tighter.log ;;
esac

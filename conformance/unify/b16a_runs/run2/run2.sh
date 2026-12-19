#!/bin/zsh
# B16a run 2 (the stake's "rerun" line, by hand, on this Mac). Writes one log per step to run2/.
set -u
export PATH=/Users/macmini/.elan/bin:$PATH
R=/Users/macmini/CIRISHolon-wt/fwd-base
O=$R/conformance/unify/b16a_runs/run2
step() { name=$1; shift; { echo "start $(date '+%Y-%m-%d %H:%M:%S %z')"; echo "commit $(git -C $R rev-parse HEAD)"; echo "cmd $*"; } > $O/$name.log
  ( "$@" ) >> $O/$name.log 2>&1; rc=$?; { echo "exit $rc"; echo "end $(date '+%Y-%m-%d %H:%M:%S %z')"; } >> $O/$name.log; }
cd $R/lean
step lean_build_conequant nice -n 19 lake build CIRISHolon.ConeQuant
step lean_file_conequant env LEAN_NUM_THREADS=4 nice -n 19 lake env lean CIRISHolon/ConeQuant.lean
step lean_audit nice -n 19 lake env lean Audit/AxiomAudit.lean
cd $R
step statement_check node conformance/unify/b16a_runs/statement_check.mjs
for s in 1 2 3; do step search_seed$s nice -n 19 node conformance/unify/b16a_runs/cone_within_search.mjs --seed $s; done
echo done > $O/DONE

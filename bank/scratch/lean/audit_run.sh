#!/bin/bash
# audit_run.sh NAME: runs the audit file NAME.lean of the lead's own Lean folder by hand, on one thread.
# The run of audit_spread goes only on the files it was queued for at 21:45:48 UTC: the compiled Mean and Spread
# and the audit file, by sha-256. On other files it prints a line and ends with exit 3.
S=/tmp/claude-0/s/584917408965/scratchpad
O=$S/lean/own
want="803643ad9155a64b4c27d318658ae2d6df463b58b8d614178e3b2262468eccc5  Mean.olean
8e102a3a1f2413572bbf400bee0690c23b8dd26b76d33ae9eef3a6067836f3dc  Spread.olean
9491c2049fcabde0cfd0a2b30b60e12a875dd075ed6d440294aa153467875963  audit_spread.lean"
have="$(sha256sum $O/CIRISHolon/Mean.olean | cut -c1-64)  Mean.olean
$(sha256sum $O/CIRISHolon/Spread.olean | cut -c1-64)  Spread.olean
$(sha256sum $O/$1.lean | cut -c1-64)  $1.lean"
echo "started $(date -u +%H:%M:%S) UTC on:"
echo "$have"
if [ "$1" = audit_spread ] && [ "$have" != "$want" ]; then
  echo "these are not the files this run was queued for; not run"
  echo "exit 3 $(date -u +%H:%M:%S)"
  exit 3
fi
cd $S/lean/work; export PATH=$S/lean/tool/bin:$PATH; P=$(lake env printenv LEAN_PATH 2>/dev/null)
export LEAN_NUM_THREADS=1
time LEAN_PATH=$S/lean/own:$P $S/lean/tool/bin/lean $S/lean/own/$1.lean
echo "exit $? $(date -u +%H:%M:%S)"

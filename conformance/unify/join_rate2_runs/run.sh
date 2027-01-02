#!/usr/bin/env bash
# JOIN-RATE-2 under amendments 1 to 4: the gates, the plants, the read, and the read again with nothing shared. The first stage that does
# not end as it has to stops the run. Started again with the same line, a stopped run goes on from its last finished integral.
# usage: run.sh <program join_rate2_ref> <folder for the stores>
set -u
K=$2; O=$(cd "$(dirname "$0")" && pwd); mkdir -p "$K" || exit 1
# every stage runs one copy of the program, named by its digest like its stores, so a build made while the run goes on is not picked up
S=$(sha256sum "$1" | cut -c1-64); D=${S:0:16}; B="$K/program.$D"
[ -e "$B" ] || { cp "$1" "$B.part" && mv "$B.part" "$B"; } || exit 1
[ "$(sha256sum "$B" | cut -c1-64)" = "$S" ] || { echo "STOPPED: the copy is not the program"; exit 1; }
echo "program $S" > "$O/PROGRAM4.txt"
stage() { # name, command, store, output, the line it has to hold
  date -u "+%Y-%m-%d %H:%M:%S UTC $1"
  JR2_STORE="$K/$3" "$B" "$2" > "$O/$4" 2> "$O/$4.err"; local rc=$?
  [ -s "$O/$4.err" ] || rm -f "$O/$4.err"
  [ $rc -eq 0 ] && grep -q "$5" "$O/$4" || { echo "STOPPED at $1 (exit $rc)"; exit 1; }
}
stage gates gates "$D.txt" GATES4.txt "^GATES GREEN$"
grep -q "^P-CM on G-CM: convicts" "$O/GATES4.txt" || { echo "STOPPED at gates: P-CM is not convicted"; exit 1; }
stage plants plants "$D.txt" PLANTS4.txt "^PLANTS all convict"
stage read read "$D.txt" READ.txt "^LINE P: "
stage "the read again" read "$D.again.txt" READ_AGAIN.txt "^LINE P: "
cmp "$O/READ.txt" "$O/READ_AGAIN.txt" && date -u "+%Y-%m-%d %H:%M:%S UTC DONE: the two reads are the same bytes" || { echo "STOPPED: the two reads differ"; exit 1; }

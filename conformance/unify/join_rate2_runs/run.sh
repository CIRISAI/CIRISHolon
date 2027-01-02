#!/usr/bin/env bash
# JOIN-RATE-2 under amendments 1 to 5: the gates, the plants, the read, and the read again with nothing shared. The first stage that does
# not end as it has to stops the run. Started again with the same line, a stopped run goes on from its last finished integral.
# The gates and the reads are the program of the gates; the plants are the amended program's, on a copy of the gates' store (amendment 5).
# usage: run.sh <program join_rate2_ref of the gates> <folder for the stores> <program join_rate2_ref of amendment 5>
set -u
K=$2; O=$(cd "$(dirname "$0")" && pwd); mkdir -p "$K" || exit 1
# every stage runs a copy of its program, named by its digest like its stores, so a build made while the run goes on is not picked up
copy() { # program: its copy's name and its digest
  local s; s=$(sha256sum "$1" | cut -c1-64); local b="$K/program.${s:0:16}"
  [ -e "$b" ] || { cp "$1" "$b.part" && mv "$b.part" "$b"; } || exit 1
  [ "$(sha256sum "$b" | cut -c1-64)" = "$s" ] || { echo "STOPPED: the copy is not the program" >&2; exit 1; }
  echo "$b $s"
}
read -r B S < <(copy "$1") && read -r B5 S5 < <(copy "$3") || exit 1
D=${S:0:16}
echo "program $S" > "$O/PROGRAM4.txt"
echo "program of the plants $S5, commit $(git -C "$O" log -1 --format=%h -- "$(git -C "$O" rev-parse --show-toplevel)/engine")" > "$O/PROGRAM5.txt"
stage() { # name, program, command, store, output, the line it has to hold
  date -u "+%Y-%m-%d %H:%M:%S UTC $1"
  JR2_STORE="$K/$4" "$2" "$3" > "$O/$5" 2> "$O/$5.err"; local rc=$?
  [ -s "$O/$5.err" ] || rm -f "$O/$5.err"
  [ $rc -eq 0 ] && grep -q "$6" "$O/$5" || { echo "STOPPED at $1 (exit $rc)"; exit 1; }
}
stage gates "$B" gates "$D.txt" GATES4.txt "^GATES GREEN$"
grep -q "^P-CM on G-CM: convicts" "$O/GATES4.txt" || { echo "STOPPED at gates: P-CM is not convicted"; exit 1; }
cp "$K/$D.txt" "$K/$D.plants5.txt" || exit 1
stage plants "$B5" plants "$D.plants5.txt" PLANTS5.txt "^PLANTS all convict"
cmp -s "$K/$D.txt" "$K/$D.plants5.txt" || { echo "STOPPED at plants: an integral was computed"; exit 1; }
[ "$(awk 'NR == FNR {a[NR] = $0; n = NR; next} {m = FNR; if (a[FNR] != $0) printf "%d ", FNR} END {if (n != m) printf "length "}' "$O/PLANTS4.txt" "$O/PLANTS5.txt")" = "29 30 43 " ] || { echo "STOPPED at plants: another line than P-PHIB's differs"; exit 1; }
stage read "$B" read "$D.txt" READ.txt "^LINE P: "
stage "the read again" "$B" read "$D.again.txt" READ_AGAIN.txt "^LINE P: "
cmp "$O/READ.txt" "$O/READ_AGAIN.txt" && date -u "+%Y-%m-%d %H:%M:%S UTC DONE: the two reads are the same bytes" || { echo "STOPPED: the two reads differ"; exit 1; }

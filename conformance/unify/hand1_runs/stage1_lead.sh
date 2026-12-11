#!/bin/bash
# HAND-1, the lead session's runner for amendment 2's stage 1 (and amendment 3's gate G-H1c).
# usage: HAND1_KERNEL_DIR=<engine/kernel of the certified kernel> HAND1_THREADS=<n> stage1_lead.sh <list id> <set> <out file>
#   set = trans : for each q of the 6, each axis j of q, the scalar field and the 2 links across j, at tolerance 3e-3 q^2 and half of it
#   set = long  : for q = 0.05, 0.1, 0.2 and each axis a, the link A_a with q along a, at tolerance 3e-5 q^2 (gate G-H3 at stage 1)
# One line per integral, as the driver prints it. A line already in the out file is not run again.
# HAND1_DRIVER names the driver in the kernel directory: hand1_drive.mjs (the plain octree, the default) or
# hand1_drive2.mjs (the exterior and the cubes, SPEC_HAND1_DRIVE_AMEND3.md). Every run carries an evaluation cap
# (HAND1_MAX_EVALS) and a wall-clock limit (HAND1_TIMEOUT seconds), as SPEC_HAND1_DRIVE_AMEND1.md requires.
# HAND1_QS (optional) keeps only the q in its space-separated list; the others are left for a later call.
# HAND1_SCHED (optional) is a command prefix every integral is run under (the machine's job scheduler).
set -u
K="${HAND1_KERNEL_DIR:?set HAND1_KERNEL_DIR to the engine/kernel directory of the certified kernel}"
T="${HAND1_THREADS:-16}"
D="${HAND1_DRIVER:-hand1_drive.mjs}"
CAP="${HAND1_MAX_EVALS:-20000000000}"
LIMIT="${HAND1_TIMEOUT:-3000}"
list="$1"; set_="$2"; out="$3"
plants="${HAND1_PLANTS:-0}"
touch "$out"
run() { # field axis q tol
  local key="list=$list field=$1 axis=$2 q=$3 tol=$4 plants=$plants "
  grep -q -F "$key" "$out" && return 0
  case " ${HAND1_QS:-$3} " in *" $3 "*) ;; *) return 0;; esac
  ${HAND1_SCHED:-} timeout "$LIMIT" nice -n 19 node "$K/$D" "$list" "$1" "$2" "$3" "$4" "$plants" "$T" "$CAP" >> "$out" 2>&1 \
    || echo "FAILED rc=$? $key" >> "$out"
}
tol() { node -e "console.log(($1*$2*$2*$3).toExponential(6))"; }
if [ "$set_" = trans ]; then
  for q in 0.4 0.2 0.1 0.05 0.025 0.0125; do
    for half in 1 0.5; do
      t=$(tol 3e-3 "$q" "$half")
      for j in 0 1 2; do
        run 0 "$j" "$q" "$t"
        for a in 0 1 2; do [ "$a" = "$j" ] || run $((a+1)) "$j" "$q" "$t"; done
      done
    done
  done
elif [ "$set_" = long ]; then
  for q in 0.2 0.1 0.05; do
    t=$(tol 3e-5 "$q" 1)
    for a in 0 1 2; do run $((a+1)) "$a" "$q" "$t"; done
  done
fi
echo "DONE list=$list set=$set_ plants=$plants qs=${HAND1_QS:-all} driver=$D" >> "$out"

#!/bin/bash
# HAND-1, the lead session's runner for stage 1 with the third driver (engine/kernel/SPEC_HAND1_DRIVE_AMEND4.md and
# SPEC_HAND1_DRIVE_AMEND5.md): the difference from q = 0, with one I0 for each list and link field.
# usage: HAND1_KERNEL_DIR=<engine/kernel of the certified kernel> HAND1_I0_FILE=<file of the --i0 lines>
#          [HAND1_THREADS=<n>] [HAND1_QS="<q> <q> .."] [HAND1_SCHED="<command prefix>"] [HAND1_PLANTS=<bits>]
#          stage1_lead3.sh <list id> <set> <out file>
#   set = trans : as stage1_lead.sh (each q, each axis j, the scalar field and the 2 links across j, at 3e-3 q^2 and half of it)
#   set = long  : as stage1_lead.sh (q = 0.2, 0.1, 0.05, the link A_a with q along a, at 3e-5 q^2)
# Amendment 5, section 2: I0 is taken once for a list and a link field at tol = 1.875e-8 (cap 1e10 rule points, limit
# 7200 s) and kept in HAND1_I0_FILE; a link's ID is taken at three quarters of its tolerance; the scalar field is taken
# at its own. A link's line is written with tol=<the tolerance of E2> id_tol=<the tolerance ID was taken at>; every other
# field of the line is the driver's. A line already in the out file is not run again.
set -u
K="${HAND1_KERNEL_DIR:?set HAND1_KERNEL_DIR to the engine/kernel directory of the certified kernel}"
I0F="${HAND1_I0_FILE:?set HAND1_I0_FILE to the file that holds the --i0 lines}"
T="${HAND1_THREADS:-16}"
D=hand1_drive3.mjs
CAP=2000000000
LIMIT=3000
I0_TOL=1.875e-8
I0_CAP=10000000000
I0_LIMIT=7200
list="$1"; set_="$2"; out="$3"
plants="${HAND1_PLANTS:-0}"
touch "$out" "$I0F"
i0_bits() { # field -> "re_bits im_bits" of the list's I0, taken once
  local key="OK list=$list field=$1 axis=0 q=0 tol=$I0_TOL plants=$plants "
  if ! grep -F "$key" "$I0F" | grep -q " i0_mode=1 "; then
    ${HAND1_SCHED:-} timeout "$I0_LIMIT" nice -n 19 node "$K/$D" "$list" "$1" 0 0 "$I0_TOL" "$plants" "$T" "$I0_CAP" --i0 2>> "$I0F.log" \
      | grep "^OK \|^CAPPED " >> "$I0F" || echo "FAILED i0 list=$list field=$1 plants=$plants" >> "$I0F"
  fi
  grep -F "$key" "$I0F" | grep " i0_mode=1 " | head -1 | tr ' ' '\n' | grep -E '^(re_bits|im_bits)=' | cut -d= -f2 | tr '\n' ' '
}
run() { # field axis q tol
  local key="list=$list field=$1 axis=$2 q=$3 tol=$4 plants=$plants "
  # a link's stored line carries id_tol between tol and plants
  grep -q -E "list=$list field=$1 axis=$2 q=$3 tol=$4 (id_tol=[^ ]* )?plants=$plants " "$out" && return 0
  case " ${HAND1_QS:-$3} " in *" $3 "*) ;; *) return 0;; esac
  if [ "$1" = 0 ]; then
    ${HAND1_SCHED:-} timeout "$LIMIT" nice -n 19 node "$K/$D" "$list" 0 "$2" "$3" "$4" "$plants" "$T" "$CAP" 2>> "$out.log" \
      | grep "^OK \|^CAPPED " >> "$out" || echo "FAILED rc=$? $key" >> "$out"
  else
    local bits idt line
    bits=$(i0_bits "$1")
    if [ "$(echo $bits | wc -w)" != 2 ]; then echo "FAILED no-i0 $key" >> "$out"; return 0; fi
    idt=$(node -e "console.log((0.75*$4).toExponential(6))")
    line=$(${HAND1_SCHED:-} timeout "$LIMIT" nice -n 19 node "$K/$D" "$list" "$1" "$2" "$3" "$idt" "$plants" "$T" "$CAP" --i0 $bits 2>> "$out.log" \
      | grep "^OK \|^CAPPED ")
    if [ -z "$line" ]; then echo "FAILED $key" >> "$out"; return 0; fi
    echo "$line" | sed "s/ tol=$idt / tol=$4 id_tol=$idt /" >> "$out"
  fi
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

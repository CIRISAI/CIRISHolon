#!/bin/bash
# HAND-1 stage 1, the long set with the third driver under engine/kernel/SPEC_HAND1_DRIVE_AMEND9.md: the driver is
# called as stage1_lead3.sh calls it, with amendment 9's cap and limit for each q and nothing else changed.
# usage: stage1_long9.sh <list id> [threads]
#   q = 0.1  : max_evals 2000000000,  timeout 5400
#   q = 0.05 : max_evals 10000000000, timeout 9800
# I0 for the list and a link field is taken once, as amendment 5 has it (tol 1.875e-8, cap 1e10 rule points, limit
# 7200 s), if stage1_d3_i0.txt does not hold it. The FAILED lines of the list's long file are moved, as written, to
# stage1_long_limit_reached.txt first. A run that reaches its limit is written as "CAPPED limit <parameters>".
# A line already in the out file is not run again. No value is printed.
set -u
R="$(cd "$(dirname "$0")" && pwd)"
W="$(cd "$R/../../.." && pwd)"
K="$W/engine/kernel"
list="${1:?list id}"; T="${2:-16}"
D=hand1_drive3.mjs
I0F="$R/stage1_d3_i0.txt"; I0_TOL=1.875e-8; I0_CAP=10000000000; I0_LIMIT=7200
out="$R/stage1_d3_list${list}_long.txt"
plants=0
SCHED="$HOME/.local/bin/grace-sched run --owner holon --kind hand1-stage1 --peak 2 --priority low --wait 86400"
touch "$out" "$I0F"
if grep -q '^FAILED' "$out"; then
  grep '^FAILED' "$out" | sed "s|^|$(date -Is) $(basename "$out"): |" >> "$R/stage1_long_limit_reached.txt"
  grep -v '^FAILED' "$out" > "$out.tmp"; mv "$out.tmp" "$out"
fi
i0_bits() { # field -> "re_bits im_bits" of the list's I0, taken once
  local key="OK list=$list field=$1 axis=0 q=0 tol=$I0_TOL plants=$plants "
  if ! grep -F "$key" "$I0F" | grep -q " i0_mode=1 "; then
    $SCHED --timeout $((I0_LIMIT + 100)) -- timeout "$I0_LIMIT" nice -n 19 node "$K/$D" "$list" "$1" 0 0 "$I0_TOL" "$plants" "$T" "$I0_CAP" --i0 2>> "$I0F.log" \
      | grep "^OK \|^CAPPED " >> "$I0F" || echo "FAILED i0 list=$list field=$1 plants=$plants" >> "$I0F"
  fi
  grep -F "$key" "$I0F" | grep " i0_mode=1 " | head -1 | tr ' ' '\n' | grep -E '^(re_bits|im_bits)=' | cut -d= -f2 | tr '\n' ' '
}
run() { # field axis q tol cap limit
  local key="list=$list field=$1 axis=$2 q=$3 tol=$4 plants=$plants "
  # a link's stored line carries id_tol between tol and plants
  grep -q -E "list=$list field=$1 axis=$2 q=$3 tol=$4 (id_tol=[^ ]* )?plants=$plants " "$out" && return 0
  local bits idt line
  bits=$(i0_bits "$1")
  if [ "$(echo $bits | wc -w)" != 2 ]; then echo "FAILED no-i0 $key" >> "$out"; return 0; fi
  idt=$(node -e "console.log((0.75*$4).toExponential(6))")
  line=$($SCHED --timeout $(($6 + 100)) -- timeout "$6" nice -n 19 node "$K/$D" "$list" "$1" "$2" "$3" "$idt" "$plants" "$T" "$5" --i0 $bits 2>> "$out.log" \
    | grep "^OK \|^CAPPED ")
  if [ -z "$line" ]; then echo "CAPPED limit $key" >> "$out"; return 0; fi
  echo "$line" | sed "s/ tol=$idt / tol=$4 id_tol=$idt /" >> "$out"
}
tol() { node -e "console.log(($1*$2*$2*$3).toExponential(6))"; }
for spec in "0.1 2000000000 5400" "0.05 10000000000 9800"; do
  set -- $spec; q="$1"; cap="$2"; limit="$3"
  t=$(tol 3e-5 "$q" 1)
  for a in 0 1 2; do run $((a+1)) "$a" "$q" "$t" "$cap" "$limit"; done
done
echo "DONE list=$list set=long plants=$plants qs=0.1 0.05 driver=$D amend=9" >> "$out"
echo "LONG9-DONE list=$list"

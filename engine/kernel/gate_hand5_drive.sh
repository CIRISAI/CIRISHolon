#!/usr/bin/env bash
# Gate G-DW of SPEC_HAND5_DRIVE.md section 2: the driver against its twin, bit for bit, and the plant P-DWt.
# Prints match or differ for every line and no value. usage: gate_hand5_drive.sh <twin binary> [threads_for_4]
set -euo pipefail
cd "$(dirname "$0")"
TWIN="$1"
T4="${2:-4}"
strip() { tr ' ' '\n' | grep -v '^threads=\|^secs=' | tr '\n' ' '; }
field_of() { tr ' ' '\n' | grep "^$1=" | head -1 | cut -d= -f2; }
fail=0
mkdir -p build
# positional order after lam: field axis q tol plants, then threads appended by run_case; flags after
run_i0() { node hand5_drive.mjs 0.3 2 0 0.4 1e-4 0 "$1" --i0 | grep '^OK'; }
# (i) --i0, field 2
i1=$(run_i0 1); i4=$(run_i0 "$T4"); itw=$("$TWIN" 0.3 2 0 0.4 1e-4 0 "$T4" --i0 | grep '^OK')
if [ "$(echo "$i1" | strip)" = "$(echo "$i4" | strip)" ] && [ "$(echo "$i4" | strip)" = "$(echo "$itw" | strip)" ]; then
  echo "G-DW (i): match (driver 1t, driver ${T4}t, twin ${T4}t; every bit pattern and count)"
else
  echo "G-DW (i): DIFFER"; fail=1
fi
I0RE=$(echo "$i4" | field_of re_bits); I0IM=$(echo "$i4" | field_of im_bits)
c2() { # name lam field tol plants extra...
  local name="$1" lam="$2" field="$3" tol="$4" plants="$5"; shift 5
  local d1 d4 tw
  d1=$(node hand5_drive.mjs "$lam" "$field" 0 0.4 "$tol" "$plants" 1 "$@" | grep '^OK')
  d4=$(node hand5_drive.mjs "$lam" "$field" 0 0.4 "$tol" "$plants" "$T4" "$@" | grep '^OK')
  tw=$("$TWIN" 0.3 "$field" 0 0.4 "$tol" "$plants" "$T4" "$@" | grep '^OK')
  echo "$d1|$d4|$tw"
}
for spec in "ii 0 4.8e-4 0" "iii 2 3.6e-4 0 --i0 $I0RE $I0IM" "iv 0 4.8e-4 16"; do
  set -- $spec
  name="$1"; field="$2"; tol="$3"; plants="$4"; shift 4
  out=$(c2 "$name" 0.3 "$field" "$tol" "$plants" "$@")
  d1="${out%%|*}"; rest="${out#*|}"; d4="${rest%%|*}"; tw="${rest#*|}"
  if [ "$(echo "$d1" | strip)" = "$(echo "$d4" | strip)" ] && [ "$(echo "$d4" | strip)" = "$(echo "$tw" | strip)" ]; then
    echo "G-DW ($name): match (driver 1t, driver ${T4}t, twin ${T4}t; every bit pattern and count)"
  else
    echo "G-DW ($name): DIFFER"; fail=1
  fi
  if [ "$name" = ii ]; then TW_II="$tw"; fi
done
# P-DWt: the driver at one ulp above 0.3 against the twin at 0.3, case (ii); the lam= field is set aside
pl=$(node hand5_drive.mjs 0.30000000000000004 0 0 0.4 4.8e-4 0 "$T4" | grep '^OK')
a=$(echo "$pl" | strip | tr ' ' '\n' | grep -v '^lam=' | tr '\n' ' ')
b=$(echo "$TW_II" | strip | tr ' ' '\n' | grep -v '^lam=' | tr '\n' ' ')
if [ "$a" != "$b" ]; then echo "P-DWt: CAUGHT (one ulp in lam moves the line)"; else echo "P-DWt: NOT CAUGHT"; fail=1; fi
[ "$fail" -eq 0 ] && echo "GATE G-DW PASS" || { echo "GATE G-DW FAIL"; exit 1; }

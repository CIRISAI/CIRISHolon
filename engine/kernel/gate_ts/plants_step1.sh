#!/usr/bin/env bash
# SPEC_TS TP11: one character of a frozen file changed, in a copy of the frozen crates: TSG2 (0) must turn red (the digest).
# usage: plants_step1.sh <target_dir> <scratch>
set -uo pipefail
T="$1"; S="$2"; HERE="$(cd "$(dirname "$0")" && pwd)"
rm -rf "$S/tp11"; mkdir -p "$S/tp11"; cp -r "$HERE/../frozen/two_sector1" "$S/tp11/"
f="$S/tp11/two_sector1/closure/src/one_read.rs"
sed -i '0,/let f = (e - 1.0) \* c;/s//let f = (e - 1.0) * c ;/' "$f"
cmp -s "$f" "$HERE/../frozen/two_sector1/closure/src/one_read.rs" && { echo "TP11 not applied"; exit 1; }
out=$(TS_FROZEN="$S/tp11/two_sector1" "$HERE/tsg2_0.sh" "$T" "$S/tp11/out" 2>&1)
echo "$out" | grep -E 'DIFFERS|TSG2\(0\) (GREEN|RED)'
echo "$out" | grep -q 'TSG2(0) RED' && echo "TP11 CAUGHT (TSG2 (0) red)" || { echo "TP11 MISSED"; exit 1; }

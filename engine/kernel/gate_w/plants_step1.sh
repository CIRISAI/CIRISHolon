#!/usr/bin/env bash
# SPEC_S1X amendment 8 WP9: one character of a frozen file changed in a copy; XW2 (0) must turn red on its digest.
# usage: plants_step1.sh <target_dir> <scratch_dir>
set -uo pipefail
T="$1"; S="$2"; HERE="$(cd "$(dirname "$0")" && pwd)"
rm -rf "${S:?}/wp9"; mkdir -p "$S/wp9"; cp -r "$HERE/../frozen/baryo_walk1" "$HERE/../frozen/two_sector1" "$S/wp9/"
sed -i '1,59s/a.abs()/a.abs( )/' "$S/wp9/baryo_walk1/src/x_join.rs"
out=$(W_FROZEN="$S/wp9" bash "$HERE/xw2_0.sh" "$T" "$S/wp9/out" 2>&1)
echo "$out" | grep -E "DIFFERS|XW2\(0\) (GREEN|RED)"
if echo "$out" | grep -q "XW2(0) RED"; then echo "WP9 CAUGHT"; else echo "WP9 MISSED"; exit 1; fi

#!/usr/bin/env bash
# SPEC_S1X amendment 8 XW2 (b): the referee in platform mode reprints FRAME_JOIN1_RUN.txt's seven rows (every line between the
# `K from the frame's spectrum` line and the `P-v` line) and the A_late and A_th fields of FIRST-HEAT-2's RUN.txt lines 32 and 33.
# usage: xw2b.sh <target_dir> <outdir>
set -uo pipefail
T="$1"; O="$2"; mkdir -p "$O"
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(git -C "$HERE" rev-parse --show-toplevel)"
red=0
"$T/release/examples/gatew_ref" b /dev/null "$HERE/.." "$O" > "$O/gatew_ref_b.log" 2>&1 || { echo "XW2(b) gatew_ref failed"; red=1; }
git -C "$REPO" show d37bc2cd:conformance/omega/FRAME_JOIN1_RUN.txt | sed -n "/^K from the frame's spectrum/,/^P-v/p" | sed '1d;$d' > "$O/banked_rows.txt"
if cmp -s "$O/banked_rows.txt" "$O/xw2b_frame_join.txt"; then echo "XW2(b) FRAME_JOIN1_RUN.txt rows: $(wc -l < "$O/banked_rows.txt") lines byte for byte"; else echo "XW2(b) FRAME_JOIN1_RUN.txt rows: DIFFERS"; diff "$O/banked_rows.txt" "$O/xw2b_frame_join.txt"; red=1; fi
git -C "$REPO" show c46fe0b1:conformance/omega/first_heat2/RUN.txt | sed -n '32,33p' | grep -oE "A_(late|th) [+-][0-9.e+-]+" > "$O/banked_fh2.txt"
grep -oE "A_(late|th) [+-][0-9.e+-]+" "$O/xw2b_first_heat2.txt" > "$O/reprint_fh2.txt"
if cmp -s "$O/banked_fh2.txt" "$O/reprint_fh2.txt"; then echo "XW2(b) FIRST-HEAT-2 RUN.txt lines 32, 33: A_late and A_th ($(tr '\n' ' ' < "$O/banked_fh2.txt")) byte for byte"; else echo "XW2(b) FIRST-HEAT-2 fields: DIFFERS"; red=1; fi
if [ $red = 0 ]; then echo "XW2(b) GREEN"; else echo "XW2(b) RED"; exit 1; fi

#!/usr/bin/env bash
# SPEC_S1X amendment 2 (lane R) XR3(0): the frozen crate's moving_read1, run as the record's stages were (threads 4), reproduces byte
# for byte every line of the banked run outputs at 0c74eddc (moving_read1_runs/: g0, gates, read-a (L = 6), read-a_L12, read-b, barx).
# usage: xr3_0.sh <target_dir> <outdir> [stage ...]   (default: every stage)
set -uo pipefail
T="$1"; O="$2"; shift 2
STAGES=("${@:-g0 gates read-a6 read-a12 read-b barx}")
# XR3(0)'s list (amendment 2 section 8): g0, gates, read-a_L12, read-b, barx. read-a.txt (L = 6) was printed by the driver before 8c3b34b3 and is not in it.
[ $# -eq 0 ] && STAGES=(g0 gates read-a12 read-b barx)
mkdir -p "$O"
REPO="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
B="$T/release/examples/moving_read1"
echo "glibc: $(ldd --version | head -1); toolchain: $(rustc --version); binary sha256 $(sha256sum "$B" | cut -d' ' -f1)"
# the floor as stage g0 prints it, handed to the later stages as the record's runs took it (env MR1_PHI)
export MR1_PHI=$(git -C "$REPO" show 0c74eddc:conformance/omega/moving_read1_runs/g0.txt | grep -o "FLOOR phi = [0-9.e+-]*" | cut -d" " -f4)
echo "MR1_PHI=$MR1_PHI"
red=0
for s in "${STAGES[@]}"; do
  case $s in
    g0) args=(g0 4); rec=g0.txt;;
    gates) args=(gates 4); rec=gates.txt;;
    read-a6) args=(read-a 4 6); rec=read-a.txt;;
    read-a12) args=(read-a 4 12); rec=read-a_L12.txt;;
    read-b) args=(read-b 4); rec=read-b.txt.gz;;
    barx) args=(barx 4); rec=barx.txt;;
  esac
  t0=$(date +%s)
  "$B" "${args[@]}" > "$O/$s.txt"
  if [[ $rec == *.gz ]]; then git -C "$REPO" show "0c74eddc:conformance/omega/moving_read1_runs/$rec" | gunzip > "$O/banked_$s.txt"; else git -C "$REPO" show "0c74eddc:conformance/omega/moving_read1_runs/$rec" > "$O/banked_$s.txt"; fi
  if cmp -s "$O/banked_$s.txt" "$O/$s.txt"; then r="byte for byte"; else r="DIFFERS: $(diff "$O/banked_$s.txt" "$O/$s.txt" | grep -c '^[<>]') lines"; red=1; fi
  echo "XR3(0) $s ($rec, $(wc -l < "$O/banked_$s.txt") lines): $r ($(( $(date +%s) - t0 )) s)"
done
[ $red = 0 ] && echo "XR3(0) GREEN" || { echo "XR3(0) RED"; exit 1; }

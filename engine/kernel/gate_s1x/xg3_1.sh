#!/usr/bin/env bash
# SPEC_S1X XG3(1): DRIFT-1 part 1 through the kernel. The moved host (drift1x) runs with --backend table:<T>; every bound call it makes
# is a record; the records it could not find are run on the kernel (table_run.mjs) and the host is run again, until a pass asks for
# nothing. That pass's VALUES and BRANCH lines are the record, compared with the banked ones by xg3_1_compare.mjs.
# usage: xg3_1.sh <target_dir> <outdir>
set -uo pipefail
TGT="$1"; O="$2"; mkdir -p "$O"
K="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(git -C "$K" rev-parse --show-toplevel)"
T="$O/table.txt"; : > "$T"
for c in modes tb; do for L in 32 16; do
  git -C "$REPO" show "origin/omega/drift1:conformance/omega/drift1_runs/${c}_L$L.txt.gz" | gunzip | grep -E '^(VALUES|BRANCH)' > "$O/banked_${c}_L$L.vb"
  for pass in 1 2 3 4 5 6; do
    HELD_THREADS=4 "$TGT/release/examples/drift1x" "$c" --lattice "$L" --backend "table:$T" > "$O/kernel_${c}_L$L.txt" 2> "$O/kernel_${c}_L$L.err"
    miss=$(grep -o 'misses [0-9]*' "$O/kernel_${c}_L$L.err" | awk '{print $2}')
    echo "XG3(1) $c L$L pass $pass: $(grep '^TABLE' "$O/kernel_${c}_L$L.err")"
    [ "${miss:-1}" = 0 ] && break
    node "$K/gate_s1x/table_run.mjs" "$T" "$K/kernel.wasm"
  done
  grep -E '^(VALUES|BRANCH)' "$O/kernel_${c}_L$L.txt" > "$O/kernel_${c}_L$L.vb"
  node "$K/gate_s1x/xg3_1_compare.mjs" "$O/banked_${c}_L$L.vb" "$O/kernel_${c}_L$L.vb" > "$O/compare_${c}_L$L.txt"
  echo "XG3(1) $c L$L: $(head -1 "$O/compare_${c}_L$L.txt")"
done; done
echo "kernel.wasm sha256 $(sha256sum "$K/kernel.wasm" | cut -d' ' -f1); table $(wc -l < "$T") records"

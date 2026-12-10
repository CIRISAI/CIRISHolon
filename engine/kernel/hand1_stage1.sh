#!/usr/bin/env bash
# HAND-1 stage 1 driver harness (HAND1_AMEND2.md, SPEC_HAND1_DRIVE.md, SPEC_HAND1_DRIVE_AMEND1.md).
# Runs amendment 2's stage 1 for a given list_id:
#   - 6 values of q: 0.4, 0.2, 0.1, 0.05, 0.025, 0.0125
#   - 3 axes of q: 0, 1, 2
#   - 3 fields per axis: scalar Phi (0) and the two transverse links ((axis+1)%3 + 1, (axis+2)%3 + 1)
#   - 2 tolerances: 3e-3 * q^2 (full) and 1.5e-3 * q^2 (half)
# Total: 108 integrals per list, one line per integral written to <out_file>.
# Every driver run carries max_evals (default 2000000000) and timeout (default 3000s).
#
# usage: hand1_stage1.sh <list_id> <out_file> [threads] [max_evals]
set -euo pipefail

if [ "$#" -lt 2 ] || [ "$#" -gt 4 ]; then
  echo "usage: $0 <list_id> <out_file> [threads] [max_evals]" >&2
  exit 2
fi

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LIST_ID="$1"
OUT_FILE="$2"
THREADS="${3:-${HAND1_THREADS:-4}}"
MAX_EVALS="${4:-${HAND1_MAX_EVALS:-2000000000}}"
TIMEOUT_SECS="${HAND1_TIMEOUT:-3000}"
WASM="${HAND1_WASM:-$HERE/kernel.wasm}"
DRIVER="$HERE/hand1_drive.mjs"

case "$LIST_ID" in
  0|1|2|3|4) ;;
  *) echo "hand1_stage1.sh: invalid list_id '$LIST_ID' (must be 0..4)" >&2; exit 2 ;;
esac

mkdir -p "$(dirname "$OUT_FILE")"
: > "$OUT_FILE"

QS=(
  "0.4 4.8e-4 2.4e-4"
  "0.2 1.2e-4 6e-5"
  "0.1 3e-5 1.5e-5"
  "0.05 7.5e-6 3.75e-6"
  "0.025 1.875e-6 9.375e-7"
  "0.0125 4.6875e-7 2.34375e-7"
)

for row in "${QS[@]}"; do
  read -r q tol_full tol_half <<< "$row"
  for axis in 0 1 2; do
    f_plus=$(( ((axis + 1) % 3) + 1 ))
    f_minus=$(( ((axis + 2) % 3) + 1 ))
    for field in 0 "$f_plus" "$f_minus"; do
      for tpair in "full $tol_full" "half $tol_half"; do
        read -r tkind tol <<< "$tpair"
        if out=$(timeout "$TIMEOUT_SECS" nice -n 19 node "$DRIVER" "$LIST_ID" "$field" "$axis" "$q" "$tol" 0 "$THREADS" "$MAX_EVALS" --wasm "$WASM"); then
          printf 'tol_kind=%s %s\n' "$tkind" "$out" | tee -a "$OUT_FILE"
        else
          rc=$?
          if [ "$rc" -eq 124 ]; then
            printf 'tol_kind=%s CAPPED_TIMEOUT list=%s field=%s axis=%s q=%s tol=%s plants=0 threads=%s max_evals=%s timeout_s=%s\n' \
              "$tkind" "$LIST_ID" "$field" "$axis" "$q" "$tol" "$THREADS" "$MAX_EVALS" "$TIMEOUT_SECS" | tee -a "$OUT_FILE"
          else
            echo "hand1_stage1.sh: driver failed (rc=$rc) on list=$LIST_ID field=$field axis=$axis q=$q tol=$tol" >&2
            exit "$rc"
          fi
        fi
      done
    done
  done
done

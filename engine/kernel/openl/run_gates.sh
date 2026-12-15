#!/bin/bash
# Lane L's tier gates in order, one log; the last line is DONE or FAILED <stage>.
# usage: run_gates.sh <referee> <planted referee> <scratch dir> <log>
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd); REF="$1"; REFP="$2"; S="$3"; LOG="$4"
: > "$LOG"
for st in fork bit walk open refuse; do
  echo "== $st" >> "$LOG"
  node "$HERE/gate_openl.mjs" "$st" "$HERE/out" "$REF" "$REFP" "$S" >> "$LOG" 2>&1 || { echo "FAILED $st" >> "$LOG"; exit 1; }
done
echo DONE >> "$LOG"

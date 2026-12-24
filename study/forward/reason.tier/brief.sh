#!/usr/bin/env bash
# The brief an agent gets for one task of the reasoning tier build, by the evidence tool, from the plan, the
# records and the tree: why the work, what the task stands on, what is asked, what waits on it, the lessons.
# usage: study/forward/reason.tier/brief.sh R3 [study store]   (from the repository root; writes nothing)
set -euo pipefail
ID="${1:?a task id, R1 to R32}"
STORE="${2:-${CIRIS_STUDY_STORE:-../CIRISStudy/fields/nature/holon}}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
cd "$ROOT"
node tools/evidence/graph.mjs --config "$HERE/config.json" --plan-tree "$HERE/plan" --tree . \
  --forward study/forward --store "$STORE" --no-write --task "$ID" --brief
echo
echo "THE BUILD'S BRIEF: engine/kernel/briefs/REASON.md (read it whole; part 4 is the contract, part 5 the tests)."
echo "THE RULES: BUILD_MODE.md sections 3 and 4. The plan: study/forward/reason.tier/plan/GANTT.md, row $ID."

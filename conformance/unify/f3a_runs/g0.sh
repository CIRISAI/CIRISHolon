#!/usr/bin/env bash
# F3a (G6) gate G0, the spine untouched (conformance/unify/F3A_G6_STAKE.md, section 8). EXACT, git only.
# The six spine files must be the same blobs as origin/main fd430a56; lean/Audit/AxiomAudit.lean must differ from its
# fd430a56 text by added lines only (0 removed). The planted fault: the same removed-line count on a copy of the audit
# file with the `planted_gap` block (the `#guard_msgs in` line and `theorem planted_gap : False := by sorry`; lines 193
# to 194 at fd430a56) deleted must report removed lines; G0 fails if it reports 0.
# Run from the repository root: bash conformance/unify/f3a_runs/g0.sh
set -u
here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
cd "$root" || exit 2
base=fd430a5648037040700b8c19ed79640cc2976e0a
fail=0
for f in ForcedThree DriveProgram Drive Contact ClosedGroupHand RelationalEndToEnd; do
  a="$(git rev-parse "$base:lean/CIRISHolon/$f.lean")"
  b="$(git hash-object "lean/CIRISHolon/$f.lean")"
  if [ "$a" = "$b" ]; then echo "G0 blob $f.lean: same ($b)"; else echo "G0 blob $f.lean: DIFFERS (fd430a56 $a, now $b)"; fail=1; fi
done
old="$(mktemp)"; trap 'rm -f "${old:?}"' EXIT
git show "$base:lean/Audit/AxiomAudit.lean" > "$old"
removed_of() { diff "$old" "$1" | grep -c '^<'; }
added_of() { diff "$old" "$1" | grep -c '^>'; }
r="$(removed_of lean/Audit/AxiomAudit.lean)"; a="$(added_of lean/Audit/AxiomAudit.lean)"
echo "G0 AxiomAudit.lean against fd430a56: $a added, $r removed"
[ "$r" -eq 0 ] || fail=1
plant="$here/plants/G0AxiomAuditNoGap.lean"
awk '
  /^#guard_msgs in$/ { held = $0; next }
  held != "" { if ($0 ~ /^theorem planted_gap : False := by sorry$/) { held = ""; next } else { print held; held = "" } }
  { print }
' lean/Audit/AxiomAudit.lean > "$plant"
pr="$(removed_of "$plant")"
echo "G0 plant (plants/G0AxiomAuditNoGap.lean, planted_gap block deleted): $pr removed (want > 0): $([ "$pr" -gt 0 ] && echo CONVICTED || echo 'NOT CONVICTED')"
[ "$pr" -gt 0 ] || fail=1
echo "G0: $([ "$fail" -eq 0 ] && echo GREEN || echo RED)"
exit "$fail"

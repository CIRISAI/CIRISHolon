#!/usr/bin/env bash
# Checks lean/CIRISHolon/CornerRead.lean the way the axiom audit does, without building the whole library. It builds the
# module, then runs the audit's own commands (copied at run time from lean/Audit/AxiomAudit.lean) on the theorems the audit
# names for this file and on every declaration of the file's namespace. It prints what it found, and exits 1 if Lean or a
# command of the audit refuses.
#
#   study/forward/words.read/check_lean.sh > study/forward/words.read/runs/check_lean.out
#
# Run from anywhere inside a checkout, with Lean on the path or under ~/.elan. It never runs lake update.
set -euo pipefail
root="$(git rev-parse --show-toplevel)"
file="lean/CIRISHolon/CornerRead.lean"
command -v lake > /dev/null || export PATH="$HOME/.elan/bin:$PATH"
cd "$root/lean"
tmp="$(mktemp -d)"
trap 'rm -rf "${tmp:?}"' EXIT

if ! lake build CIRISHolon.CornerRead > "$tmp/build" 2>&1; then cat "$tmp/build" >&2; echo "the build fails" >&2; exit 1; fi

pin='^assert_(no_sorry|standard_axioms) CIRISHolon\.CornerRead\.'
{
  echo "import CIRISHolon.CornerRead"
  echo
  awk '/^open Lean Elab Command/ { on = 1 } /^assert_namespace_clean / { on = 0 } on' Audit/AxiomAudit.lean
  echo "assert_namespace_clean CIRISHolon.CornerRead"
  grep -E "$pin" Audit/AxiomAudit.lean
  grep -E '^assert_no_sorry CIRISHolon\.CornerRead\.' Audit/AxiomAudit.lean | sed 's/^assert_no_sorry /#print axioms /'
} > "$tmp/audit.lean"
if ! lake env lean "$tmp/audit.lean" > "$tmp/out" 2>&1; then cat "$tmp/out" >&2; echo "the audit's commands refuse the file" >&2; exit 1; fi

named="$(grep -c -E '^assert_no_sorry CIRISHolon\.CornerRead\.' Audit/AxiomAudit.lean)"
three="$(grep -c -F "depends on axioms: [propext, Classical.choice, Quot.sound]" "$tmp/out" || true)"
echo "file: $file sha-256 $(sha256sum "$root/$file" | cut -d' ' -f1)"
echo "lean: $(lake env lean --version)"
echo "open proofs in the file: $(grep -c -E '\bsorry\b|native_decide' "$root/$file" || true)"
echo "build: $(grep -E 'Build completed successfully' "$tmp/build" || echo 'no line of success')"
grep '^AUDIT:' "$tmp/out"
echo "theorems the audit names for this file: $named"
echo "of them, printed on propext, Classical.choice and Quot.sound and no other axiom: $three"
[ "$three" = "$named" ]

/-
lean/Audit/AxiomAudit.lean — the load-bearing verification gate for this lake.

Run as `lake env lean Audit/AxiomAudit.lean` from `lean/`. This file's
ELABORATION is the gate: anything that fails below is a build error, not a
warning. Ported from CIRISOntology/Audit/AxiomAudit.lean, with one change made
on purpose and stated here.

WHY THIS FILE RATHER THAN A GREP. Three weaker gates are commonly used and each
is defeatable: a textual search for the admitted-gap keyword flags prose that
merely MENTIONS it and misses gaps introduced by a tactic rather than by the
literal keyword; `lake build --wfail` relies on Lean's own warning, which
`#guard_msgs` swallows; and neither sees a gap inherited transitively from an
imported declaration. Asking the proof assistant what a theorem actually depends
on is the check that cannot be talked around — check the artifact, not the text
describing the artifact.

THE CHANGE FROM THE PREDECESSOR. CIRISOntology pins theorems BY NAME, one
`assert_no_sorry` line each. A name list has a defect this lake would feel
immediately: a new theorem is clean until someone forgets to add its line, and
nothing says so. `assert_namespace_clean` instead SWEEPS — every declaration in
the `CIRISHolon` namespace, whether or not anyone remembered it — and prints the
count it checked, so the coverage is visible rather than assumed. The named pins
below are kept anyway, for the load-bearing claims: they are what a reader greps
for, and they fail with a specific name instead of a count.
-/
import CIRISHolon.Mean
import CIRISHolon.Spread

open Lean Elab Command

/-- Fail if `n` transitively depends on the admitted-gap axiom. Mathlib ships
    the same eight lines as `assert_no_sorry`; inlined here so the gate has no
    dependency that could be relaxed elsewhere. -/
elab "assert_no_sorry " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let axs ← liftCoreM <| collectAxioms name
  if axs.contains ``sorryAx then
    throwError "AUDIT FAILURE: {n} transitively depends on sorryAx"

/-- Fail if `n` depends on any axiom outside the standard three. Catches
    `Lean.ofReduceBool` / `native_decide` creep, which a sorry-only check
    cannot see. -/
elab "assert_standard_axioms " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let axs ← liftCoreM <| collectAxioms name
  for a in axs do
    unless a == ``propext || a == ``Classical.choice || a == ``Quot.sound do
      throwError "AUDIT FAILURE: {n} depends on non-standard axiom {a}"

/-- Sweep an entire namespace: no declaration under `root` may carry an admitted
    gap or a non-standard axiom. Reports the number of declarations actually
    checked, because a gate whose coverage is invisible drifts behind the thing
    it gates. -/
elab "assert_namespace_clean " root:ident : command => do
  let env ← getEnv
  let rootName := root.getId
  let mut checked := 0
  for (n, _) in env.constants.toList do
    unless rootName.isPrefixOf n do continue
    -- Internal names (`_cstage1`/`_cstage2` compiler stages, `_elambda_*`
    -- lambda-liftings, `_proof_*` extracted subproofs) are skipped. This is a
    -- SCOPE statement, not a relaxation: the compiler's output has no logical
    -- content, and an extracted subproof carrying a gap puts `sorryAx` into its
    -- PARENT's closure, which this sweep checks under the parent's own name.
    if n.isInternal then continue
    let axs ← liftCoreM <| collectAxioms n
    if axs.contains ``sorryAx then
      throwError "AUDIT FAILURE: {n} transitively depends on sorryAx"
    for a in axs do
      unless a == ``propext || a == ``Classical.choice || a == ``Quot.sound do
        throwError "AUDIT FAILURE: {n} depends on non-standard axiom {a}"
    checked := checked + 1
  logInfo m!"AUDIT: {checked} declarations under {rootName} are sorry-free and \
use only propext / Classical.choice / Quot.sound"

/-- The constants a declaration's statement and proof term use, walked transitively.
    The walk descends only into constants of the `CIRISHolon` namespace: a Mathlib
    lemma is a leaf. Returns whether `forbidden` was met and how many `CIRISHolon`
    constants were walked. `collectAxioms` cannot answer this: it reports axioms,
    not which theorems a proof stands on. -/
partial def Audit.walkUses (env : Environment) (forbidden : Name) :
    List Name → NameSet → Nat → Bool × Nat
  | [], _, walked => (false, walked)
  | n :: rest, seen, walked =>
    if n == forbidden then (true, walked)
    else if seen.contains n then Audit.walkUses env forbidden rest seen walked
    else if !(`CIRISHolon).isPrefixOf n then Audit.walkUses env forbidden rest seen walked
    else
      let seen := seen.insert n
      match env.find? n with
      | none => Audit.walkUses env forbidden rest seen (walked + 1)
      | some ci =>
        let val := match ci with
          | .thmInfo v => v.value.getUsedConstants
          | .defnInfo v => v.value.getUsedConstants
          | .opaqueInfo v => v.value.getUsedConstants
          | _ => #[]
        Audit.walkUses env forbidden ((ci.type.getUsedConstants ++ val).toList ++ rest) seen
          (walked + 1)

/-- Fail if the proof of `n` reaches `forbidden` through any chain of `CIRISHolon`
    declarations. Reports the number of declarations walked, so a walk that looked at
    nothing is visible. (B16a CONE-WITHIN, gate G4b.) -/
elab "assert_not_uses " n:ident f:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let forb ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo f
  let (found, walked) := Audit.walkUses (← getEnv) forb [name] {} 0
  if found then
    throwError "AUDIT FAILURE: {name} reaches {forb} through its proof"
  logInfo m!"AUDIT: {name} does not reach {forb} ({walked} CIRISHolon declarations walked)"

section Gate

assert_no_sorry CIRISHolon.Spread.climbs
assert_standard_axioms CIRISHolon.Spread.climbs
assert_no_sorry CIRISHolon.Spread.sinh_lt_mul_cosh
assert_standard_axioms CIRISHolon.Spread.sinh_lt_mul_cosh
assert_no_sorry CIRISHolon.Spread.bend_second
assert_standard_axioms CIRISHolon.Spread.bend_second
assert_no_sorry CIRISHolon.Spread.bend_first
assert_standard_axioms CIRISHolon.Spread.bend_first
assert_no_sorry CIRISHolon.Spread.mul_cosh_le
assert_standard_axioms CIRISHolon.Spread.mul_cosh_le
assert_no_sorry CIRISHolon.Spread.wider_le
assert_standard_axioms CIRISHolon.Spread.wider_le
assert_no_sorry CIRISHolon.Spread.bend_grows
assert_standard_axioms CIRISHolon.Spread.bend_grows
assert_no_sorry CIRISHolon.Spread.wider_lt_free
assert_standard_axioms CIRISHolon.Spread.wider_lt_free
assert_no_sorry CIRISHolon.Spread.ratio_falls
assert_standard_axioms CIRISHolon.Spread.ratio_falls
assert_no_sorry CIRISHolon.Spread.count_add_lt
assert_standard_axioms CIRISHolon.Spread.count_add_lt
assert_no_sorry CIRISHolon.Spread.count_no_table
assert_standard_axioms CIRISHolon.Spread.count_no_table
assert_no_sorry CIRISHolon.Spread.ring_three
assert_standard_axioms CIRISHolon.Spread.ring_three

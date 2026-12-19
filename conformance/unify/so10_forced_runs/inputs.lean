/-
SO10-FORCED-1, gate G6 (not the target, and what enters). Written at the run, 2026-12-19, by the
CIRISHolon forward study. Run from `lean/`, with the frozen file's olean on LEAN_PATH (g6.sh):
  lake env lean ../conformance/unify/so10_forced_runs/inputs.lean

What it does (the stake, section 7, G6). For every theorem of the two namespaces of the frozen file
(`CIRISHolon.SO10ForcedDraft`, `CIRISHolon.SO10ForcedOwed`) and for the plant below, it walks the
constant closure of the theorem's TYPE: every constant the type names, and, for a constant of the
`CIRISHolon` namespace that is a definition, the constants of its type and value, transitively; a
constant outside `CIRISHolon` (Mathlib, core) is a leaf. Proofs are not walked.
* It REFUSES a theorem one of whose hypotheses (a binder of the type's forall telescope whose type is
  a proposition) has a closure that meets the forbidden set {smGen, target, plant, plant2, qnList},
  unless the theorem is `compare_target`, a plant theorem, or a count by `isGen`.
* It REPORTS, without refusing, which members of the inherited set I (the stake, section 2) the
  closure of each theorem's type contains.
Plant P-G6: `plantG6_af_chiral_iff`, `af_chiral_iff` with the added hypothesis
`(qnList bs : Multiset (ℤ × ℤ)) = smGen`, must be refused (1 refusal). Plant P-G6b: `af_chiral_iff`'s
closure must be reported to contain `hyper12` and `isospin4`.
-/
import CIRISHolon.SO10Forced

open Lean Elab Command Meta
open CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.SO10ForcedDraft

/-- Plant P-G6: the frozen `af_chiral_iff` with a hypothesis that names the target. -/
theorem plantG6_af_chiral_iff (bs : List Bool) (hl : bs.length = 16)
    (_hsm : (qnList bs : Multiset (ℤ × ℤ)) = smGen) :
    isAFC (accOf sts bs) = true ↔ bs = fA ∨ bs = cA :=
  af_chiral_iff bs hl

namespace G6

def inherited : List Name :=
  [``CIRISHolon.Forced.wordOf, ``CIRISHolon.SO10ForcedDraft.readQ6, ``CIRISHolon.StraightLine.isospin4,
   ``CIRISHolon.StraightLine.hyper12, ``CIRISHolon.StraightLine.charge6, ``CIRISHolon.StraightLine.Allowed,
   ``CIRISHolon.StraightLine.stepCount, ``CIRISHolon.Forced.target, ``CIRISHolon.Forced.smGen]

def forbidden : List Name :=
  [``CIRISHolon.Forced.smGen, ``CIRISHolon.Forced.target, ``CIRISHolon.SO10ForcedDraft.plant,
   ``CIRISHolon.SO10ForcedOwed.plant2, ``CIRISHolon.Forced.qnList]

/-- Theorems allowed to name the target in a hypothesis: the comparison, the plant theorems and the
    counts by `isGen`. -/
def exempt : List Name :=
  [``CIRISHolon.SO10ForcedDraft.compare_target, ``CIRISHolon.SO10ForcedDraft.plant_no_reading,
   ``CIRISHolon.SO10ForcedDraft.plant_fails, ``CIRISHolon.SO10ForcedDraft.count_plant,
   ``CIRISHolon.SO10ForcedDraft.plantCensus_eq, ``CIRISHolon.SO10ForcedOwed.plant2_no_afc,
   ``CIRISHolon.SO10ForcedOwed.plant2_count, ``CIRISHolon.SO10ForcedDraft.count_gen,
   ``CIRISHolon.SO10ForcedDraft.be_counts, ``CIRISHolon.SO10ForcedDraft.bn_counts,
   ``CIRISHolon.SO10ForcedOwed.prefix_generation_one]

/-- The closure: constants named by the expressions in `todo`, descending into `CIRISHolon`
    definitions (type and value) and into the types of other `CIRISHolon` constants. -/
partial def closure (env : Environment) : List Name → NameSet → NameSet
  | [], seen => seen
  | n :: rest, seen =>
    if seen.contains n then closure env rest seen
    else
      let seen := seen.insert n
      if !(`CIRISHolon).isPrefixOf n then closure env rest seen
      else match env.find? n with
        | none => closure env rest seen
        | some ci =>
          let more := match ci with
            | .defnInfo v => ci.type.getUsedConstants ++ v.value.getUsedConstants
            | .opaqueInfo v => ci.type.getUsedConstants ++ v.value.getUsedConstants
            | _ => ci.type.getUsedConstants
          closure env (more.toList ++ rest) seen

def closureOf (env : Environment) (e : Expr) : NameSet := closure env e.getUsedConstants.toList {}

def shortName (n : Name) : String := n.componentsRev.head!.toString

/-- The hypotheses of a theorem's type: the binders of its forall telescope whose type is a Prop. -/
def hypotheses (ty : Expr) : MetaM (List Expr) :=
  forallTelescope ty fun xs _ => do
    let mut hs := []
    for x in xs do
      let t ← inferType x
      if ← isProp t then hs := hs ++ [← instantiateMVars t]
    return hs

end G6

open G6 in
elab "#g6_report" : command => do
  let env ← getEnv
  let roots := [`CIRISHolon.SO10ForcedDraft, `CIRISHolon.SO10ForcedOwed]
  let mut names : Array Name := #[]
  for (n, ci) in env.constants.toList do
    if n.isInternal then continue
    unless roots.any (·.isPrefixOf n) do continue
    if let .thmInfo _ := ci then names := names.push n
  names := names.qsort (fun a b => a.toString < b.toString)
  names := names.push ``plantG6_af_chiral_iff
  let mut refusedFrozen := 0
  let mut refusedPlant := 0
  let mut afcHasHyperIso := false
  for n in names do
    let some ci := env.find? n | continue
    let cl := closureOf env ci.type
    let members := inherited.filter cl.contains
    let hs ← liftTermElabM <| hypotheses ci.type
    let mut bad : List Name := []
    for h in hs do
      let hc := closureOf env h
      bad := bad ++ (forbidden.filter hc.contains)
    let refused := !bad.isEmpty && !(exempt.contains n)
    if refused then
      if n == ``plantG6_af_chiral_iff then refusedPlant := refusedPlant + 1
      else refusedFrozen := refusedFrozen + 1
    if n == ``CIRISHolon.SO10ForcedDraft.af_chiral_iff then
      afcHasHyperIso := members.contains ``CIRISHolon.StraightLine.hyper12 &&
        members.contains ``CIRISHolon.StraightLine.isospin4
    let memStr := ", ".intercalate (members.map shortName)
    let badStr := ", ".intercalate (bad.eraseDups.map shortName)
    logInfo m!"G6\t{n}\thypotheses {hs.length}\t{if refused then "REFUSED (" ++ badStr ++ ")" else if bad.isEmpty then "ok" else "exempt (" ++ badStr ++ ")"}\tI: {if members.isEmpty then "none" else memStr}"
  logInfo m!"G6 summary\ttheorems walked {names.size - 1} (+1 plant)\tfrozen theorems refused {refusedFrozen}\tplant P-G6 refused {refusedPlant}\tP-G6b af_chiral_iff closure holds hyper12 and isospin4: {afcHasHyperIso}"
  let green := refusedFrozen == 0
  logInfo m!"G6: {if green then "GREEN" else "RED"} (0 frozen theorems refused)\tP-G6: {if refusedPlant == 1 then "CONVICTED" else "NOT CONVICTED"}\tP-G6b: {if afcHasHyperIso then "CONVICTED" else "NOT CONVICTED"}"

#g6_report

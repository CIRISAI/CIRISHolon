import Lean
import CIRISHolon.Planted

open Lean Elab Command

elab "assert_all_standard " ns:ident* : command => do
  let mut names : Array Name := #[]
  for n in ns do
    names := names.push (← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n)
  let env ← getEnv
  let walk : CollectAxioms.M Unit := names.forM CollectAxioms.collect
  let (_, s) := (walk.run env).run {}
  let bad := s.axioms.filter fun a => !(a == ``propext || a == ``Classical.choice || a == ``Quot.sound)
  unless bad.isEmpty do
    throwError "AUDIT FAILURE: the names depend on {bad}"
  logInfo m!"AUDIT: {names.size} names resolve; together they depend on {s.axioms} and on no other axiom"

assert_all_standard CIRISHolon.Planted.gap CIRISHolon.Planted.leans
assert_all_standard CIRISHolon.Planted.leans
assert_all_standard CIRISHolon.Planted.leansx

/- F3a (G6) gate G3: the converse is not smuggled in (conformance/unify/F3A_G6_STAKE.md, section 8).
A FRAGMENT, not a file to check alone: `audit_local.mjs` appends it to the generated, self-contained
`f3a_runs/ContactTurnAudit.lean` (after the body of `CIRISHolon/ContactTurn.lean`), and `plants.mjs` appends it to the
G3 plant. It walks the constants used by the proof terms (and statements) of the seven declarations named below,
transitively within the namespace `CIRISHolon.ContactTurn` (a constant outside it is a leaf), and fails if
`FrameInjMod32` or `kick_turn_iff_of_inj` is among them. `#print axioms` cannot see this: both are axiom-free. -/

open Lean Elab Command in
/-- The constants reached from `start`, walked within `pre`; returns the forbidden names met and the count walked. -/
partial def F3aDepWalk.walk (env : Environment) (pre : Name) (forbidden : List Name) :
    List Name → NameSet → List Name → Nat → List Name × Nat
  | [], _, found, walked => (found, walked)
  | n :: rest, seen, found, walked =>
    if seen.contains n then F3aDepWalk.walk env pre forbidden rest seen found walked
    else
      let seen := seen.insert n
      let found := if forbidden.contains n then n :: found else found
      if !pre.isPrefixOf n then F3aDepWalk.walk env pre forbidden rest seen found walked
      else
        match env.find? n with
        | none => F3aDepWalk.walk env pre forbidden rest seen found (walked + 1)
        | some ci =>
          let val := match ci with
            | .thmInfo v => v.value.getUsedConstants
            | .defnInfo v => v.value.getUsedConstants
            | .opaqueInfo v => v.value.getUsedConstants
            | _ => #[]
          F3aDepWalk.walk env pre forbidden ((ci.type.getUsedConstants ++ val).toList ++ rest) seen found
            (walked + 1)

open Lean Elab Command in
/-- `f3a_dep_walk n`: fail if the proof of `n` reaches `FrameInjMod32` or `kick_turn_iff_of_inj` through
declarations of `CIRISHolon.ContactTurn`; report the count walked, so a walk that looked at nothing is visible. -/
elab "f3a_dep_walk " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let pre := `CIRISHolon.ContactTurn
  let forb := [`CIRISHolon.ContactTurn.FrameInjMod32, `CIRISHolon.ContactTurn.kick_turn_iff_of_inj]
  let (found, walked) := F3aDepWalk.walk (← getEnv) pre forb [name] {} [] 0
  if !found.isEmpty then
    throwError "DEPWALK FAILURE: {name} reaches {found} through its proof ({walked} declarations walked)"
  logInfo m!"DEPWALK: {name} reaches neither FrameInjMod32 nor kick_turn_iff_of_inj ({walked} declarations walked)"

f3a_dep_walk CIRISHolon.ContactTurn.constant_kick_iff
f3a_dep_walk CIRISHolon.ContactTurn.affine_kick_iff
f3a_dep_walk CIRISHolon.ContactTurn.local_contact_frame_turn_iff
f3a_dep_walk CIRISHolon.ContactTurn.local_contact_frame_turn_spread_iff
f3a_dep_walk CIRISHolon.ContactTurn.delocal_frame_turn_iff
f3a_dep_walk CIRISHolon.ContactTurn.meet_frame_turn_iff
f3a_dep_walk CIRISHolon.ContactTurn.lone_frame_turn_iff

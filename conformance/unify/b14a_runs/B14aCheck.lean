import Lean

/-! # B14a: the two checking commands of gates G4 and G5

Run of the frozen stake `conformance/unify/B14A_SPECIES_STAKE.md` (frozen at 19c80c22).
Compiled by `local_route.sh` from `lean/` with
`lake env lean --root=../conformance/unify -o .lake/build/lib/b14a_runs/B14aCheck.olean`,
so that `SpeciesStatements.lean`, `BinderCheck.lean` and the plants import one instrument.

* `#stmt_check "<tag>" <fully qualified name> : <staked type>` (G4): if the name does not
  exist, prints `G4 <tag> ABSENT`. Otherwise it elaborates
  `example : <staked type> := by with_reducible exact @<name>`; if that elaborates with no
  error it prints `G4 <tag> SAME` and records the tag, else `G4 <tag> DIFFERENCE` (the
  elaboration error stays in the output, and the file exits nonzero).
* `#stmt_count` prints how many `#stmt_check` lines elaborated as SAME in this file.
* `#binders <name>` (G5): prints every instance-implicit binder of the constant's type and
  whether that binder's type mentions a binder named `S`, then `G5 <name>: <k> instance binder(s)`. -/

open Lean Elab Command Meta

namespace B14aCheck

syntax (name := stmtCheck) "#stmt_check " str ident " : " term : command
syntax (name := stmtCount) "#stmt_count" : command
syntax (name := bindersCmd) "#binders " ident : command

@[command_elab stmtCheck] def elabStmtCheck : CommandElab := fun stx => do
  let tag := stx[1].isStrLit?.getD "?"
  let id : TSyntax `ident := ⟨stx[2]⟩
  let ty : TSyntax `term := ⟨stx[4]⟩
  let n := id.getId
  unless (← getEnv).contains n do
    logInfo m!"G4 {tag} ABSENT {n}"
    return
  let before := (← get).messages.toList.filter (·.severity == .error) |>.length
  elabCommand (← `(command| example : $ty := by with_reducible exact @$id))
  let after := (← get).messages.toList.filter (·.severity == .error) |>.length
  if after == before then
    let okName := mkIdent (Name.mkSimple ("b14aG4ok_" ++ tag))
    elabCommand (← `(command| def $okName : Unit := ()))
    logInfo m!"G4 {tag} SAME {n}"
  else
    logInfo m!"G4 {tag} DIFFERENCE {n}"

@[command_elab stmtCount] def elabStmtCount : CommandElab := fun _ => do
  let env ← getEnv
  let k := env.constants.map₂.toList.filter (fun (n, _) => match n with
    | .str .anonymous s => s.startsWith "b14aG4ok_"
    | _ => false) |>.length
  logInfo m!"G4 COUNT {k} statement(s) elaborated as SAME in this file"

@[command_elab bindersCmd] def elabBinders : CommandElab := fun stx => do
  let id : TSyntax `ident := ⟨stx[1]⟩
  let n := id.getId
  let some c := (← getEnv).find? n
    | logInfo m!"G5 {n}: ABSENT"; return
  liftTermElabM do
    forallTelescope c.type fun xs _ => do
      let mut k : Nat := 0
      let mut sVars : Array Expr := #[]
      for x in xs do
        let d ← x.fvarId!.getDecl
        if d.userName == `S then sVars := sVars.push x
      for x in xs do
        let d ← x.fvarId!.getDecl
        if d.binderInfo.isInstImplicit then
          k := k + 1
          let mentionsS := sVars.any (fun v => d.type.containsFVar v.fvarId!)
          logInfo m!"G5 {n}: instance binder [{← ppExpr d.type}], mentions S: {mentionsS}"
      logInfo m!"G5 {n}: {k} instance binder(s)"

end B14aCheck

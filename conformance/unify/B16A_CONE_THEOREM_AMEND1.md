# B16a CONE-WITHIN amendment 1: what the result holds about the set

Committed alone. Stake: `B16A_CONE_THEOREM_STAKE.md`, frozen at `530c4e2b68bf0939bb174e40479f2f66b2ca1097`; its text is
not edited. Instrument `11ef6b31`, gate logs `7448771c`, results `11c67d12` (`B16A_CONE_WITHIN_RESULTS.md`, run 2 of 3).
Written 2026-12-19 by the forward study (Claude) after an independent reader's report on the stake and its result
(the reader's six points A1 to A6). No person has reviewed this amendment. Each of the reader's points was checked
here against the stake, `lean/CIRISHolon/ConeQuant.lean`, `lean/Audit/AxiomAudit.lean`, `b16a_runs/run2/reads.txt`
and `b16a_runs/logs/GATES.tsv`; where the reader is corrected below, the evidence is given.

This amendment corrects wording. It changes no statement, no proof, no name, no rule, no answer, no gate and no bar.
The only file it edits beside this one is the docstring of `cone_within` in `ConeQuant.lean`, items (c) and (d).

## What was seen when this was written

Everything below is sealed `after`:

- The five answers of run 2: MAIN PROVED-AS-STATED, ZERO ZERO-RECOVERED, JOINT JOINT-AS-STATED (11 of 11), NEED
  ALL-NEEDED (5 of 5), TIGHT TIGHT-BUT-REFL, each "1 of 3" (`B16A_CONE_WITHIN_RESULTS.md`, `run2/reads.txt`).
- The gate results: G0 to G7 and G4b green, every plant convicted (`b16a_runs/logs/GATES.tsv`).
- The reader's full report, and the results file.
- B14a's frozen stake (`B14A_SPECIES_STAKE.md`, frozen at `19c80c22` on branch `forward/m4-b`, not an ancestor of this
  branch), read for its treatment of the seven slow corners only.

## 1. What `cone_within` holds about the set (reader's A1: confirmed, with one correction)

**`cone_within` is the one-member arithmetic repeated for each `s`.** It fixes `c = sqrt(ZB/ZE)` once and bounds each
`s` separately: the proof applies `entry_bounds` to `D s` alone for each `s` (`ConeQuant.lean`, the body of
`cone_within`). `EffectiveConeWithin.positive` does not mention `s`, and `.common` is `∀ s`. So the theorem for a type
`S` says exactly what the theorem for `S = Unit` says, once for every `s`. Its only set content is that `ZE`, `ZB`
carry no `s` index: every member is bounded against the same `c`. Confirmed.

**The J statements, by case.** The free-pair statements are J1, J2, J6, J7, J8, J11; the stake's own section 12 row
M-LONE-READ-FOR-A-JOINT calls the free pair "not B14a's case". The measured-pair statements, the case GANTT.md:160
asks for, are J3, J4, J5, J10. J9 compares two pairs on one member and is not a set statement.

Statement by statement:

| J | one member alone holds | only the set holds | can it be false | plant |
|---|---|---|---|---|
| J1 (free) | every lone member passes: the pair `(ZE, ZB) = (t, x)` fits it (proof `⟨t, x, ht, hx, rfl⟩`) | nothing | no: the witness is the member itself | none |
| J2 (free) | nothing | two members share an exact free pair iff `x₁t₂ = x₂t₁`; this is the zero case of J7 with J8 | yes (a wrong iff) | none |
| J6 (free, see the correction) | nothing | `|x₁t₂/(x₂t₁) − 1| ≤ (e₁+e₂)/(1−e₂)`, a quantity defined only for two | yes | none |
| J7 (free) | nothing | for EVERY positive pair, `max(|R₁|, |R₂|) ≥ g`: the one statement with set content that no per-member bound gives | yes | `doubled_g_false` (G7), the only plant on any J |
| J8 (free) | nothing | `g` is attained (J7 is sharp) | yes | none |
| J11 (free) | its "each passes alone" is J1's vacuous pass, twice | J7 at `ρ = 1, 1/9`: `g = 4/5` | only through J7 | none |
| J3 (measured) | a member with `(x, t)` literally `(ZB, ZE)` has `R = 0` (by `simp`, no hypothesis) | nothing | no: an identity | none |
| J4 (measured) | against a fixed pair one member is a test that can fail | nothing | a pencil check of a witness | none |
| J10 (measured) | `x/t = c²/9` gives `R = −8/9` | nothing | a pencil check of one number | none |
| J5 (measured) | nothing | `|x₁/t₁ − x₂/t₂| ≤ c²(e₁+e₂)`: the triangle inequality on each member's own `x/t − c² = c² R` (`ratio_sub`) | yes | none |
| J9 (pairs) | one member, two pairs: `1 + R' = (1 + R)/(1 + κ)` | nothing (one member) | yes (a sign) | none |

So, **free pair**: one member alone holds nothing (J1: it always passes). The set holds `g` (J7, sharp by J8, with J2
its zero case) and the pair-free quotient (J6). **Measured pair**: one member alone holds its own equation
`x/t = c²(1 + R)` against the read pair, and that is the test (J4 shows it can fail; J10 gives one value of it; J3
says a member defined as the literal pair adds no cross equation). The set holds only what follows from those
equations taken two at a time: J5, the triangle inequality.

**Correction to the reader.** The reader says that for the measured pair J5 is the only statement with two members
against one pair. J6's hypotheses are J5's (`pair_within`'s binders plus `e₂ < 1`, `ConeQuant.lean`, `pair_within_free`):
two members against one pair, whether measured or fitted. It is filed under the free pair because its conclusion reads
no pair, which is the use section 13 item 3 makes of it ("with the pair not read apart from the members ... the test is
J6's pair-free quantity"). Under a measured pair J6 adds nothing to the two members' own equations: J5 is their
difference, J6 their quotient (`one_add_cross`). The reader's conclusion stands: for the measured pair the set test is
each member's own equation, repeated.

**What rule JOINT read.** Every JOINT row of `run2/reads.txt` is "in_file pinned": no rule reads any J beyond its
presence under the staked name and its axiom pin. That each J is the staked statement was matched by eye (section 4
of this amendment). So rule JOINT's answer "JOINT-AS-STATED (11 of 11)" means that the eleven staked constructions
typecheck as staked. It does not mean eleven facts about the set were tested: J1 and J3 cannot be false, J11's lone
passes are J1's, and of the rest only J7 has a plant that shows a wrong number would have been caught.

The stake's section 12 row M-LONE-READ-FOR-A-JOINT, section 6 items 2 and 3, and the results file's JOINT line are
read with this section.

## 2. "Fewer suffice" (reader's A2: confirmed)

The discharge of M-JOINT-NOT-MEASURED in section 12 ("Fewer suffice is claimed for the MATRICES only ...
`cone_within_spread`") rests on `cone_within_spread` and `cone_within_uniform`. No rule reads either: neither has a row
in `run2/reads.txt`, and they are named only in the axiom pins `AxiomAudit.lean:221` and `:222`. Each is a one-line
consequence of `cone_within`: `cone_within_uniform` is `(h.common s i j).trans (hF s)`; `cone_within_spread` is the
triangle inequality on two instances of `h.common` (`abs_le` and `linarith`). "Fewer suffice" for the matrices holds
because each member already carries its own bound against the shared pair; it adds no set content beyond section 1's.

## 3. The pair's common error, and members defined from the pair (reader's A3: confirmed)

**"The pair's common error" is in no two-member statement.** J9 (`cross_pair_shift`) has one member `(x, t)` and two
pairs. That the error is "common to every `R_s`" follows because `κ` is fixed by the two pairs alone and names neither
`x` nor `t`, so J9 instantiated for each member gives the same `κ`; no statement in the file has two members and a
common error. The shift is multiplicative on `1 + R`, not a common shift of `R`. No statement says how `eps` or the
centre `c²` of the conclusion move when the pair is replaced.

**"No member may be defined from `ZB/ZE`" is wider than J3.** J3 (`own_pair_cross_zero`) states only the literal case
`(x, t) = (ZB, ZE)`. A member with `D` defined as `c² I`, or `x/t` set to `ZB/ZE` by another route, is covered by no
statement. The wider ban is an obligation on the instantiation (section 13 item 2), stated by no theorem.

**The docstrings changed** (`ConeQuant.lean`, the docstring of `cone_within`; no statement, proof term or name touched;
`lake build CIRISHolon.ConeQuant` rebuilt, "Build completed successfully"):

Old (c):
```
    (c) no member's `x`, `t` or `D` may be DEFINED from `ZB / ZE` (`own_pair_cross_zero`:
        such a member's cross conjunct is empty);
```
New (c):
```
    (c) a member whose `(x, t)` is literally the pair's own `(ZB, ZE)` has cross residual
        0, so its cross conjunct is empty (`own_pair_cross_zero`, which states that literal
        case only); the wider ban, that no member's `x`, `t` or `D` be defined from
        `ZB / ZE` in any way, is an obligation on the instantiation, stated by no theorem
        here (B16a amendment 1);
```
Old (d):
```
    (d) `c²` is the read ratio `ZB / ZE`, not a true speed, and its error is common to
        every `R_s` (`cross_pair_shift`);
```
New (d):
```
    (d) `c²` is the read ratio `ZB / ZE`, not a true speed. Replacing the read pair by one
        whose ratio is `(1 + κ)` times it divides one member's `1 + R` by `1 + κ`
        (`cross_pair_shift`: one member, two pairs). `κ` names neither `x` nor `t`, so the
        same `κ` acts on every member when the statement is applied to each; no statement
        here has two members and a common error (B16a amendment 1);
```

The stake's section 2 ("the pair's own error is not in `f` (J9)"), section 6's closing paragraph ("J9: one `κ` moves
every `R_s` together"), section 12's M-JOINT-NOT-MEASURED row and section 16 ("its error is common (J9)") are read
the same way. The J9 docstring's "common to every member" and J1's "holds no common speed" and J6's "two readers hold
it and one cannot" are glosses, read as section 1 and this section state them; they are left as they stand.

## 4. The reader of an instantiation (reader's A4: confirmed)

The reader is in no statement and is read by no rule (`ConeQuant.lean` mentions it only in the docstring's items (a)
and (b); no row of `run2/reads.txt` names it). The stake's section 2 wording, "named here, because the types cannot
hold it", is loose: a type could carry a reader index. The honest wording: `cone_within` is a theorem over free
matrices and scalars, so it holds whatever reader the numbers come from. Nothing checks that `D`, `x`, `t`, `ZE` and
`ZB` of an instantiation share one reader (one run, one state, one `L`, one set of units). That is an obligation on
whoever instantiates the theorem (B16, with B12a, B13 and B14a supplying the numbers), named in the stake's sections 2,
6, 12 and 13 and in docstring items (a) and (b), and not discharged here. The stake's own "no theorem here proves the
reader does not matter; none is claimed" stands.

## 5. `P` in section 3.3, and how J1 to J11 were matched (reader's A5: confirmed)

**`P` is defined here** as the positivity binders of the members' and pairs' arguments (each `x`, `t`, and in J7 `ZE`,
`ZB`; in J9 `x`, `t`, `ZE`, `ZB`, `ZE'`, `ZB'`), excluding the shift `κ`. The staked sentence ("the positivity binders
of every argument") read literally includes `0 < κ` in J9. The Lean J9 has no binder on `κ` (its docstring: `0 < 1 + κ`
follows from `hκ`), and its `hx` is unused (`have _ := hx`). So the Lean J9 has fewer hypotheses than the literal staked
J9 and implies it: J9 as built is the staked form or stronger. A binder `0 < κ` would also drop every pair read too low,
which section 6's use of J9 (a signed error) does not intend.

**How the eleven were matched.** G4's comparator (`b16a_runs/statement_check.mjs`) compares only the signature of
`cone_within` and the four definitions of section 3.1. J1 to J11 were matched to section 3.3 by eye: by the runner
(the results file says so), and now by a second reader and by this amendment's author. J1 to J8, J10 and J11 are the
same (binders, conclusions and numerals; J2, J7, J8 take the four or six positivity binders; J6 takes `pair_within`'s
binders and `e₂ < 1`; J11 is over `ℝ`, the stake's "in rationals" being a comment). J9 is the same or stronger, as
above. Only J7 has a plant (G7, `doubled_g_false`).

## 6. Expected answers, and the slow corners (reader's A6: confirmed)

**The expected answers were checks of hand work done before the freeze.** The stake says so (section 3.2: "three
readers each worked it by hand and found it right, no machine has; it is what the run tests"; section 11; section 16:
"That the expected answers of MAIN, NEED and TIGHT are blind" is not claimed). The results file's table puts "expected"
beside "answer" without that label. Read it with this label: PROVED-AS-STATED is a machine check of a proof already
worked by hand, not a prediction. ALL-NEEDED, TIGHT-BUT-REFL and JOINT-AS-STATED likewise mean that the staked
constructions (N1 to N5, T-eps to T-mix, J1 to J11) typecheck; only an error in that hand work would have shown as a
different answer.

**Section 13 obligation 1 against J10.** Obligation 1 asks B14a to put every gapless pole under its reader in `S`, and
names the seven corners at a third of light's speed on the one-read-a-frame reader. J10 then gives each such member
`R = −8/9`, so `eps ≥ 8/9`; with `da`, `dc ≥ 0` (forced by their own hypotheses) its `coneBound` is at least
`c² · 8/9`, so no `F` useful for M4 exists for that set. The step from J10 to `f ≥ c² · 8/9`, and the corners'
`x/t = c²/9` (from `KeptLeak.kept_fixed`, taken as generated), are prose; no statement carries them. So obligation 1,
as written, with the corners in `S`, predicts the set fails on that reader. The stake does not say so; this amendment
does. The conflict is B14a's to resolve: B14a's stake is frozen separately (`19c80c22`) and treats the corners under
its own reader (it declares the forced reader from the frame's own start and names the seven in `LeftOut.slowCorner`
with the reason that they are massless only under the one-read-a-frame reader). That resolution is B14a's record and
is not checked here.

## What the result may be used for

B16 may use `cone_within` to turn measured residuals into a bound, member by member, against one `c`. It gives no
evidence that members share a cone: that is a joint read, B13's, and no rule of B16a tests it (stake section 4, JOINT;
section 16). The set-level content of the result is J5 (measured pair) and J7 (free pair) only, with J2, J6 and J8
their exact, quotient and attained forms.

## What this amendment does not change

The theorem `cone_within`, its statement and its proof; every statement, proof term and name in `ConeQuant.lean`; the
answer of every rule (MAIN PROVED-AS-STATED, ZERO ZERO-RECOVERED, JOINT JOINT-AS-STATED (11 of 11), NEED ALL-NEEDED
(5 of 5), TIGHT TIGHT-BUT-REFL, each 1 of 3, runs 1 and 3 owed); every gate (G0 to G7, G4b) and its plant; every bar
and every underived bar of section 7. The frozen stake's text is unchanged.

## Audit form (added to bring this file to `Audit/prereg_audit.py`; no content changed)

The lines below restate, in the form the repository's audit reads, what the text above and the stake already say.

witness: `CIRISHolon.ConeQuant.cone_within` (the theorem sections 1 and 2 read; unchanged)
witness: `CIRISHolon.ConeQuant.own_pair_cross_zero` (section 3, docstring item (c))
witness: `CIRISHolon.ConeQuant.cross_pair_shift` (J9; section 3, docstring item (d))
witness: `CIRISHolon.ConeQuant.doubled_g_false` (G7's plant on J7; section 1's table)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT.
- M-PLANT-OBS: the only plant on any J is `doubled_g_false` (G7), checked in the instrument that ran (section 1's table).
- M-PLANT-SECTOR: see the plants line below.
- M-BARE-CHARGE: not contacted; the keyword matches only the word "discharged" (section 4), and no charged pair is read.
- M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT: the three rows of the stake's section 12 that sections
  1 to 4 of this amendment read (section 1: the lone read; section 2: "fewer suffice"; section 4: the reader).

plants: G7's `doubled_g_false`, the only plant on any J, is nonzero in the sector it acts on: J7 at `x₁/t₁ = 1`,
`x₂/t₂ = 1/9`, `ZB/ZE = 5/9`, where both residuals are `4/5` in size, `g = 4/5` and `2g = 8/5` (the stake's G7 and
section 1's J11 row); it changes one term, `g` doubled. G7 fails if `doubled_g_false` is not checked (the stake's G7).
No plant is added, moved or changed by this amendment.

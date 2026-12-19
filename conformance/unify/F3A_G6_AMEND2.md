# F3a (G6) CONTACT-TURN, amendment 2: what the result holds (wording after an independent reading; no statement or answer changed)

Written 2026-12-19 by the forward study of F3a, after the read, on the frozen stake `conformance/unify/F3A_G6_STAKE.md`
(frozen at 4036538e) and its results file `conformance/unify/F3A_G6_CONTACT_TURN_RESULTS.md`. Committed alone. No
person has reviewed it. An independent reader of the result found the stake's quotable sentence (stake block
rule.DELOC, sections 1, 3.5c, 12 and 13) and the results file worded wider than the theorems. The theorems stand. This
amendment states what they hold, in one sentence that governs over the quotable sentence wherever the two differ.
Each of the reader's points was checked here against the statements in `lean/CIRISHolon/ContactTurn.lean` as built at
`cebe8bf5` (file sha256 `24d0c4f2...8d37`, unchanged since); Lean was not started for this.

## What was seen when this was written

All ten rules are scored (results file, commit `d392d0a4`): CLOSED, CONST, AFFL, MEMBER, DELOC, LONE, TAG and MEET
PROVED-AS-STATED (1 of 2); AFFINE SIGN-ONLY and FIBRES PENCIL (2 of 2), the two computed rules each made in two orders
(run 1 natural order with the packed key, run 3 reversed order with the sorted canonical key), byte-identical
histogram, triple count and digests. Run 2, CI's job "Object contract (Lean)" on a fresh runner, is owed: commit
`7205e131` on the branch asks CI for it, and no CI result is in the record. Gates G0 to G6 green, every gate plant
convicted (`09136d1d`, G2 and G3 after amendment 1).

## The reader's points, each checked against the statement

**1(a) The grid. Confirmed.** `delocal_frame_turn_iff`, `lone_frame_turn_iff` and `meet_frame_turn_iff` are stated
on `Z3 := ZMod 32 × ZMod 32 × ZMod 32` with the walk's own frame: `frameZ (t : Z3) := frame walkTurn ...` and
`drivenZ (m : ℤ × ℤ × ℤ) (k : Z3) := driven walkTurn ...`; the binders are `(Reach : Z3 → Z3 → Prop)`,
`(P : Pairing Z3) (x₀ : Z3)` and `(P : Pairing Z3) (A : Z3 → Z3 → Matrix ι ι ℂ)`, each with `(m : ℤ × ℤ × ℤ)`
universally bound. Only the two reach dichotomies, `lone_reach_dichotomy` and `meet_reach_dichotomy`, are stated for
any finite group: `{X : Type*} [AddCommGroup X] [Fintype X] [DecidableEq X]` with `(P : Pairing X)`. So "never" means
"on the walk's 32-grid, at every setting m in Z^3"; the right side reads m only modulo 32.

**1(b) "The turn" is a statement about reach. Confirmed.** The left side of each turn theorem is
`∀ k k' : Z3, Reach k k' → frameZ k' = drivenZ m k` (DELOC), with reach `loneKernel P x₀ A k' k ≠ 0` (LONE) and
`meetGenKernel P A p' (k, b) ≠ 0` read at `p'.1` (TAG). Reach is where the kernel, a matrix on the inner space, is
nonzero; no amplitude, weight or norm enters. "The turn" means: every mode the contact reaches from k has frame equal
to the driven frame at k, at every k.

**1(c) "Zero contact" is zero deviation. Confirmed.** `lonePos x₀ A x y := (if x = y then 1 else 0) +
(if x = x₀ ∧ y = x₀ then A else 0)` and `meetGenPos A x y := (if x = y then 1 else 0) + (if x.1 = x.2 ∧ y.1 = y.2
then A x.1 y.1 else 0)`: the contact is the identity plus a deviation, and the right side's `A = 0` is that deviation
zero, the contact being then the identity. One sharpening: the right side is `A = 0 ∧ (m mod 32) = (1, 1, 1)` under
`↔`, so the identity contact is the turn EXACTLY at the undriven setting, not only there: it is the turn there
(`g5_lone_undriven`, `g5_frame_undriven` instantiate it).

**1(d) The pair is read on the tagged walker. Confirmed, with one precision.** `meetReach P A k k' := ∃ b : X, ∃ p' :
X × X, meetGenKernel P A p' (k, b) ≠ 0 ∧ p'.1 = k'` quantifies the partner away, and `meet_frame_turn_iff`'s left
side `∀ k b : Z3, ∀ p' : Z3 × Z3, meetGenKernel P A p' (k, b) ≠ 0 → frameZ p'.1 = drivenZ m k` reads only `p'.1`:
the partner's incoming mode `b` ranges over all modes and its outgoing mode `p'.2` is never read. TAG is a statement
about the tagged walker. "The pair adds nothing to this" is looser than the stake's own words (rule.TAG: "A PROVED on
TAG IS NOT A RESULT ABOUT THE PAIR"); it is replaced below.

**The reader's "not a problem" list. One correction.** `3 ≤ Fintype.card X` is a hypothesis of
`meet_one_to_one_iff` and `meet_transfer_only_identity`, as the reader says, and also of `meetGen_one_to_one_iff`
(`(h3 : 3 ≤ Fintype.card X)`), which the reader's list leaves out; all three are MEET's, none is a turn statement,
and none of DELOC, LONE or TAG needs it. `[Nonempty ι]` is the only hypothesis of the two dichotomies and of
`lone_frame_turn_iff` and `meet_frame_turn_iff` beyond the types and the `Pairing`, whose existence on the grid is
proved (`pairing_exists`, `g5_pairing_grid`). The inner space `ι` is any finite type with decidable equality.
Confirmed.

**2. The results file. Confirmed.** Its section "What the Lean answers say" has "A PROVED on TAG is not a result about
the pair", and its quotable paragraph then says "The pair adds nothing to this". The two disagree; the second is
reworded to the tagged-walker form in the commit after this one. Its "expected" column shows PROVED-AS-STATED against
PROVED-AS-STATED: these were checks of work the signatures file had already typechecked (stake sections 19 and 20:
the statements were closed or typechecked before the freeze), not forward predictions, and the file will say so.

**3. What may be built on it, and the misquote. Confirmed, with one precision on MEMBER.** MEMBER
(`local_contact_frame_turn_iff`, `local_contact_frame_turn_spread_iff`) turns at setting m exactly when
`(s, m mod 32) ∈ signKicks`, and `signKicks` holds four pairs: kick `(0,0,0)` at `(1,1,1)`, and kicks `(0,16,16)`,
`(16,0,16)`, `(16,16,0)` at `(1,1,-1)`, `(1,-1,-1)`, `(1,-1,1)`. So plane-wave phases turn at four settings, as the
reader says; at the undriven one the kick is zero and no mode moves, so the driven settings a moving kick turns are
three.

## THE SENTENCE

This sentence governs over the stake's quotable sentence wherever the two differ (stake block rule.DELOC, sections 1,
3.5c, 12 and 13, and the results file):

> On the walk's 32-grid, at every setting m in Z^3, a contact that is the identity at every place but one place of one
> walker, or at every pair of places but the meeting places of a pair, with its deviation from the identity nonzero,
> applied once, does not put every mode it reaches in the driven frame's fibre: from every mode it reaches every mode
> but at most one. With zero deviation it does so exactly at m ≡ (1,1,1) mod 32. For the pair this is read on the
> tagged walker alone, the partner's incoming mode ranging over all and its outgoing mode not read. The repeated
> contact is untouched and is F3b's.

Against the reader's wording, three changes, each where a statement says something different: "only at" becomes
"exactly at" (the `↔` of 1(c)); "it reaches every mode but at most one" becomes "from every mode it reaches every mode
but at most one" (the `∀ k : X, ∃ u : X, ∀ k' : X, k' ≠ u → ...` of the dichotomies); "the partner's mode left free"
becomes the two clauses of 1(d). "Reaches" means the kernel is nonzero (1(b)).

## What may and may not be built on it

F3b and B4 may build on this: a contact of either localised class (one place of one walker; the meeting places of a
pair), applied once, on the 32-grid, does not turn the walk at any setting, and the identity contact turns it exactly
at the undriven setting.

They do NOT know from F3a: whether a repeated contact (the contact at every hop on the kept reader) can turn the walk;
whether a set-valued contact (terms beyond pairs) or a contact carrying a record can; anything about a joint read of
the pair (M-JOINT-NOT-MEASURED is not discharged and is G7's); anything off the 32-grid for the turn theorems; anything
about amplitudes.

The likeliest misquote, to be avoided: "no contact applied once can be the turn, and the pair was tested". The theorems
cover two localised classes only. MEMBER's plane-wave phases, local in position and not localised, DO turn, at four
settings (three moving kicks and the zero kick at the undriven one). The pair is read on the tagged walker alone, so
the pair as a pair was not tested for the turn.

## What this amendment does not change

No staked statement, rule, answer, gate, bar or plant. The ten answers stand as scored; every Lean declaration and its
pin stand; the stake and amendment 1 are not edited; `ContactTurn.lean` and every log are not touched. Section 13's
table is read with THE SENTENCE in place of the quotable sentence; its outcomes and the tasks that take them are
unchanged. Run 2 remains owed.

## Audit form (added to bring this file to `Audit/prereg_audit.py`; no content changed)

The lines below restate, in the form the repository's audit reads, what the text above already says.

witness: `CIRISHolon.ContactTurn.delocal_frame_turn_iff` (DELOC; points 1(a) to 1(c); unchanged)
witness: `CIRISHolon.ContactTurn.lone_frame_turn_iff` (LONE; point 1(c))
witness: `CIRISHolon.ContactTurn.meet_frame_turn_iff` (TAG; point 1(d))
witness: `CIRISHolon.ContactTurn.meet_reach_dichotomy` (TAG's reach; point 1(d))
witness: `CIRISHolon.ContactTurn.local_contact_frame_turn_iff` (MEMBER; point 3)

Hypotheses: this amendment constructs nothing. Each theorem's hypotheses are read from its statement, not constructed
here: `[Nonempty ι]` and a `Pairing` (constructed by `pairing_exists`, already in the library) for LONE and TAG; `hz`
and `hnz` for DELOC, constructed by the two dichotomies; `hone` or `hsupp` for MEMBER; `h3` for MEET only.

misfits: M-JOINT-NOT-MEASURED, M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG,
M-BARE-CHARGE, M-PROVENANCE-OVERREACH.
- M-JOINT-NOT-MEASURED: not discharged; G7's (section "What may and may not be built on it").
- M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT: point 1(d) and THE SENTENCE name the reader of TAG, the tagged walker
  alone, and say the pair as a pair is not read.
- M-PLANT-OBS, M-PLANT-SECTOR: no plant is added, moved or changed; see the plants line below.
- M-HOMOG: contacted only by the word "localised" and "local in position", which name the stake's two contact classes
  and MEMBER's class (stake section 3.5c); no homogeneity is assumed or read.
- M-BARE-CHARGE: not contacted; the keyword matches only the word "discharged", and no charged object is read.
- M-PROVENANCE-OVERREACH: the one digest named, `24d0c4f2...8d37`, is the sha256 of `ContactTurn.lean` as listed in
  `f3a_runs/read/SHA256SUMS` (the results file's kept list); it is cited for the file's bytes only, and the statements
  quoted here were read from the file in the worktree, which `git log` shows unchanged since `cebe8bf5`.

plants: no plant is added, moved or changed. The stake's G1 plants (a) to (g) stand as convicted at `09136d1d`, each
nonzero in the sector it acts on as the stake's section 8 states. A plant fails if it is not convicted (stake section 8);
none failed.

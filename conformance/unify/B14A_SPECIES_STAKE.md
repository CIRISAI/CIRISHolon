# B14a: the species set S, its membership, its extension and its plug into B16a. FROZEN 2026-12-19 under the research lead's standing approval

DRAFT 2, written 2026-12-19 by the forward study of GANTT task B14a (shell clock 2026-12-19 00:17 CST at the start
of this draft; the freeze records the shell's date at freeze). Draft 1 (ea2de78a) was attacked by three readers who
had not seen the plan; every hole they named is mended here or kept with its reason (section 17). Not frozen. No
person has reviewed it. Nothing is run. It changes nothing frozen and moves no GANTT row. This is a stake for Lean
statements and one record check, not for a kernel read: the instrument is the proof checker, plus one script over
the Study records for the membership rule. B14a needs nothing first (GANTT.md:163).

Two Lean files exist before this stake, both drafts no person has reviewed:

- `lean/CIRISHolon/SpeciesDraft.lean` (committed 34d65b46, one theorem added at ea2de78a, `charged_alone_not_cone`,
  :125). NOT imported by the root. Built here alone from `lean/` with `lake env lean CIRISHolon/SpeciesDraft.lean`:
  exit 0, no `sorry`, `#print axioms` on five theorems gives `propext`, `Classical.choice`, `Quot.sound` only.
- The PLUG signatures, `conformance/unify/b14a_runs/drafts/SpeciesPlugDraft.lean` (7f57d51c; it imports
  `CIRISHolon.ConeQuant`, which is not on this branch: fwd-base 11ef6b31 is not an ancestor of fwd-b HEAD, checked
  with `git merge-base --is-ancestor`). Typechecked from `fwd-base/lean` with `lake env lean`: exit 0, two `sorry`
  warnings, one per proof owed. The proofs are fixed terms (section 4.3), not searched for.

A scratch probe for draft 2 (`Mend2Probe.lean`, scratch area of this step, not committed) elaborated here with
`lake env lean`: E3, E4, E5 of section 3.2 build with their proofs; the statement-check form of section 8 (G4)
accepts `cone_sum_iff` against its staked type and REFUSES a copy with `[Nonempty P]` added (type mismatch); the
binder check of G5 prints the instance binder of that copy and of `finite_uniform`, and none for `cone_sum_iff`. This
is a look at the instruments before the freeze, said here (section 11).

**How this serves the level above.** B14a fixes what M4's "every relevant species" means: a declared set `S` with
its reader and its membership rule, so that B14 and B16a's frozen CONE-WITHIN state the cone as one claim about the
set against the one shared pair `ZE`, `ZB`. That claim is what holon-unify ("Does one rule of the walk give the
particles' masses and the strengths of the forces?") needs from the cone, and it is the relational ground the
mission's question about shared history asks for.

## The stake block

```
task: B14a
experiment: cone.b14a.species
status: frozen 2026-12-19 under the research lead's standing approval of that date ("You have the approval to autonomously freeze and run the program from here"); draft 2 as mended after three readers; unreviewed by a person
frozen_at: the commit that carries this line (the freeze commit, committed alone)
rule.LEAN.quantity: for each of the thirteen statements of section 3.1 (L1 to L10 in Species.lean; within_restrict, within_sum_iff, slow_member_eps in SpeciesCopies.lean), which of four grades holds at the run's generation-0 commit, read from G0's build outcome, G4's statement-check outcome and G1's axiom outcome (section 4.1)
rule.LEAN.answers: the 13-tuple of per-statement grades, each one of AS-STATED | ADDED(kind: nonemptiness, finiteness, decidability) | REFUTED (counterexample named) | NOT-DECIDED; summarised ALL-AS-STATED when all 13 are AS-STATED, else the tuple itself
rule.LEAN.expected: ALL-AS-STATED
rule.LEAN.chance: missing: the research lead rules no chances on this lane
rule.EXTEND.quantity: whether E1 to E5 of section 3.2 (SpeciesGen1.lean, committed in a commit after the generation-0 commit and not in it) build, whether the git blob id of lean/CIRISHolon/Species.lean is the same at the two named commits, and whether G4 finds 0 differences on L1 to L10 at the later commit
rule.EXTEND.answers: NOT-DECIDED | EXTEND-EDIT (the blob ids differ; the edit named) | EXTEND-FAILS (blob ids equal; an E statement does not build and no form adding one hypothesis of the three kinds builds) | EXTEND-ADDED (blob ids equal; every E builds, one or more only with one added hypothesis, kind named) | EXTEND-NO-EDIT (blob ids equal; E1 to E5 build as stated; 0 differences)
rule.EXTEND.expected: EXTEND-NO-EDIT
rule.EXTEND.chance: missing: the research lead rules no chances on this lane
rule.PLUG.quantity: with ConeQuant.lean in the built library of the run's commit: whether cone_within and cone_within_uniform carry an instance-implicit binder whose type mentions S (G5's binder check on the built constants), and whether the two fixed terms of section 4.3 elaborate at S := Species and at S := Bare (a one-constructor type with no instances)
rule.PLUG.answers: NOT-DECIDED (ConeQuant.lean not in the built library of the run's commit) | PLUG-ADDED (an instance binder on S is present, its class named: B16a's kind K2) | PLUG-FAILS (no instance binder on S, and a fixed term fails at Species or at Bare, the error named) | PLUG-AS-IS (no instance binder on S, and both fixed terms elaborate at Species and at Bare)
rule.PLUG.expected: NOT-DECIDED on this branch today (ConeQuant absent); PLUG-AS-IS when ConeQuant is present
rule.PLUG.chance: missing: the research lead rules no chances on this lane
rule.MEMBER.quantity: for each member (charged: GANTT.md:159 B5; transverse: GANTT.md:160 B8), over the records tied to that member's task by the frozen task match (section 4.4) with use role premise or test, in store fields/nature/holon, holon-documents and study/forward: the per-member answer, and for the set whether both are filled by one joint run (same run place, same reader); read by member_check.mjs
rule.MEMBER.answers: per member NO-CANDIDATE (0 premise or test records tied) | OWED (no record carries every criterion) | OWED-READER (a record carries every criterion but not the reader condition) | FILLED-BY-WORDS. For the set: NOT-READ (the checker crashes or a store does not parse) | NO-CANDIDATE (a member has 0 premise or test records and the other is not FILLED-BY-WORDS) | NONE-FILLED | CHARGED-ONLY | TRANSVERSE-ONLY | BOTH-FILLED-APART (both filled, not by one joint run) | BOTH-FILLED
rule.MEMBER.expected: NONE-FILLED (B5 has 6 premise or test ties and B8 has 2 today, section 11; no tied record is known to carry every criterion; no proof speaks of this quantity)
rule.MEMBER.chance: missing: the research lead rules no chances on this lane
rule.OBLIG.quantity: for each of B16a section 13's four obligations on B14a, what the committed files of the run's commit show, read by hand against the criterion section 4.5 gives for that item
rule.OBLIG.answers: per item MET | OWED-TO (the task named) | RULING-OWED (the research lead's)
rule.OBLIG.expected: item 1 OWED-TO B5, B8; item 2 OWED-TO B9, B10; item 3 MET; item 4 RULING-OWED
rule.OBLIG.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 2 this Mac, the local route (section 8, G0 and G1), files in the order Species, SpeciesCopies, SpeciesGen1, SpeciesPlug, plants last; run 1 and run 3 CI's Lean job "Object contract (Lean)" on the whole library with the axiom audit, on a fresh runner each, made only on the research lead's word to push (this lane does not push). MEMBER is a pure read of committed records: read twice on two checkouts of the same commits, outputs compared byte for byte. A run not made is named, and the rules are read from the runs made, marked "n of 3"; run 2 alone suffices to read every rule
rerun: from lean/: export PATH=/Users/macmini/.elan/bin:$PATH; bash ../conformance/unify/b14a_runs/local_route.sh (it elaborates Species.lean and SpeciesCopies.lean with lake env lean -o into lean/.lake/build/lib/CIRISHolon/, then the root file the same way, then SpeciesGen1.lean, SpeciesPlug.lean when ConeQuant is present, b14a_runs/SpeciesStatements.lean, b14a_runs/BinderCheck.lean, Audit/AxiomAudit.lean, and each plant, printing every exit code); from the repository root: node conformance/unify/b14a_runs/blob_check.mjs <gen0 commit> <gen1 commit>; node conformance/unify/b14a_runs/member_check.mjs
cost: writing the files and scripts by estimate under 3 hours, not timed; each Lean check seconds to minutes here (SpeciesDraft 12 s wall, the scratch probe 3.5 s); member_check minutes; CI's job, if the lead orders it, within its 60-minute cap (.github/workflows/verify.yml:75); no run over one hour
```

## 0. What is on record, read first

Each item below exists where named. The soundness table `study/forward/cone.b14a.species/SOUNDNESS.tsv` (commit
b067bb0b, 40 items, 345 checks) checked that each exists, its digests, its disputes and, for Lean, its axioms. Each is
taken as generated, not re-checked, and is listed again in section 14.

- **The theorem `S` plugs into on main.** `ContactEndToEnd.cone_iff_cross` (:101): for ANY type `S`, with no
  `Nonempty`, `Fintype` or `DecidableEq`, one pair `ZE ZB` with no index `s`, and seven hypotheses (`he`, `hb`, `ht`,
  `axis`, `symm`, `cyc`, `refl`): `EffectiveCone D (sqrt (ZB/ZE)) ↔ ∀ s, x s * ZE = ZB * t s`. Its consumer
  `contact_end_to_end` (:142) adds `cross` as a hypothesis. `independent_stiffness` (:128): the matter response does
  not select `ZB/ZE`. Same bytes as origin/main; elaborated here, standard axioms.
- **The predicate.** `RelationalEndToEnd.EffectiveCone` (:538): `0 < c` and every `D s` equal to `c² I`, one `c`. Over
  an empty type it holds with nothing to say (shown by `SpeciesDraft.empty_cone_vacuous`, :112).
- **B16a's frozen stake** (`B16A_CONE_THEOREM_STAKE.md`, frozen at 530c4e2b, the same bytes in this tree). Section 6:
  in the TYPES `S` enters only as the range of "for every `s`"; in the CONTENT through B14a. Section 5 item 3:
  `cone_within` carries no `Nonempty` or `Fintype`. Section 13: four obligations on B14a (graded by OBLIG, section
  4.5), one joint run for all members with one read of the pair (:655-657), and the routing of a PROVED-ADDED of kind
  K2 (`S` nonempty or finite) to B14a (:661). Its pencil J1 to J11 is checked by no machine.
- **The draft plan.** GANTT.md:163 (B14a), :159 (B5's criteria for the charged member), :160 (B8's), :166 (B13 →
  B14), :168 (B16). A draft no person has reviewed. Study's harvested task strings for B5 and B8 were taken from
  OLDER row texts (B8: "Track an independent gapless transverse pole a…"; B5: "Identify the massive charged pole,
  spin, statistics and residue"); the criteria below are GANTT.md's current rows, the task match is by prefix
  (section 4.4).
- **The audit page's proposal.** `END_TO_END_AUDIT_M4.md:282-322`: `inductive Species | charged | transverse deriving
  DecidableEq, Fintype`; neither pole identified on record (:301-314); a later pole joins as a NEW CONSTRUCTOR, and "a
  new constructor makes every proof by cases over Species ask for the new case" (:320). That last line is why this
  stake does not extend by constructors (section 3.2).
- **The record that bears directly, as a limit.** `cone.b16a.quantitative.set_or_member` (forward record, kind
  conclusion, strength open, from B16a draft 2): the common cone is a statement about the set; with a free pair one
  member holds no common speed, with a pair measured apart one member is already a test; a member defined from the
  pair has an empty cross conjunct; the pair's error moves every `R_s` together; a member at a third of the speed
  needs `eps ≥ 8/9`. The store ties it to B14a in the role `limit`, and this stake uses it as a limit: it bounds what
  the set may claim, and nothing here rests on it as a proof. Taken as generated, not re-checked.
- **Earlier work of this task.** 29 records in `study/forward/cone.b14a.species/records` (commit 8cdf4aa4; 12 hold, 17
  pending, 0 fail alone), written from SpeciesDraft at 34d65b46. The probe `SpeciesProbe.lean` (superseded).
- **The spine's own instance of a set holding what no member holds.** `Forced.corner_alone` (:140) with
  `corner_thirds_seven` (:130): read alone after one frame the three one-π corners hold 1/2, 1/2, 0; only the group
  holds 1/3. Orbit shares, not poles: they give no member of `S`.
- **The reader.** `ReadStack.kept_three_thirds` (:55) against `fresh_three_thirds` (:71); `KeptLeak.kept_fixed` (:135):
  `−4c + 4/(9c) = 0 ↔ c = 1/3`, which the file calls the slow corners' speed. CLAUDE.md ("The read's reader is
  forced"): the read's reader is one reader kept across the beat and turned at every hop; "with the read inside the
  frame light is the only massless thing; with one read a frame the seven other corners stay massless at a third of
  light's speed". CLAUDE.md, step 12: ours is "read from the frame's own start". These are algebra, counts and the
  record's wording, not pole reads.
- **The members' standing today** (store, measured; these are the records the stake has READ, not what member_check
  counts, which is section 11's). `effective_cone2.s2_4`: the nearest candidate for the charged member, the Q = −1/3
  outcome, is NOT-READ at L = 9 and 12 (step stability red). `rca_collective1.s4_2`: the transverse probe returns
  infer no dynamical transverse pole. `rca_gauge_cone1.s1_3`: rule G-GC2 missed, `Z_B` on y negative at L = 18, so no
  measured pair exists today. The first two are tied to B5 and B8 in the role `limit`; the third is tied under another
  section. member_check lists such records apart, as "against, the record says" (section 4.4).

**What no proof says.** No statement in `lean/CIRISHolon` (searched at b067bb0b) or in the two harvested CIRISStudy
stores for CIRISHolon or `study/forward` defines "pole identified" as a predicate, and none can hold a kernel read.
No theorem says which poles exist under which reader, or whether the seven slow corners are poles of `G_w` or of the
transverse propagator (M-SCREEN-SCOPE-UNSTATED: a statement about those trees). No census of gapless poles under the
forced reader is on record in those trees.

## 1. The question

GANTT B14a: define `S` in Lean as the species whose poles are identified (B5's pole and B8's transverse pole), so `S`
is never empty. What is the type `S`; what does membership require (a pole identified, with what evidence); how does
a later species extend it without changing earlier theorems; how does it plug into B16a's frozen statement?

The answer this stake puts up for test, in four lines:

1. **The type.** `Species`, an inductive type with one constructor per pole row GANTT.md:163 names, `Fintype`,
   `Nonempty`, cardinality 2.
2. **Membership.** In the types, by name. In content, a member is FILLED only when one record carries every criterion
   of its row (B5: seven; B8: six; quoted in section 4.4), states the forced reader at the frame's own start, and
   defines no `x`, `t` or `D` from `ZB/ZE`; and the SET is filled only when both members are filled by ONE joint run
   (the same run place, the same reader), as B16a section 13 asks. MEMBER reads the first parts by words; the J3
   condition and every FILLED-BY-WORDS are then opened by a person (section 4.4).
3. **Extension.** Never by a new constructor. A later generation is a new type `Species ⊕ P`; `Species.lean` is not
   edited; every earlier theorem stands and transports by restriction; the cone over `Species ⊕ P` is exactly the
   cone over `Species` AND over `P`, against ONE `c`. The CONTENT of a new generation is not built from parts: its B13
   and B14 lines are one joint run over the whole `Species ⊕ P` with one read of the pair, and generation 0's earlier
   `R_s` are not carried into generation 1's set claim (section 6).
4. **The plug.** `S := Species` enters `cone_within` as the range of `∀ s`, with no instance binder on `S`: no K2.

## 2. The thing studied, and its edges

**The thing is a type and a family of statements over it, in Lean, and one count over the Study records.** The type
`Species` and the statements of section 3 are about real matrices and real scalars indexed by `Species`. Their edges:

- **Membership in the types is not identification.** That `Species.charged` is a term says nothing about a pole of
  `G_w`. The types cannot hold a kernel read. What a member REQUIRES as evidence is rule MEMBER's, a read of the
  records, and no proof speaks of it.
- **The tension in GANTT.md:163.** "The species whose poles are identified" and "never empty" cannot both hold today:
  no record identifies either pole. Stating the cone over the subtype `{s // Identified s}` makes it vacuous today (an
  empty subtype, `empty_cone_vacuous`), which is M-VACUOUS-SUCCESS by construction; it is refused. The stake takes
  named slots: non-emptiness by construction, identification as a separate obligation read by MEMBER. The words
  "never empty" are met in the types only.
- **The set, not one member.** The content of `S` is that `ZE`, `ZB`, so `c²`, carry no index: the same pair for every
  member. `charged_alone_not_cone` shows one member's exact roundness does not give the set's cone. In content, under
  the declared pair case, the joint object that carries the test is the charged member against the pair read from
  the transverse response on the same state (B16a section 13 item 3); a second equation of content exists only if
  the transverse dispersion is read apart from B10's coefficients.
- **The reader.** Every member is read by the forced reader (one reader kept across the beat, turned at every hop)
  started at the frame's own start (CLAUDE.md, step 12; taken as generated, not re-checked), tagged
  `Species.reader` with the single constructor `Reader.forcedFixedStart`, whose doc names that start. The tag is not
  checked by the types; MEMBER checks that a filling record states it (section 4.4). A different reader is a
  different declaration of `S` (a new generation type), never a constructor added to `Reader`.
- **The pair case.** Declared `pairCase := measuredApart`: the pair is read from the transverse response apart from
  the members (GANTT.md:160, "independent of `Z_B/Z_E`"). A tag, not checked by the types.
- **Left out, with a reason.** `LeftOut.slowCorner (i : Fin 7)` names the seven corners that stay massless at a third
  of light's speed under the one-read-a-frame reader. `LeftOut.reason` gives the reason on record: they are not
  gapless under `S`'s declared reader, on which with the read inside the frame light is the only massless thing
  (CLAUDE.md, "The read's reader is forced"; `KeptLeak.kept_fixed`; taken as generated, not re-checked); if the
  one-read-a-frame reader were adopted, whether any is a member is the research lead's ruling. `WithSlowCorners :=
  Species ⊕ LeftOut` is defined, not adopted.
- **What is outside.** No walk, no kernel, no number from a run. No bound on any `D s`. The tolerance `F` of M4 is not
  this stake's (section 7).

## 3. The intended statements

### 3.1 Generation 0 (rule LEAN)

The run makes these edits, all named, in ONE commit (the generation-0 commit): renames `SpeciesDraft.lean` to
`lean/CIRISHolon/Species.lean` in namespace `CIRISHolon.Species`, with `LeftOut.reason` and the `Reader` doc as in
section 2; writes `lean/CIRISHolon/SpeciesCopies.lean` (namespace `CIRISHolon.Species.Copies`) holding the two copies
of B16a's section 3.1 (`crossResidual`, `EffectiveConeWithin`) and the three statements that use them; adds two
import lines (`CIRISHolon.Species`, `CIRISHolon.SpeciesCopies`) to `lean/CIRISHolon.lean`, so both files are in the
built library; adds every name below to the sweep of `lean/Audit/AxiomAudit.lean` and G1's plant to its self-test
block; writes `conformance/unify/b14a_runs/SpeciesStatements.lean`, `BinderCheck.lean`, `local_route.sh`,
`blob_check.mjs`, `member_check.mjs`, `member_phrases.txt` and the plants. `Species.lean` imports only
`CIRISHolon.ContactEndToEnd` and is never edited when ConeQuant lands. A PLANNED later edit, named here: when
ConeQuant reaches the branch, `SpeciesCopies.lean` and its root import line are removed in a commit of their own,
the three statements are restated in `SpeciesPlug.lean` on ConeQuant's constants (`slow_member_eps` then proved
from `ConeQuant.slow_member`, ConeQuant.lean:552), and G4 is run again against ConeQuant's fully qualified names.

```lean
inductive Species where
  | charged      -- B5: the pole of G_w(z, K) on the common read's state
  | transverse   -- B8: the gapless pole of the transverse propagator on the same state
  deriving DecidableEq, Fintype
instance : Nonempty Species
inductive Reader where | forcedFixedStart deriving DecidableEq   -- one kept reader, turned at every hop, from the frame's own start
def Species.reader : Species → Reader
inductive PairCase where | measuredApart | free deriving DecidableEq
def pairCase : PairCase := PairCase.measuredApart
inductive LeftOut where | slowCorner (i : Fin 7) deriving DecidableEq, Fintype
def LeftOut.reason : LeftOut → String
abbrev WithSlowCorners := Species ⊕ LeftOut

-- L1
theorem species_card : Fintype.card Species = 2
-- L2
theorem Species.forall_iff (p : Species → Prop) :
    (∀ s, p s) ↔ p Species.charged ∧ p Species.transverse
-- L3
theorem empty_cone_vacuous (D : Empty → Fin 3 → Fin 3 → ℝ) (c : ℝ) (hc : 0 < c) :
    EffectiveCone D c
-- L4
theorem species_cone_can_fail : ∃ (D : Species → Fin 3 → Fin 3 → ℝ), ¬ EffectiveCone D 1
-- L5
theorem charged_alone_not_cone : ∃ (D : Species → Fin 3 → Fin 3 → ℝ),
    (∀ i j, D Species.charged i j = if i = j then (1:ℝ)^2 else 0) ∧ ¬ EffectiveCone D 1
-- L6
theorem species_cone_iff_cross (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x Species.charged * ZE = ZB * t Species.charged ∧
       x Species.transverse * ZE = ZB * t Species.transverse)
-- L7
theorem cone_restrict {S T : Type*} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    (h : EffectiveCone D c) : EffectiveCone (fun s => D (ι s)) c
-- L8
theorem cone_sum_iff {S P : Type*} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔
      EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c
-- L9
theorem cross_sum_iff {S P : Type*} (t x : S ⊕ P → ℝ) (ZE ZB : ℝ) :
    (∀ s, x s * ZE = ZB * t s) ↔
      (∀ s, x (Sum.inl s) * ZE = ZB * t (Sum.inl s)) ∧
      (∀ p, x (Sum.inr p) * ZE = ZB * t (Sum.inr p))
-- L10
theorem finite_uniform {S : Type*} [Fintype S] (g : S → ℝ) : ∃ F : ℝ, ∀ s, g s ≤ F
```

In `SpeciesCopies.lean` (namespace `CIRISHolon.Species.Copies`; its `crossResidual` and `EffectiveConeWithin` are the
copies of B16a section 3.1, NOT ConeQuant's, and G4 checks the fully qualified names
`CIRISHolon.Species.Copies.EffectiveConeWithin` and `CIRISHolon.Species.Copies.crossResidual`):

```lean
-- L11
theorem within_restrict {S T : Type*} (ι : S → T) {D : T → Fin 3 → Fin 3 → ℝ} {c : ℝ}
    {f : T → ℝ} (h : EffectiveConeWithin D c f) :
    EffectiveConeWithin (fun s => D (ι s)) c (fun s => f (ι s))
-- L12
theorem within_sum_iff {S P : Type*} (D : S ⊕ P → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S ⊕ P → ℝ) :
    EffectiveConeWithin D c f ↔
      EffectiveConeWithin (fun s => D (Sum.inl s)) c (fun s => f (Sum.inl s)) ∧
      EffectiveConeWithin (fun p => D (Sum.inr p)) c (fun p => f (Sum.inr p))
-- L13
theorem slow_member_eps (x t ZE ZB eps : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (ht : 0 < t)
    (h : x / t = ZB / ZE / 9) (hc : |crossResidual x t ZE ZB| ≤ eps) : 8 / 9 ≤ eps
```

Thirteen statements are graded by rule LEAN: L1 to L13. Each has a full proof in the draft (SpeciesDraft.lean:48
to :222).

### 3.2 Generation 1, the example (`conformance/unify/b14a_runs/SpeciesGen1.lean`; rule EXTEND)

A file OUTSIDE the library, so that its placeholder is never read as a species. `Probe` is a one-constructor type
standing for "a pole identified later"; it is not a pole. It is committed in a commit AFTER the generation-0 commit
(the generation-1 commit), never in the same one.

```lean
import CIRISHolon.Species
open CIRISHolon.Species
inductive Probe where | p deriving DecidableEq, Fintype
abbrev Species1 := Species ⊕ Probe
-- E1
theorem gen1_to_gen0 {D : Species1 → Fin 3 → Fin 3 → ℝ} {c : ℝ} (h : EffectiveCone D c) :
    EffectiveCone (fun s => D (Sum.inl s)) c
-- E2
theorem gen1_iff (D : Species1 → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveCone D c ↔ EffectiveCone (fun s => D (Sum.inl s)) c ∧ EffectiveCone (fun p => D (Sum.inr p)) c
-- E3
theorem gen1_cone_iff_cross (D : Species1 → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species1 → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔
      (x (Sum.inl Species.charged) * ZE = ZB * t (Sum.inl Species.charged) ∧
       x (Sum.inl Species.transverse) * ZE = ZB * t (Sum.inl Species.transverse) ∧
       x (Sum.inr Probe.p) * ZE = ZB * t (Sum.inr Probe.p))
-- E4
theorem gen1_card : Fintype.card Species1 = 3
-- E5: the new generation carries the same reader
def Species1.reader : Species1 → Reader
  | .inl s => s.reader
  | .inr _ => Reader.forcedFixedStart
theorem gen1_reader : ∀ s : Species1, Species1.reader s = Reader.forcedFixedStart
```

What EXTEND tests, said plainly: the no-edit property of the LIBRARY FILE `Species.lean` and of L1 to L10. E1, E2
and E3 follow from `cone_restrict`, `cone_sum_iff` and `cone_iff_cross`, which are generic in `S`, so EXTEND is close
to a property of Lean's `Sum`; it answers the question's "without changing earlier theorems" and claims no more.
Downstream statements stated AT `Species` (B14's and B16's end statements) are restated at each generation; EXTEND
does not say they carry over (section 16).

### 3.3 The plug (`lean/CIRISHolon/SpeciesPlug.lean`; rule PLUG; only when ConeQuant is on the branch)

Imports `CIRISHolon.Species` and `CIRISHolon.ConeQuant`. The signatures below typecheck against fwd-base's built
library at 11ef6b31 (with `Species` restated in the scratch file), proofs owed as the fixed terms of section 4.3:

```lean
theorem species_cone_within (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : Species → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE))
      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s))
theorem species_cone_within_uniform (D : Species → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : Species → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : Species → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) (F : ℝ)
    (hF : ∀ s, coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) ≤ F) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE)) (fun _ => F)
```

The same two are also stated at `S := Bare` (`inductive Bare where | b`, no `deriving`, so no `Nonempty`,
`Fintype` or `DecidableEq` instance) in `b14a_runs/BinderCheck.lean`, with the same fixed terms: the positive
control of G5. If ConeQuant.lean is not in the built library of the run's commit, PLUG reads NOT-DECIDED and
neither file is written.

### 3.4 Candidates where a choice was open (decided here, before any look)

| choice | candidates | taken, and why |
|---|---|---|
| what `S` is | (a) an inductive of named rows; (b) the subtype `{s // Identified s}` of a predicate owed by B5, B8; (c) a structure of pole certificates; (d) no type, theorems over any `S` with a membership witness | (a), with identification read apart by MEMBER. (b) is empty today and the cone over it vacuous (M-VACUOUS-SUCCESS). (c) needs the certificate's fields, which are B5's and B8's to define and cannot hold a kernel read. (d) is what `cone_iff_cross` already is; it fixes nothing. |
| how a pole joins | (a) a new constructor (the audit's :320); (b) a new type `S ⊕ P` | (b): (a) edits `Species.lean` and every proof by cases over it. |
| where the reader, pair case and left-out poles sit | in the types (indexed families) or as tags | tags, said plainly unchecked by the types; the reader is checked in the records by MEMBER. |
| where the three statements on B16a's copies sit while ConeQuant is absent | (a) `Species.lean`; (b) `SpeciesCopies.lean`, root-imported, removal planned; (c) merge fwd-base 11ef6b31 first | (b): (a) would make `Species.lean` change when ConeQuant lands, breaking EXTEND's no-edit test; (c) merges a branch, which is the research lead's to order. |

## 4. The rules

**Gates and outcomes are apart.** A gate is about the INSTRUMENT only: its plant is convicted, the toolchain answers
(an exit code and its messages are obtained for every file), and its work count is above 0. Only a failed plant or an
instrument fault blocks reads, and the result says which gate and which rule. Everything a gate's instrument
MEASURES on the real files (a build result, a blob comparison, a statement difference, an instance binder, an axiom
list, a member answer) is an OUTCOME, and the rules below read the outcomes as branches. Every answer of every rule
can be reached with every gate green; section 8 says, for each gate, what instrument fault would block it.

### 4.1 LEAN

Each of L1 to L13 gets one grade, decided in this order (precedence REFUTED, then AS-STATED, then ADDED):

- grade REFUTED: the staked form's proof does not build, and a checked counterexample builds: the negation of the
  staked statement (instantiated as needed), proved in a file under `b14a_runs/refutations/`. Tried ONCE per statement
  whose staked proof fails, by the run author, before any added hypothesis is tried.
- grade AS-STATED: the staked statement builds (G0 outcome: exit 0, no error, no `sorry` on it), G4 finds it equal to
  the staked type, and its axioms are exactly `propext`, `Classical.choice`, `Quot.sound` (G1 outcome on the local
  route, and on CI's audit in any CI run made).
- grade ADDED(kind): not refuted, not as stated, and the staked form with ONE added instance hypothesis of one of three
  kinds (`[Nonempty _]`, `[Fintype _]`, `[DecidableEq _]` on a type variable of the statement) builds. The three are
  tried once each, in that order; the first that builds is the grade. No other hypothesis is searched.
- grade NOT-DECIDED: none of these.

The rule's answer is the 13-tuple; ALL-AS-STATED is its summary when every grade is AS-STATED. A tuple mixing grades
is reported as it is: nothing found is lost to NOT-DECIDED.

### 4.2 EXTEND

Read at the generation-1 commit, from G0's build outcome on SpeciesGen1.lean, G3's blob outcome and G4's outcome on
L1 to L10, in this order: blob ids of `lean/CIRISHolon/Species.lean` differ between the two named commits →
EXTEND-EDIT (the diff named). Else some E statement fails as stated: if each failing one builds with one added
hypothesis of the three kinds (tried once each) → EXTEND-ADDED, else EXTEND-FAILS. Else G4 finds 0 differences on
L1 to L10 → EXTEND-NO-EDIT. Else NOT-DECIDED.

### 4.3 PLUG

Only when ConeQuant.lean is in the built library of the run's commit; otherwise NOT-DECIDED, and the files of 3.3 are
not written. The proof text is fixed beforehand:

- `species_cone_within := cone_within D t x ZE ZB eps da ds dc dr he hb ht cross axis symm cyc refl`
- `species_cone_within_uniform := cone_within_uniform D t x ZE ZB eps da ds dc dr he hb ht cross axis symm cyc refl F hF`

(argument order as in ConeQuant.lean:173 and :325-335 at fwd-base 11ef6b31), written once at `Species` and once at
`Bare`. The outcomes read: G5's binder check on the built constants `CIRISHolon.ConeQuant.cone_within` and
`CIRISHolon.ConeQuant.cone_within_uniform` (every instance-implicit binder, and whether its type mentions `S`); and
the elaboration of the four fixed-term statements. An instance binder on `S` → PLUG-ADDED (class named), whether or
not the term elaborates at `Species` (where `Species`'s own instances would fill it: the case draft 1 could not
see). Else a fixed term fails at `Species` or at `Bare` → PLUG-FAILS (error named). Else PLUG-AS-IS. The plug at
`Species` is the type-level instantiation only; what is graded about binders is measured on the signature.

### 4.4 MEMBER

**The task match**, frozen: a use record is tied to the charged member when its `task` matches
`^(B5|CIRISHolon GANTT\.md B5:.*)$`, to the transverse member when it matches `^(B8|CIRISHolon GANTT\.md B8:.*)$`.
Spellings on record at this draft: "B5"; "CIRISHolon GANTT.md B5: Identify the massive charged pole, spin,
statistics and residue"; "CIRISHolon GANTT.md B5: On the common read's state, find the charged p…"; "B8";
"CIRISHolon GANTT.md B8: Track an independent gapless transverse pole a…". member_check prints, per member, every
distinct task text it matched, and the result notes that the older spellings were tied under older row texts.

**The records examined.** For each member: every statement record that holds under `study.py check` (the three
folders merged as the checker reads them) and is the `statement.record` of a use record tied to that member with
role `premise` or `test`. Records tied with role `limit` are listed apart under "against, the record says", with
their `says`, beside the verdict; they never count toward FILLED and are never cited as what the script counts.
Background and lesson ties are counted and not read. member_check prints, per member: tied records by role, records
examined, and records left out because the checker answered `fails` for them (left out and counted; that is not
NOT-READ).

**Standing**, in the format's own fields (format/study.schema.json): the statement has `held` = `asserted`,
`strength` ∈ {`proved`, `measured`}; no comparison record whose `statement` is it has `match` ∈ {`missed`,
`unclear`}; no link with `relation` ∈ {`contradicts`, `corrects`} has it as `to`.

**The criteria**, verbatim from GANTT.md (read at the frozen commit; a changed row text is reported and the phrase
list is not re-tuned). B5 (GANTT.md:159), seven: (1) "full-zone search" on "the common read's state"; (2)
"isolated"; (3) "nonzero residue"; (4) "stable projector overlap on L = 6 to 24"; (5) "spin from the projector under
rotations"; (6) "statistics from exchange"; (7) "residue with its bound". Draft 1 merged (3) and (7); they are kept
apart here. B8 (GANTT.md:160), six: (1) "full-zone search" on "the same state"; (2) "gapless"; (3) "residue"; (4)
"damping"; (5) "projector overlap"; (6) "independent of Z_B/Z_E". **The reader condition**, for both: the record
states the forced reader (one reader kept across the beat, turned at every hop) started at the frame's own start.
**J3**, for both: no `x`, `t` or `D` defined from `ZB/ZE`; not readable from words, owed to the person's opening.

**The phrase list**, frozen with this stake (committed verbatim as `member_phrases.txt`; matching is case-folded on
`says` and `when`; a line is met when any one of its alternatives occurs, separated by " | "):

```
B5.1  full-zone search | full zone search | full-zone scan | whole zone
B5.1s common read's state | common read state | common-read state
B5.2  isolated
B5.3  nonzero residue | non-zero residue | residue nonzero | residue non-zero
B5.4  projector overlap
B5.4L L = 6 to 24 | L=6..24 | L = 6..24 | L = 6-24 | L from 6 to 24
B5.5  spin from the projector | spin from projector
B5.6  statistics from exchange | exchange statistics
B5.7  residue bound | residue with its bound | bound on the residue
B8.1  full-zone search | full zone search | full-zone scan | whole zone
B8.1s same state | common read's state | common read state
B8.2  gapless
B8.3  residue
B8.4  damping
B8.5  projector overlap
B8.6  independent of Z_B/Z_E | independent of ZB/ZE | independent of the pair
R.1   forced reader | kept reader | one reader kept
R.2   turned at every hop | every hop
R.3   frame's own start | frame's start | fixed start
```

**Negation.** An occurrence does not count when one of `not`, `no`, `never`, `without`, `cannot`, `fails`,
`failed`, `missed`, `owed`, `NOT-READ`, `unread`, `absent` occurs within the four words before it, or the word
`not` within the two after it. That is a crude guard, said so; the person's opening is the real one.

**Per-member answer.** NO-CANDIDATE: 0 records examined. OWED: no examined record with standing meets every
criterion line of its row (B5: B5.1 to B5.7 with B5.1s and B5.4L; B8: B8.1 to B8.6 with B8.1s). OWED-READER: one
does, but none of those also meets R.1, R.2 and R.3. FILLED-BY-WORDS: one meets every criterion line and R.1 to R.3.

**The set answer.** NOT-READ if the checker crashes or a store does not parse. Else NO-CANDIDATE if a member is
NO-CANDIDATE and the other is not FILLED-BY-WORDS. Else NONE-FILLED, CHARGED-ONLY or TRANSVERSE-ONLY as the members
are. When both are FILLED-BY-WORDS: BOTH-FILLED if some filling record of each has a ground of role `run` whose ref
is a `place` with the same `repo`, `commit` and `path` as the other's (one joint run, one read of the pair) and both
meet R.1 to R.3; else BOTH-FILLED-APART: the joint is owed, and B13 and B14 cannot begin on the set. member_check
prints the run places and reader phrases it compared.

That is a read of words, not of physics (M-TAG-AS-PROPERTY): the result is reported as "the record says". Every
FILLED-BY-WORDS member and every BOTH-FILLED is opened by a person, who checks J3 and that the record is about the
pole, before any task treats it as identified. No proof speaks of this quantity.

### 4.5 OBLIG

B16a section 13's four obligations on B14a, each graded by hand from the committed files of the run's commit, with
the criterion fixed here:

1. *Declare `S` with its reader; include every gapless pole under it, or name a reason for each left out.* MET only if
   a committed census of gapless poles under the forced reader exists and every pole in it is a constructor of
   `Species` or of `LeftOut` with a reason on record. No such census is on record (section 0): OWED-TO B5, B8. The
   reader is declared (`Species.reader`), and the seven corners carry the reason on record that they are not gapless
   under `S`'s reader; that is recorded beside the grade and does not make it MET.
2. *No member defined from `ZB/ZE`.* MET only if every member's `x`, `t`, `D` is defined on record and none from the
   pair. None is defined in any file of this stake: OWED-TO B9, B10.
3. *Which case of B16a section 6.* MET if `pairCase` is defined in `Species.lean`. Recorded beside the grade: whether
   `S` holds one cross equation of content or two is OWED-TO B8, B10, B13.
4. *One `F` for the set.* MET only if a value of `F` with its derivation is committed. `F` is M4's and underived:
   RULING-OWED. `species_cone_within_uniform` states the form (when ConeQuant is present).

## 5. What the statements must NOT assume, and what B16 owes

**Not assumed** (checked by G4 against the staked types, and by G5's binder check):

- No statement over a type variable `S` carries `[Nonempty S]` or `[Fintype S]`, except `finite_uniform`, whose point
  is finiteness and which states it.
- No member's `x`, `t` or `D` is defined in any file of this stake, and none is defined from `ZB/ZE` (B16a J3). The
  files define no number from a walk, a pole or a read.
- The cone is not concluded from one member: L5 says it cannot be.
- No `ZE`, `ZB` carries an index `s` in any statement: the sharing is the content, and it is in every signature.
- `EffectiveCone` is never concluded from `EffectiveConeWithin` with positive bounds.

**An obligation on B16, not enforced by the types.** In Lean, `species_cone_iff_cross` and `species_cone_within`
can be instantiated at `Species` with any `D`, `x`, `t`. Nothing in the types stops an instantiation on an unfilled
slot. So: B16's results file must cite, for each `s` it instantiates, a MEMBER result of FILLED-BY-WORDS opened by
a person, and for the set a BOTH-FILLED; this stake hands that obligation to B16 and does not claim the types carry it
(section 16).

K2: if B16a's MAIN reads PROVED-ADDED with kind K2, `Species` supplies `Fintype` and `Nonempty` instances, so B16 needs
no change to `Species.lean`.

## 6. Which later tasks take which outcome

- LEAN ALL-AS-STATED, EXTEND-NO-EDIT: B14 owes `R_s` within B16a's `ε` for `charged` and `transverse`, from ONE joint
  run with one read of the pair (B16a :655-657); B16 instantiates `species_cone_iff_cross` (or `species_cone_within`
  once PLUG reads PLUG-AS-IS) under section 5's obligation. A pole identified later is a new file `SpeciesN.lean`
  with `Species ⊕ P`, and nothing earlier in the library is edited. Its CONTENT is not added beside earlier reads: its
  B12b, B13 and B14 lines are ONE joint run over the whole `Species ⊕ P` with one read of the pair, and generation 0's
  earlier `R_s` are not carried into generation 1's set claim. This qualifies GANTT.md:163's "adds its own B13 and B14
  line", as `set_or_member` already does: the line is added to ONE joint run, not run beside it.
- LEAN tuple with an ADDED(kind): the added hypothesis goes to B14a's next draft; that statement is restaked on the
  form that builds; the others stand as graded.
- LEAN tuple with a REFUTED: the refuted statement is withdrawn; B14 and B16 do not use it.
- EXTEND-EDIT: the edit is named; the extension route is restaked (candidate (c) or (d) of section 3.4).
  EXTEND-ADDED: the hypothesis goes to B14a's next draft. EXTEND-FAILS: the `Sum` route is withdrawn.
- PLUG-ADDED: K2 goes to B14a, met by the instances `Species` already carries; B16a's MAIN is read with it.
  PLUG-FAILS: the error goes to B16a. PLUG NOT-DECIDED: B16 waits on ConeQuant reaching the branch.
- MEMBER NONE-FILLED or NO-CANDIDATE: both slots stay named and unfilled; B16 cannot meet section 5's obligation; the
  task stands at "type defined, membership owed to B5 and B8". CHARGED-ONLY or TRANSVERSE-ONLY: the filling record is
  opened by a person; B13 and B14 do not begin on the set. BOTH-FILLED-APART: the joint run is owed to B5, B8, B13
  before B13 and B14 begin on the set. BOTH-FILLED: a person opens both records and the shared run before B12b, B13
  use them.
- OBLIG: each item OWED-TO or RULING-OWED is routed to the task or the research lead named.

## 7. The bars, each derived or listed as underived

| bar | value | derivation |
|---|---|---|
| cardinality of generation 0 | 2 | GANTT.md:163 names two rows; `species_card`, SpeciesDraft.lean:48 |
| criteria per member | 7 and 6, plus the reader condition (3 lines) | GANTT.md:159 (seven phrases, counted verbatim), GANTT.md:160 (six); the reader from CLAUDE.md ("The read's reader is forced") and B16a section 13 |
| a member at a third of the speed | `eps ≥ 8/9` | `slow_member_eps`, SpeciesDraft.lean:213; B16a J10 (B16A_CONE_THEOREM_STAKE.md section 6 item 1) |
| statements compared by G4 | 18 (L1 to L13, E1 to E5); 20 with the PLUG pair when ConeQuant is present | counted from sections 3.1 and 3.2, 3.3 |
| statement differences for AS-STATED | 0 | EXACT: the staked type is the statement |
| axioms | the three standard | EXACT; CLAUDE.md ("every file checks with zero errors and no `sorry`"), lean/Audit/AxiomAudit.lean |
| M4's one tolerance `F` | none | underived, for the research lead; B16a section 7 lists it underived too |

No bar comes from a number already seen; this stake reads no number from a run.

## 8. Gates, each with its planted fault

Each gate is about its instrument (section 4). Each plant changes one thing and is nonzero in the sector it acts on,
named beside it; each states the instrument outcome that blocks reads.

- **G0 the build instrument.** The local route (`local_route.sh`): from `lean/`, `lake env lean -o
  .lake/build/lib/CIRISHolon/<F>.olean CIRISHolon/<F>.lean` for `Species`, `SpeciesCopies` and the root file, one at a
  time, so later files can import them, then `lake env lean` on each further file, every exit code and message
  printed. Only Lean's own messages count; lake's "manifest out of date" line is printed and not counted, and the
  Mathlib revision actually loaded (`lean/.lake/packages/mathlib` HEAD) is recorded per run. Plant
  `plants/SpeciesLoneCross.lean`: L6 with the right side cut to the first member's equation alone, proof unchanged;
  nonzero in the transverse conjunct. BLOCKS (LEAN, EXTEND, PLUG) if this plant exits 0, or if any file yields no
  exit code. The build results on the real files are LEAN's and EXTEND's outcomes. If `lake env lean -o` is refused
  on this Mac, that is an instrument fault named in the result, and the reads wait on CI.
- **G1 the axiom instrument.** The local route runs `lake env lean Audit/AxiomAudit.lean` after G0's oleans, with every
  name of 3.1 in the sweep. Plant, in AxiomAudit.lean's own self-test block after `assert_namespace_clean`, as
  `planted_gap` is (:182-204): `axiom planted : False` and `theorem species_card_planted : Fintype.card Species = 2 :=
  planted.elim` in `CIRISHolon.AuditSelfTest`, with `#guard_msgs` expecting the error "AUDIT FAILURE:
  CIRISHolon.AuditSelfTest.species_card_planted depends on non-standard axiom CIRISHolon.AuditSelfTest.planted".
  Nonzero in the axiom list. BLOCKS LEAN if AxiomAudit.lean does not exit 0 because of that guard (the audit did not
  refuse `planted` by name). The axiom lists of the real names are LEAN's outcome. On CI the same file runs in the
  Lean job, made only on the lead's word.
- **G2 non-vacuity of the plant set.** Plant `plants/EmptyCanFail.lean`: L4 stated over `Empty`; nonzero in the empty
  index, where L3 proves the opposite. BLOCKS LEAN if it exits 0. (L4 and L5 themselves are graded by LEAN.)
- **G3 the blob instrument.** `blob_check.mjs <c0> <c1>` prints `git rev-parse <c>:lean/CIRISHolon/Species.lean` for
  the two named commits and refuses if `c0 = c1` or `c0` is not an ancestor of `c1`. Plant: on a scratch branch, a
  commit `c1'` after `c0` that changes one byte of `Species.lean` (a space in a comment); nonzero in the file's bytes.
  BLOCKS EXTEND unless `blob_check.mjs c0 c1'` reports the blobs differ, and unless it refuses `c0 c0`. The blob
  comparison on the real commits is EXTEND's outcome.
- **G4 the statement instrument.** `b14a_runs/SpeciesStatements.lean`, frozen at the run's first commit, holds one
  `example : <staked type> := by with_reducible exact @<fully qualified name>` for each of the 18 statements (L1 to
  L13 by `CIRISHolon.Species.*` and `CIRISHolon.Species.Copies.*`, E1 to E5 by the SpeciesGen1 names), and the PLUG
  pair when ConeQuant is present (20). The staked type is section 3's text with the binders written as `∀`. An
  `example` that fails is a difference; a name that does not exist is "absent". The file prints its count of
  `example`s elaborated. Plant: a copy of L8 with `[Nonempty P]` added, checked against L8's staked type; nonzero in
  the binder list (the scratch probe saw this refused). BLOCKS (LEAN, EXTEND, PLUG) if the plant is not reported as a
  difference, or if fewer examples are elaborated than the count of section 7.
- **G5 the binder instrument.** `b14a_runs/BinderCheck.lean`: a `MetaM` `#eval` that prints every instance-implicit
  binder of a named constant and whether its type mentions the `S` binder, run on `cone_within`, `cone_within_uniform`
  (when ConeQuant is present) and on `finite_uniform` and `cone_sum_iff` always; plus the fixed terms at `Bare`.
  Plant: a copy of `cone_within`'s signature with `[Nonempty S]` added (proof `sorry`, in the plant file only); nonzero
  in the binder list. BLOCKS PLUG if the binder check does not list the plant's binder, or does not list
  `finite_uniform`'s `[Fintype S]` (a known positive), or lists any for `cone_sum_iff` (a known negative).
- **G6 member_check.** Plants in a scratch copy of the forward folder, each held, strength measured, each tied by a
  use record of role `test`: R+ for each existing spelling of each member (three for B5, two for B8), carrying every
  criterion line and R.1 to R.3; R− the B5 R+ with line B5.7 removed; R-neg the B5 R+ with "statistics from exchange"
  written as "statistics not from exchange"; R-reader the B5 R+ with R.1 to R.3 replaced by "a fresh reader each
  frame"; R-apart a B5 and a B8 R+ whose run grounds name different places. Nonzero in the first member's row, the
  reader lines and the run place. BLOCKS MEMBER unless each R+ reads FILLED-BY-WORDS, R− and R-neg read OWED,
  R-reader reads OWED-READER, R-apart reads BOTH-FILLED-APART and the matching R+ pair with one place reads
  BOTH-FILLED; and unless, on the REAL stores, the count of records tied to each member over all roles and spellings
  is above 0 (today 18 for B5 and 9 for B8; a 0 is the spelling fault draft 1 had). A per-member count of 0
  premise or test records on the real stores is not a gate fault: it is the answer NO-CANDIDATE.
- **G7 second instrument** (section 9): its file builds with the 3 standard axioms, and it refutes the G0 plant's
  statement. BLOCKS no rule; a disagreement with LEAN, EXTEND or PLUG is reported, not resolved.

## 9. The second instrument, made separately

A separate agent, given only: the 13 LEAN signatures (L1 to L13, with the copies' two definitions), E1 to E5 as
signatures, the PLUG pair only when ConeQuant is on the branch (otherwise its PLUG part is NOT-DECIDED in step with
the rule), and the plant statement of G0 marked "prove or refute". It writes
`conformance/unify/b14a_runs/second_blind/SpeciesIndep.lean` with its own proofs, without seeing `SpeciesDraft.lean`.
Its proofs must build; it must refute the G0 plant with a checked counterexample; its grades are compared with LEAN's,
EXTEND's and PLUG's.

For MEMBER, the second reading is by a person or a separate agent who chooses its own records: every record tied to
B5 or B8 in ANY spelling and any role, from the three folders, read by hand against GANTT.md:159-160 and the reader
condition. It reports how many it read, its per-member answer and its set answer. Disagreement with the script is
reported, not resolved by either side.

## 10. Runs, surprises, cost

Three runs (block). The Lean checks are deterministic; what is varied is the machine (this Mac, a CI runner, a fresh
runner) and the build route (each file alone against whole library from caches). Runs 1 and 3 need a push and wait on
the research lead's word; run 2 alone reads every rule, marked "1 of 3". MEMBER is a pure read of committed records,
made twice on two checkouts and compared byte for byte.

**Surprises large enough to run again:** any REFUTED or ADDED in LEAN's tuple; EXTEND other than EXTEND-NO-EDIT;
PLUG-ADDED or PLUG-FAILS; MEMBER other than NONE-FILLED (a record that says a pole is identified would be new: run
member_check again on a fresh checkout and have the record opened by a person); runs disagreeing on any rule.

**Cost:** writing by estimate under 3 hours; each check seconds to minutes; CI within its cap. No run over one hour.

## 11. Seen when this was written (every comparison here is `after` for these)

- The draft builds here alone with standard axioms (LEAN's statements, in the draft's one file with the copies; the
  split of section 3.1 is not built). This is a look at LEAN before the freeze, said here.
- The scratch probe (draft 2): E3, E4, E5 build; G4's form accepts `cone_sum_iff` and refuses the `[Nonempty P]`
  copy; G5's check lists `[Nonempty P]` on the copy and `[Fintype S]` on `finite_uniform`, nothing on `cone_sum_iff`.
  A look at the instruments, said here.
- The PLUG signatures typecheck against fwd-base's library at 11ef6b31; the fixed terms were not elaborated. The text
  of `cone_within` at `fwd-base/lean/CIRISHolon/ConeQuant.lean:173` carries no binder on `S`. That is a look at the
  source, not at the built constant.
- MEMBER, counted from the stores at this draft by the task match of 4.4: B5 ties 18 (premise 5, test 1, limit 10,
  background 2); B8 ties 9 (premise 1, test 1, limit 5, background 1, lesson 1). So member_check would examine at most
  6 records for B5 and 2 for B8. None of the records the stake has read (section 0) carries the criteria; the 8
  premise or test records were not read against the phrase list. member_check is not written.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT (MISFITS.md:96) | Show that one thing alone can hold the staked quantity, or stake the set. | Testing the first member's cross equation alone and calling it the common cone; "tested species by species" read as each species alone; filling the two members from two unrelated records. | In the TYPES the set is guarded by L5 (`charged_alone_not_cone`), G0's plant (L6 cut to one member) and G7's refutation of it. In CONTENT, under the declared pair case `measuredApart`, the joint that carries the test is the charged member against the pair read from the transverse response on the same state; BOTH-FILLED does not by itself give two equations of content, and which case holds is owed to B8, B10, B13 (section 2, OBLIG item 3). MEMBER's set answer asks for one joint run (BOTH-FILLED against BOTH-FILLED-APART). The no-gos of `RelationalEndToEnd.lean` (`frame_boundary_schedule_one_class` :125, `stationary_mixing_requires_distinct_reductions` :144, `heavyDoublet_comm_det` :158, `rank_one_no_CP` :179) are about mixing and CP under external one-body schedules; this plan searches no such space, so none refuses it. `Forced.corner_alone` (:140) is cited for the shape. |
| M-READER-LEFT-OUT (MISFITS.md:97) | Name the reader, kept or fresh, across what, and what is dropped. | Declaring `S` without its reader; letting a record on another reader fill a member. | The reader is in the declaration (`Species.reader`, the forced reader from the frame's own start) and in MEMBER: a filling record must state it (R.1 to R.3), else OWED-READER; G6's R-reader plant. E5 carries the reader to generation 1. The seven corners, massless only under the one-read-a-frame reader, are named in `LeftOut` with that reason. The types do not check the tag (section 16). |
| M-JOINT-NOT-MEASURED (MISFITS.md:98) | Measure the joint, or say nobody did; for a derivation, state the joint object. | Reading the members one at a time; carrying generation 0's `R_s` into generation 1's set. | The joint object is stated in the types (L6, E3; L8, E2, L5). MEMBER asks for one run place shared by both filling records. Section 6: each generation's B13 and B14 are ONE joint run over the whole set with one read of the pair. Not claimed (section 16): nobody has measured any `R_s` or the joint of the reads. |
| M-POPULATION-CHOICE (MISFITS.md:34) | Declare the population rule; name every exclusion. | `S = {charged, transverse}` silently leaving out the seven corners that would break the bound (`eps ≥ 8/9`). | `LeftOut.slowCorner` names each of the 7 with the reason on record; `WithSlowCorners` defined; `slow_member_eps` states the cost of admitting one; OBLIG item 1 stays OWED until a census exists. Not claimed: that `S` is complete. |
| M-VACUOUS-SUCCESS (MISFITS.md:43) | A verifier asserts its work count; a claim over nothing passes for free. | The subtype of identified poles; a member check that examines zero records and reads NONE-FILLED for free. | Section 3.4 refuses the subtype; L3, L4; G2's plant; G4 prints its count and blocks below 18; MEMBER prints per-member counts, G6 blocks on 0 tied records, and 0 examined is NO-CANDIDATE, never NONE-FILLED. |
| M-JOINT-PASS-REGION (MISFITS.md:14) | A conjunction never shown satisfiable cannot be met; a per-member bound lets the set pass free. | Each member carrying its own `eps_s`. | One `F` for the set (`species_cone_within_uniform`); `finite_uniform` shows finiteness alone gives a contentless bound. |
| M-SPINE-UNREAD (MISFITS.md:94) | Read the spine; do not test what it proves. | Re-proving `cone_iff_cross`. | L6 and E3 are `cone_iff_cross` instantiated, not re-proved; section 0. |
| M-TAG-AS-PROPERTY (MISFITS.md:31) | A verdict from metadata is a lookup, not a measurement. | Reading MEMBER's phrase match, or the tags, as identification. | MEMBER reports FILLED-BY-WORDS, "the record says"; a person opens every filled member; section 9's hand reading chooses its own records. |
| M-INEQUALITY-READ-AS-EQUALITY (MISFITS.md:58) | A bound stated as an equality claims more. | Reading `species_cone_within` as giving `EffectiveCone`. | Section 5, last item; PLUG's conclusion is `EffectiveConeWithin`. |
| M-BOUND-HYPOTHESIS-UNMET (MISFITS.md:59) | Citing a theorem is not constructing its hypotheses. | Saying `S` "discharges" anything of `cone_iff_cross`. | Section 5: free reals only; B16's instantiation obligation stated. |
| M-CONTROL-CANNOT-FAIL (MISFITS.md:73), M-PLANT-OBS (:12), M-PLANT-SECTOR (:15) | Every control states its failing outcome; a plant is made for this instrument. | Gates that are the rules' own success conditions; a plant on a different instrument (G1's outside the audit; G3 on a copy; G5 at `Empty`). | Section 4: gates about instruments, outcomes read as branches. G1's plant sits in the audit's own self-test; G3's plant is a commit on the real file; G5 measures binders on the built constant with known positives and a negative. |
| M-BAR-FROM-THE-READ (MISFITS.md:13) | A bar never comes from the read it grades. | Taking `F` from residuals already seen; tuning the phrase list after reading records. | `F` underived; the phrase list is frozen in this stake. |
| M-SCREEN-SCOPE-UNSTATED (MISFITS.md:69) | "Not on record" is about the trees searched. | Saying no pole is identified anywhere. | Section 0 names the trees; MEMBER names its three folders and its task match. |
| M-PROVENANCE-OVERREACH (MISFITS.md:49) | A pin names what it measured. | Reading G3's equal blob as "every earlier theorem unchanged". | G3 pins the file's bytes at two named commits; statements are read by G4 at the later commit. |
| M-WORD-NAMES-THE-WRONG-QUANTITY (MISFITS.md:90) | A noun must name the right kind of quantity. | "Species" read as a found particle. | Section 2's first edge; MEMBER's answer is FILLED-BY-WORDS. |

Considered and judged not to apply, each with its reason: M-BARE-CHARGE (the constructor name `charged` names B5's
row; no charged pair is built or dressed here); M-VOLUME-SCALE, M-HOMOG (no grid, no lattice, no field);
M-PARITY-PROTECT, M-LOOP-BLIND, M-GAUGE-LAUNDER (no parity, loop or gauge class enters); M-REGIME (`8/9` is exact
algebra); M-COND-PROBE (contacted only by the words "inside the frame" quoted from CLAUDE.md; no probe is
conditioned on an endogenous variable here); M-STALE-INSTRUMENT (the toolchain is pinned by `lean/lean-toolchain`; on this Mac lake reports the Mathlib
manifest out of date against `lakefile.toml`, so each run records the Mathlib revision actually loaded, G0).

## 13. What the result banks

The files of 3.1 to 3.3, the scripts, the plants and their outputs under `conformance/unify/b14a_runs/`, and a
results file `B14A_SPECIES_RESULTS.md` grading LEAN (the tuple), EXTEND, PLUG, MEMBER, OBLIG and G0 to G7 by name,
with the two commits EXTEND compared. `CAMPAIGNS.md` is changed in the same batch.

## 14. Taken as generated, for the strengthening pass

Each exists where named (SOUNDNESS.tsv); none is re-derived or re-judged here.

- `cone.b16a.quantitative.set_or_member` (a limit in the store; pencil J1 to J11 checked by no machine).
- `cone.b16a.quantitative.thing`, `.proof.cone_iff_cross`, `.proof.independent_stiffness`, `.proof.kept_fixed`.
- B16A_CONE_THEOREM_STAKE.md sections 5, 6, 13 at 530c4e2b (a frozen stake, not a result).
- END_TO_END_AUDIT_M4.md:282-322; GANTT.md:159, :160, :163, :166, :168; MISFITS.md:14, :34, :43, :96-98; CLAUDE.md
  ("The read's reader is forced"; step 12, "read from the frame's own start").
- The Lean on main cited in section 0 (equalities and algebra only; standard axioms printed here).
- `papers.v.s3`, `conformance.unify.rca_contact_tier.s3_3`, `s3_4`, `rca_kernel_bridges.s1_5`, `rca_collective1.s4_2`.
- `effective_cone2.s2_4` (used only as evidence against the first member), `rca_gauge_cone1.s1_3` and `hand6.s2`.
- SpeciesDraft.lean at 34d65b46 plus ea2de78a's added theorem (a draft no person has reviewed; CI has not built it).

## 15. Not stood on

- `fwd-base/lean/CIRISHolon/ConeQuant.lean`: unchecked by the soundness table; not an ancestor of this branch. PLUG
  has its NOT-DECIDED branch and the copies keep LEAN readable without it. Before PLUG is read: ConeQuant on the run's
  branch, built, its signature compared with B16a section 3.2 by B16a's own statement check.
- The claim that MISFITS.md:96-98 are absent from origin/main: out of date.
- STEELMAN_GANTT_DELTA.md:175 as "line 58": the line names steelman line 59 and does not name `cone_iff_cross`.

## 16. Not claimed

- That any pole is identified, or that `Species.charged` or `Species.transverse` is a particle. The types name slots.
- That `S` is complete: no census of gapless poles under the forced reader is on record; OBLIG item 1 is OWED.
- That the reader, pair-case or left-out tags are checked by Lean. They are not; the reader is checked in records by
  words only.
- That `S` holds two cross equations of content: under `measuredApart` one, two only if the transverse dispersion is
  read apart from B10's coefficients.
- That B16 cannot instantiate an unfilled slot: the types allow it; section 5 hands B16 the obligation to cite a
  FILLED member opened by a person.
- That EXTEND shows downstream B14 or B16 statements carry over to a new generation: they are restated at each
  generation; EXTEND tests the library file and L1 to L10 only, and is close to a property of `Sum`.
- That a new generation's content can be built from earlier reads plus a new one: it is one joint run over the whole.
- That anyone has measured any `R_s`, any `D_s`, the pair `ZE`, `ZB`, or the joint of the members' reads.
- That the `eps_s` are independent (they share the pair's error).
- That the set statement has content without one `F` fixed before the read; `F` is underived.
- That MEMBER's phrase match identifies a pole, or that its negation guard catches every negated criterion; it reports
  what a record says, and J3 is not read by it at all.
- That PLUG can be decided on this branch today: ConeQuant is absent.
- That CI has run: runs 1 and 3 wait on a push the research lead orders.
- Any chance for any answer (the research lead rules no chances on this lane).

## 17. What draft 2 changed, against the three readers' holes

Mended: gates split from outcomes (section 4, 8); PLUG measured on the binder with a positive control at `Bare` and
known positive and negative binders (4.3, G5); statement check by elaboration with the count stated, 18 or 20 (G4,
section 7); E3, E4 written, E5 added for the reader (3.2); G3 on two named commits with a real-file plant, and
EXTEND's reach said (3.2, G3, 16); G1's plant in the audit's own self-test, with a local route (G0, G1; block's runs);
LEAN graded per statement with precedence and the three hypothesis kinds tried once each (4.1); the copies' home
root-imported and fully qualified, removal planned (3.1); MEMBER's fields named from the schema, task match frozen
with every spelling, per-member counts and NO-CANDIDATE, limit records listed apart, phrase list frozen in the stake
with a negation guard and plants for it, reader condition, joint condition (4.4, G6); NOT-READ defined; second
instrument handed exactly what exists, the hand reader choosing its own records (9); OBLIG added (4.5); B16's
instantiation tie made an obligation (5); the fixed terms written in full (4.3); the date reconciled; the M-LONE-READ-FOR-A-JOINT row
reworded (12); `LeftOut.reason` given the reason on record (2); B5 counted as seven (4.4, 7); G0 counts Lean's
messages only and records Mathlib's revision; `set_or_member` cited as a limit (0).

Kept, with the reason: the witnesses below name `CIRISHolon.SpeciesDraft.*` because those constants exist now and
the run's `CIRISHolon.Species.*` do not; the results file restates them under the run's names. EXTEND is kept as a
rule though it is close to unable to fail: it answers the question's "without changing earlier theorems", and its
reach is limited in section 16 rather than the rule being strengthened by something it does not test.

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-POPULATION-CHOICE, M-VACUOUS-SUCCESS,
M-JOINT-PASS-REGION, M-SPINE-UNREAD, M-TAG-AS-PROPERTY, M-INEQUALITY-READ-AS-EQUALITY, M-BOUND-HYPOTHESIS-UNMET,
M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-SCREEN-SCOPE-UNSTATED,
M-WORD-NAMES-THE-WRONG-QUANTITY, M-PROVENANCE-OVERREACH, M-BARE-CHARGE, M-VOLUME-SCALE, M-HOMOG, M-PARITY-PROTECT, M-LOOP-BLIND,
M-GAUGE-LAUNDER, M-REGIME, M-COND-PROBE, M-STALE-INSTRUMENT (section 12 gives each its row or its reason)

plants: G0's `SpeciesLoneCross.lean`; G1's `species_card_planted` in AxiomAudit's self-test; G2's `EmptyCanFail.lean`;
G3's one-byte commit on a scratch branch; G4's L8 with `[Nonempty P]`; G5's `cone_within` with `[Nonempty S]`, with
`finite_uniform` and `cone_sum_iff` as known positive and negative; G6's records R+ (each spelling), R−, R-neg,
R-reader, R-apart; G7's refutation of G0's plant. Each changes one thing and is nonzero in the sector section 8 names
beside it; each states the outcome that blocks reads.

witness: `CIRISHolon.ContactEndToEnd.cone_iff_cross` (the theorem `S` plugs into; LEAN L6, EXTEND E3)
witness: `CIRISHolon.ContactEndToEnd.contact_end_to_end` (the consumer; section 6)
witness: `CIRISHolon.ContactEndToEnd.independent_stiffness` (the pair is not fixed by a member; OBLIG item 3)
witness: `CIRISHolon.RelationalEndToEnd.EffectiveCone` (the predicate; L3 to L8)
witness: `CIRISHolon.Forced.corner_alone` (the spine's set holding what no member holds; section 12)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the forced reader; section 2)
witness: `CIRISHolon.KeptLeak.kept_fixed` (the slow corners' speed; `LeftOut`, section 7)
witness: `CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class` (a no-go checked against the plan)
witness: `CIRISHolon.RelationalEndToEnd.rank_one_no_CP` (a no-go checked against the plan)
witness: `CIRISHolon.SpeciesDraft.species_cone_iff_cross` (L6, built here; G0)
witness: `CIRISHolon.SpeciesDraft.charged_alone_not_cone` (L5; G0, G7)
witness: `CIRISHolon.SpeciesDraft.empty_cone_vacuous` (L3; G2)
witness: `CIRISHolon.SpeciesDraft.cone_sum_iff` (L8; EXTEND, G4)
witness: `CIRISHolon.SpeciesDraft.slow_member_eps` (the bar 8/9; section 7)

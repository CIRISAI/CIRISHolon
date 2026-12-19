# A9b-1: the lone beat at the engine's cadence, and two walkers under one meeting rule (ENCOUNTER-1). DRAFT 1, not frozen

DRAFT 1. Not frozen. No run has been made. Written 2026-12-19 by the forward study of GANTT task A9b (`GANTT.md:127`),
step 3 (stake). No one has reviewed it: no reader has attacked it, there is no mend, and the prereg audit result
below is for this draft. The freeze waits on the process the research lead's standing approval of 2026-12-19 names:
three reviews, a mend, an independent read of the mend that says freeze, and the prereg audit admitting it.

The intended definitions and statements are in `lean/CIRISHolon/EncounterDraft.lean`, namespace
`CIRISHolon.EncounterDraft`. The root `lean/CIRISHolon.lean` does not import it. It was elaborated on this machine
on 2026-12-19 with `lake env lean CIRISHolon/EncounterDraft.lean`, run from `lean/` (Lean 4.14.0, Mathlib at the
revision `lakefile.toml` pins): exit 0, 0 errors, 7 warnings that a declaration uses `sorry`, 26 s wall (another
session's Lean process ran at the same time). The 7 are the statements this stake owes (section 3). Two statements
are proved there now: `product_keeps_product` and `meet_offsite`.

Prereg audit on this draft, 2026-12-19: `python3 -B Audit/prereg_audit.py conformance/unify/A9B_ENCOUNTER1_STAKE.md`
reports ADMITTED, and ADMITTED again with `--survey` (which also runs the four text checks a dated freeze gets).

## WHY THIS WORK, top down

Study's Meta-Goal (numbered one there), "Promote sustainable adaptive coherence enabling diverse sentient beings to pursue
flourishing". Under it is CIRISHolon's mission: "when two walkers meet and separate, how much of their shared history
do we need to predict what happens next?" Under that is Study's study holon-unify: "Does one rule of the walk give
the particles' masses and the strengths of the forces?" Under that is milestone M2, the interacting theory, whose
paper IV must "derive the sectors, stationary state and observables from one encounter rule and reproduce the
interacting return" (`GANTT.md:15`). On the critical chain to M4 the order is A9a, A9b, A10, A14. A9a is proved
(`conformance/unify/A9A_LOCAL_STATE_RESULTS.md` at 7ae40dc3; `lean/CIRISHolon/LocalState.lean`, 31 statements).

This stake serves that chain by writing, for the first time on record, a statement about two walkers that meet that
no product of lone statements can hold, on the engine's own beat and reader. That is the mission's question asked
of the smallest case: two walkers, one beat, one rule for what happens when they meet.

## The stake block

```
task: A9b
experiment: found.a9b.encounter
part: A9b-1 (first). A9b-2 follows: the term at occupancy three by exact enumeration on Z_3^3, the word charge, and the finite-density state written down (section 12)
status: DRAFT 1, not frozen, not reviewed; frozen_at: at freeze
frozen_at: at freeze (the commit that carries the frozen text, committed alone)
model: walkers on the box Z_3^3 (periodic), spin one half, one word, labelled; the beat is the fifteen hops of OrderBlind.subs (axis, weight); the hop on axis a of weight w is the spin-conditioned shift as a unitary (spin +1 along a moves +w cells along a, spin -1 moves -w); after each hop the read exp(-i theta A (x) sigma_x), A the spin along n = (1,1,1)/sqrt 3, on the walker's own reader bit, kept across the beat, started at false, traced at the beat's end (HAND9_STAKE.md:36-44); theta = pi/60 at every hop (the lead's word of 2026-12-15: equal shares); lambda = 1
meeting_rule: MEET-READ, stated before anything is computed: when two walkers are at one site after a hop, each is read by the other, the other's colour spin in the reader's place: exp(-i kappa A (x) A) on the two spins; the identity when they are at different sites; kappa = theta = pi/60 at every hop where they share a site; order within a hop: hop, meeting, reads. "Meet" is: the same site after the same hop. Crossing (exchanging sites within a hop without sharing one) is not a meeting; two visits to one site at different hops are not a meeting.
inputs: the sixteen product starts I(k1,s1,k2,s2): walker i a plane wave of box momentum k_i in {0, (2 pi/3)(1,0,0)} with spin s_i in {+z, -z}, both readers at false
rule.LONE-BEAT.quantity: one walker on the box with its reader; on the one-walker starts (k, s) with k in the 27 box momenta and s in {+z, -z} (54 starts): F = max over starts of HS2(R_kept - R_fresh), R_fresh a new reader after every hop traced after it; K = max over starts of HS2(R_kept - R_frame), R_frame the read 5 theta after hops 5, 10, 15 only (HAND-9's P-K4 placement); HS2(X) = tr(X X^dagger). Each nonzero decided by the exact certificate (section 6), each size printed as a double with the bound eps_L
rule.LONE-BEAT.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER | KEPT-NEEDED-BOTH (F > 0 and K > 0) | KEPT-NEEDED-FRESH-ONLY (F > 0, K = 0) | KEPT-NEEDED-FRAME-ONLY (F = 0, K > 0) | KEPT-NOT-NEEDED (F = 0 and K = 0)
rule.LONE-BEAT.expected: KEPT-NEEDED-BOTH, from values SEEN before this draft (HAND-9's gates on the momentum carrier: gk4 3.6036e-5 to 8.489e-2 at the per-hop read, pk4 1.6e-32 to 7.6e-32 once a frame, gk5 plant 0.758873 fresh per hop); not a prediction; every comparison of this rule is sealed after
rule.LONE-BEAT.chance: missing: the research lead rules no chances on this lane
rule.PAIR-JOINT.quantity: two walkers with their readers under MEET-READ, one beat, on the sixteen inputs: J1 = max over inputs of HS2(rho_12 - rho_1 (x) rho_2), the cut between walker 1 with its reader and walker 2 with its reader; J2 = max over inputs of HS2(rho_readers - rho_reader1 (x) rho_reader2). Pure global state, so J2 > 0 forces J1 > 0. Each nonzero decided by the exact certificate, each size printed with the bound eps_P, per input
rule.PAIR-JOINT.answers: NOT-READ | CONTROL-BROKEN | INSTRUMENT-COULD-NOT-ANSWER | JOINT-WRITTEN (J2 > 0) | JOINT-IN-STATE-ONLY (J1 > 0, J2 = 0) | JOINT-NONE (J1 = 0)
rule.PAIR-JOINT.expected: JOINT-WRITTEN, on a paper argument at first order in kappa (the meeting's A (x) A term acts on starts that are not colour eigenstates at every coincident site; the reads then write the spins' correlation into the readers at second order); not computed
rule.PAIR-JOINT.chance: missing: the research lead rules no chances on this lane
rule.MEET-WHEN.quantity: whether the output depends on the walkers being at one site at one hop: D_X = max over the sixteen inputs of HS2(out_MEET-READ - out_X) for three alternatives with the same total turn, fixed here: X = CROSS (the meeting also after a hop in which the two exchanged sites), FRAME (the meeting 5 kappa after hops 5, 10, 15 only, where they share a site), END (the meeting 15 kappa = pi/4 once at the beat's end, where they share a site); out is the state of both walkers with both readers
rule.MEET-WHEN.answers: NOT-READ | INSTRUMENT-COULD-NOT-ANSWER | WHEN-SEEN-ALL (D_CROSS, D_FRAME, D_END all > 0) | WHEN-SEEN-SOME (one or two > 0; the report names which) | WHEN-INVISIBLE (all three = 0 on this box)
rule.MEET-WHEN.expected: none favoured
rule.MEET-WHEN.chance: missing: the research lead rules no chances on this lane
structural.SETTLED: not rules (proved, section 3): product_keeps_product (any operator on walker 1 with its reader times one on walker 2 with its reader maps a product start to a product: every product description has J1 = J2 = 0); meet_offsite (off-site the meeting is the identity: the off-site restriction); the lone restriction (with one walker the rule adds no term: by the definition of pairBeat); the pair generator: A (x) A = ((A_1 + A_2)^2 - 2)/2 from A^2 = 1, the charge-axis term of ContactDensity's eightContact at n = 2 with the charge axis on colour's axis, and no exchange term (xx + yy + zz) at all
questions_for_the_research_lead: QA whether A9b's read is HAND-9's forced reader (proposed by scratchpad read-class/REPORT.md, unruled); QB whether "a read is a meeting" (Meeting.lean's header) is the record's word for MEET-READ at two walkers; QC which reading of MEET-READ at three occupants A9b-2 stakes (section 12). None blocks A9b-1's runs: its rules are on the box model as written.
runs: 3
varied: run 1 the instrument encounter1.mjs, inputs in staked order, Node 26; run 2 the same instrument, inputs and alternatives in reversed order, a second Node major; run 3 the second instrument, written by a separate session outside the repository from the sheet of section 8. Lean leg: lake env lean on the frozen Encounter.lean here (G1-local); CI's Lean job confirming only (needs a push, the lead's word)
rerun: (from lean/) lake env lean CIRISHolon/Encounter.lean; sh ../conformance/unify/a9b_encounter/print_axioms.sh CIRISHolon/Encounter.lean; node ../conformance/unify/a9b_encounter/encounter1.mjs --all; node ../conformance/unify/a9b_encounter/encounter1.mjs --all --reverse; node ../conformance/unify/a9b_encounter/compare.mjs run1 run2 run3
cost: lone leg 54 starts x 3 maps on 108 amplitudes; pair leg 16 inputs x 7 maps (rule, kappa = 0, CROSS, FRAME, END, PRODUCT-ENCOUNTER, plant P-SWAP) x 5 passes (one double, two primes x two embeddings) on 11,664 amplitudes, 75 sparse operators a beat: about 2e9 elementary operations, estimated under ten minutes in Node; no run is expected to pass one hour; a run that passes one hour returns to the research lead
```

## 1. The question

On the smallest box that holds the engine's hop (the box `Z_3^3`), with the engine's fifteen hops and HAND-9's
read kept across the beat at `π/60` a hop:

- (i) LONE-BEAT. Does the lone walker's retained state need the kept reader at the engine's cadence, against a fresh
  reader after every hop and against the read once a frame?
- (ii) PAIR-JOINT. Under one meeting rule fixed here, does one beat leave two walkers that started apart (a product)
  holding something together that neither holds alone, and do their two readers record it?
- (ii') MEET-WHEN. Does that output depend on the walkers being at one site at one hop, against a meeting counted
  on crossing, once a frame, or once a beat?

## 2. The thing studied, and its edges

**The thing.** The box model written in `EncounterDraft.lean`: `Site = Fin 3 → ZMod 3`; `Mode = Site × Fin 2`; the
hop `hop a w`; the read `read θ`; the lone beat `loneBeat θ` (later hops on the left); the kept view `keptR`, the
fresh channel `freshR`, the once-a-frame beat `frameBeat`; the pair `PR = (Mode × Bool) × (Mode × Bool)`; the
meeting `meet κ`; the pair's beat `pairBeat θ κ`; the start `start ψ1 ψ2`; the output `out θ κ ψ1 ψ2`. The numbers
read are on this model and nowhere else.

**Edges.**
- The box is `L = 3` on each axis, the smallest on which the spin's two hop directions differ (`L = 2` makes `±1`
  one shift, so the hop no longer depends on the spin, and the box decides the answer). On `L = 3` a hop of weight 2
  is the shift by `∓1`: a property of the box, stated with every number (M-REGIME, M-VOLUME-SCALE). No other box is
  read and nothing is extrapolated.
- The reader is per walker, one bit each, kept across one beat. There is no per-site reader: the engine has none
  (read-class REPORT, taken as generated).
- One word, labelled walkers. No statistics sector is selected (A9a's Q1 and Q3 are unruled); the rule and the
  reads commute with relabelling, so both sectors are closed (`sector_closed_of_relabel`, taken as generated) and
  the labelled output is read.
- Two walkers. Occupancy three is A9b-2's (section 12). The finite-density state is not run here.
- This is not the engine. The engine has no tier with a kept reader on two walkers and a meeting (read-class
  REPORT). G4 ties the lone beat to the engine's referee `kept9.rs`; nothing ties the pair to an engine tier, and no
  sentence of the results may call the pair's numbers the engine's (M-INSTRUMENT-NOT-THE-STATEMENT).
- The hop's sign convention (spin `+1` along `a` moves `+w`) and the momentum map to `kept9.rs` (`p = 2k`, because
  the referee's hop is `cos(α p) + sin(α p) e_a` with `α = w/2`) are fixed here; G4 tests them.

**What the stake constructs, and which theorem hypotheses it meets.** It constructs the box, the hop, the read at
`θ = π/60`, the kept and fresh readers, the meeting and the sixteen inputs. `walker_walk_is_lone`
(`LocalState.lean:2843`) is stated for the ring beat `walkBeatW` at `π/12` only; its hypotheses are not met here and it
is not cited for this beat (M-BOUND-HYPOTHESIS-UNMET). Its box form for two walkers is the owed `pair_free_is_lone`.
`Paid0.kept_hop_whole` and `fresh_not_whole` are scalar record identities with no modes; their hypotheses (one bit,
eigenvalue `±1`, no hop between reads) are not those of this model, and they are not re-tested.

## 3. The intended statements (`lean/CIRISHolon/EncounterDraft.lean`)

Proved in the draft (exit 0, axioms to be printed at G2):

- `product_keeps_product (U V) (u v) : IsProduct ((lift1 U * lift2 V).mulVec (fun p => u p.1 * v p.2))`: every
  product description keeps a product a product. This is the control PAIR-JOINT must beat, for every `U`, `V`, not
  only the lone beat's.
- `meet_offsite (κ) (p q) (h : p.1.1.1 ≠ p.2.1.1) : meet κ p q = (1 : Matrix PR PR ℂ) p q`: the off-site restriction.

OWED (each `sorry` in the draft; after the freeze each is proved as stated, proved with an added hypothesis,
refuted, or not decided):

| statement | rule | what a refutation looks like |
|---|---|---|
| `box_kept_ne_fresh : ∃ ρ, ρ.PosSemidef ∧ ρ.trace = 1 ∧ keptR (π/60) ρ ≠ freshR (π/60) ρ` | LONE-BEAT (F) | a proof that `keptR (π/60) = freshR (π/60)` on every state |
| `box_kept_ne_frame : ∃ ρ, … ∧ keptR (π/60) ρ ≠ chan (frameBeat (π/60)) ρ` | LONE-BEAT (K) | the same equality for the frame placement |
| `box_noread (ρ) : keptR 0 ρ = freshR 0 ρ` | control of LONE-BEAT | a state where the inert reader separates them |
| `pair_free_is_lone (θ ψ1 ψ2) : out θ 0 ψ1 ψ2 = fun p => (loneBeat θ).mulVec (withReader ψ1) p.1 * (loneBeat θ).mulVec (withReader ψ2) p.2` | control of PAIR-JOINT | a start where the free pair is not the lone walker carried to each |
| `pair_meet_not_product : ∃ ψ1 ψ2, IsUnit ψ1 ∧ IsUnit ψ2 ∧ ¬ IsProduct (out (π/60) (π/60) ψ1 ψ2)` | PAIR-JOINT (J1) | a proof that MEET-READ keeps every product start a product |
| `pair_readers_see_meeting : ∃ ψ1 ψ2, … ∧ readersOf (out …) ≠ readersApart (out …)` | PAIR-JOINT (J2) | a proof that the readers' record is always the product of their own |
| `meet_commutes_read (θ κ)` | structural | a commutator that is not zero |

Added hypotheses that count as "proved only with an added hypothesis": a restriction of the states (to plane waves,
to one spin), of the angle (a rational turn instead of `π/60`), or of the box. A rule whose Lean leg is proved only
with an added hypothesis reads its answer from the certified enumeration and says so.

**What no statement may assume.** None takes as a hypothesis that the pair output is entangled, that the readers
are correlated, or any value of `cos (π/60)`. The meeting enters only through `meet`; the reader only through `read`.

**Which leg decides.** The Lean statements are existence statements with no size. The rule's answer is read from
the instrument's exact certificate (section 6), which also gives the sizes. Where a Lean statement is proved, its
answer must agree with the certificate's, or the rule reads CONTROL-BROKEN. Where it is refuted, the rule reads the
refutation. Where it is not decided, the rule reads the certificate and the report says "Lean not decided".

**Which later tasks take which outcome.** JOINT-WRITTEN: A9b-2 builds occupancy three on MEET-READ, and A10's word
and charge act on a pair that holds a joint record. JOINT-IN-STATE-ONLY: A9b-2 asks why the readers miss the meeting
before it stakes three. JOINT-NONE: MEET-READ is no encounter on this box, A9b-1 returns to the research lead before
A9b-2. LONE-BEAT KEPT-NOT-NEEDED would mean the engine's cadence makes the kept reader idle on the box's 27 momenta;
A9b-2 then states the reader as fresh, and HAND-9's carrier is questioned at the box momenta.

## 4. The meeting rule, and why it is one rule

The record says "a read is a meeting; under every read is a step that could be run backward, shared by the thing and
whatever met it" (`Meeting.lean`'s header, quoting FRAME.md, taken as generated), and proves the two-sided step
`exp(-i χ z z)` keeps the pair's whole (`Meeting.meet_whole`) and runs backward (`meet_back`). The engine's read has
the walker's side on colour's line (`A = n·σ`) and the reader's side on `σ_x`. MEET-READ puts the other walker in the
reader's place, its colour spin as the line: `exp(-i κ A ⊗ A)`. No new operator and no new strength: `κ` is the
read's own share `π/60`, taken at every hop where the two share a site. It commutes with relabelling.

Its two-walker generator is settled by algebra, not by a run: `A_1 A_2 = ((A_1 + A_2)^2 - 2)/2` because `A^2 = 1`.
That is the charge-axis term of the record's pair contact (`ContactDensity.eightContact`; `contact_phase`'s
`q (M^2 - n)/2` at `n = 2`) with the charge axis on colour's axis, and it has no exchange term `xx + yy + zz`. So the
pair generator MEET-READ gives is the charge-axis contact alone; the dependence on the word charge `q` needs words
and is A9b-2's.

What "meet" is, fixed before computing: the same site after the same hop. MEET-WHEN reads three alternatives against
it; they are not the rule.

## 5. The controls, each with the outcome that counts as it failing

- **C-FREE** (control of PAIR-JOINT): at `κ = 0`, J1 = J2 = 0 on all sixteen inputs (`product_keeps_product` with
  `pair_free_is_lone`). The control fails if any residue at either prime is nonzero or any double exceeds `eps_P`.
  Then PAIR-JOINT reads CONTROL-BROKEN.
- **C-PRODUCT-ENCOUNTER** (the control that a product description fails the joint statement, M-LONE-READ-FOR-A-JOINT):
  the mean-field encounter, in which at each hop walker `i` at a site takes `exp(-i κ A_i ⟨A_j⟩_x)`, `⟨A_j⟩_x` the
  other walker's colour expectation weighted by its weight at site `x` in its own current state. It is a product
  map at every hop, so its J1 is 0 by `product_keeps_product`. The control fails if its J1 is nonzero (by residue or
  double). Printed beside: D_PE = HS2(out_MEET-READ − out_PE) on each input, so the reader sees that the product
  description is an encounter that moves the state and still holds no joint.
- **C-INERT** (control of LONE-BEAT): at `θ = 0`, kept = fresh = frame on all 54 starts (`box_noread`). Fails if any
  residue is nonzero.

## 6. The certificate and the bars (derived here)

**Exact certificate.** Every entry of every operator lies in `Q(ζ_120)`: `cos(π/60)`, `sin(π/60)`, `1/sqrt 3`, `i`,
`1/2` and the box phases `ζ_3` all do. The instrument maps `ζ_120` to a primitive 120th root `g` of unity in `F_p`
for two primes `p ≡ 1 (mod 120)`, the two smallest above `2^25` (fixed by this rule, not by any data), with 2 and 3
invertible. This is a ring map from `Z[ζ_120, 1/6]` to `F_p`. Complex conjugation is `ζ ↦ ζ^{-1}`, so `HS2(X) =
tr(X X^†)` is computed from one pass at `g` and one at `g^{-1}`. A quantity whose image is nonzero at either prime
is nonzero exactly. A quantity zero at both primes is reported "zero at two primes"; exact zeros come from proofs (the
controls), never from residues alone. INSTRUMENT-COULD-NOT-ANSWER fires if the double and the residues disagree on
zero against nonzero for any quantity a rule reads (double above its bar with both residues zero, or a nonzero residue
with the double below `eps`); a nonzero residue with a double below the bar is reported with both.

**Float bars (derived).** Unit roundoff `u = 2^-53`. Each sparse operator is applied row by row with at most `r = 4`
terms; a row's computed value has error at most `γ_{2r} Σ |m||x|`, `γ_k = k u/(1 - k u)`, and the operators' entries
have modulus at most 1, so one application adds at most `2r · 2 · u = 16 u` to the state's 2-norm. The lone beat
applies 30 operators (15 hops, 15 reads): `δ_L ≤ 480 u = 5.33e-14`. The pair's beat applies 75 (two hops, the
meeting, two reads, fifteen times): `δ_P ≤ 1200 u = 1.33e-13`. HS2 of a difference of two density matrices built from
states with errors `δ` changes by at most `8 δ` (first order, `‖ρ‖ ≤ 1`). So `eps_L = 8 δ_L = 4.3e-13` and
`eps_P = 8 δ_P = 1.07e-12`. G4's bar against the referee: the referee's 15 quaternion products add at most
`15 · 16 u = 2.7e-14` per entry, the instrument's lone `δ_L`; `eps_G4 = 2.7e-14 + 5.33e-14 = 8.0e-14` per entry of
`W_±`. G5's bar: two instruments each within `eps`, so `2 eps` per quantity. These are derived in this section
(`A9B_ENCOUNTER1_STAKE.md`, section 6) and are listed for the research lead to check; none is taken from a value seen.

## 7. Gates, each with its planted fault

A red gate means no rule is read. A gate whose instrument or plant is not written is NOT RUNNABLE and counts red.
Each plant fails by an error in the thing it breaks, decided by a residue or a Lean check; no plant is convicted by a
timeout or by rounding. Every plant names the place where it is nonzero, and the outcome that counts as the plant
failing (the gate not convicting it).

- **G1 LEAN-LOCAL.** The frozen `lean/CIRISHolon/Encounter.lean` (the draft with proofs, statements unchanged)
  elaborates with `lake env lean`, 0 errors; it reports one of the four outcomes for each of the 7 owed statements.
  Plant P-G1: the draft, which carries 7 `sorry`; G1 must report 7. The plant fails if G1 reports fewer than 7.
- **G2 AXIOM.** `print_axioms.sh` prints only `propext`, `Classical.choice`, `Quot.sound` for every theorem of
  section 3 in the frozen file. Plant P-G2: run on the draft it must print `sorryAx` for 7 declarations. The plant
  fails if it prints fewer than 7.
- **G3 LEAN-PLANTS.** Three false variants, each convicted by its negation being a theorem in the frozen file and
  by its own `#guard_msgs` block expecting the failure text EXACT. P-L1: `∀ ρ, keptR (π/60) ρ = freshR (π/60) ρ`
  (negation: `box_kept_ne_fresh`; nonzero in R's entries at a witness start). P-L2: `∀ ψ1 ψ2, IsProduct (out (π/60)
  (π/60) ψ1 ψ2)` (negation: `pair_meet_not_product`; nonzero in the pair's connected part at a witness). P-L3:
  `meet_offsite` with its hypothesis dropped, `∀ κ p q, meet κ p q = 1 p q` (negation at `κ = π/60` on a coincident
  configuration, nonzero in the `sin κ` entry). A plant fails if its false form checks or its negation does not.
- **G4 HOP-REF.** The instrument's lone beat `W_±(k)` (the beat on the reader's `σ_x` branch `±`, spin block at box
  momentum `k`) agrees with `kept9.rs`'s `w(sg, p)` at `p = 2k` for all 27 box momenta and both branches: 216
  entries, each within `eps_G4 = 8.0e-14`, count asserted. The referee is run by a Rust example printing `w` at the
  27 momenta (`RUSTC_WRAPPER= CARGO_TARGET_DIR=<dir> CARGO_BUILD_JOBS=4 nice cargo run --release -p holon-unify
  --example a9b_kept9_box`). Plants: P-DIR (the hop with spin `+1` moving `−w`), P-WT (every hop of weight 1), P-ORD
  (the fifteen hops in reversed time order); each nonzero in `W_±(k)` at some box momentum by more than `eps_G4`.
  A plant fails if G4 passes it. If a plant's difference is not above the bar at any box momentum the plant is void
  and G4 is red. If G4 fails at `p = 2k` and passes at `p = −2k`, G4 is red and the convention is fixed by amendment,
  committed alone, saying what was seen.
- **G5 SECOND INSTRUMENT.** `conformance/unify/a9b_encounter/second/`, written by a separate session outside the
  repository from the sheet of section 8 alone, in complex doubles. It must report every quantity of the three rules
  and the controls on the same inputs, each within `2 eps`, and the same zero-or-nonzero class (nonzero: above
  `2 eps`), count asserted (for the pair, 16 inputs × 7 maps × 2 quantities = 224 comparisons; lone 54 × 3 = 162).
  Plant P-SI: the primary's MEET-CROSS output offered to the comparison as MEET-READ; G5 must report a difference.
  The plant fails if G5 reports none.
- **G6 CONTROLS.** C-FREE, C-PRODUCT-ENCOUNTER and C-INERT hold as in section 5 (all residues 0 at both primes, all
  doubles below their bar), count asserted. Plant P-SWAP: the C-FREE branch with the meeting replaced by the swap of
  the two spins at a shared site (label-blind and entangling); its J1 must be nonzero by residue at some input,
  nonzero in the pair's connected part at the coincident sites. The plant fails if J1 is zero at both primes on
  all sixteen inputs.
- **G7 OFFSITE.** One hop of the instrument's pair step on every basis configuration of two walkers at different
  sites after the hop (2,862 of the 2,916 position-spin pairs, times 4 reader states) equals the lone step on each
  walker, all residues of the difference 0, count asserted (`meet_offsite`). Plant P-CROSS: MEET-CROSS used as the
  rule; it must give a nonzero residue on a crossing configuration (nonzero in the post-hop amplitudes of two walkers
  one cell apart along the hop's axis with opposite spins along it). The plant fails if G7 passes it.
- **G8 WORK.** Every gate prints its count of comparisons; a gate with 0 comparisons, or fewer than the count named
  here, is red (M-VACUOUS-SUCCESS).

## 8. The second instrument's sheet (what its author receives, and nothing else)

The box `Z_3^3`; the spin basis (`+z`, `−z`); the Pauli matrices; `n = (1,1,1)/sqrt 3`; the list of fifteen
(axis, weight) pairs of `OrderBlind.subs`; the hop in words (section 2); the read `exp(-i θ A ⊗ σ_x)` on a reader bit
started at `|0⟩` (`false`) and traced at the end; the fresh channel (a new bit after every hop, traced after it); the
once-a-frame placement; the meeting `exp(-i κ A ⊗ A)` at one site, identity elsewhere, and the three alternatives
CROSS, FRAME, END in words; the product encounter of C-PRODUCT-ENCOUNTER in words; the swap of P-SWAP; the order
within a hop; `θ = κ = π/60`; the 54 one-walker starts and the sixteen pair starts; the output names and formats
(`lone,<k>,<s>,<map>,<HS2>` and `pair,<input>,<map>,<J1>,<J2>`, `%.17e`). It gives no values, no rule of this stake,
no answer and no expectation. Its author is a separate session, outside the repository, with no access to the Lean
file or to this stake. What the two instruments share: this sheet's words, so a fault in the sheet reaches both;
the Lean leg shares only the definitions (M-LEGS-SHARE-A-FOOT).

## 9. Runs, surprises, cost

Runs: as in the block. The instrument is deterministic; what is varied is order, Node major and author. Three runs,
because PAIR-JOINT and MEET-WHEN are open and nothing on record computes them.

A surprise large enough to run again, from the start with a fresh instrument author: JOINT-NONE (the meeting leaves
every product start a product on all sixteen inputs); LONE-BEAT anything but KEPT-NEEDED-BOTH (it would contradict
what HAND-9's gates showed on the momentum carrier); WHEN-INVISIBLE; any control broken; G4 failing at both
conventions.

Cost: in the block. The Lean work on the owed statements is not a run; its elaboration is under a minute here.

## 10. Seen when this was written

- LONE-BEAT: HAND-9's gate logs (`hand9_runs/gk4.txt`, `gk4_plantpk4.txt`, `gk5_plantpk5.txt`): per-hop corner masses
  3.6036e-5 to 8.489e-2, once a frame 1.6e-32 to 7.6e-32, fresh per hop 0.758873. These are on HAND-9's mass on the
  continuum momentum carrier, not on R at the box momenta; they bear on F and K and are why the expectation is not a
  prediction. Paid0's scalar `cos(π/2) = 0` against `cos(π/30)^15` is seen. Nothing on the box is computed.
- PAIR-JOINT: nothing computed. Seen: `product_keeps_product` and `meet_offsite` proved in the draft (structural).
- MEET-WHEN: nothing computed.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD, M-BOUND-HYPOTHESIS-UNMET,
M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME, M-VOLUME-SCALE, M-NONBIJECTIVE-STEP, M-BARE-CHARGE, M-CONTROL-CANNOT-FAIL,
M-PLANT-OBS, M-PLANT-SECTOR, M-IDLE-CALIBRATED-TIMEOUT, M-LEGS-SHARE-A-FOOT, M-VACUOUS-SUCCESS,
M-RETRODICTION-AS-PREDICTION, M-SCREEN-SCOPE-UNSTATED, M-STALE-STANDING-VIEW, M-ABSENCE-CLAIMED-OF-A-STRUCTURE,
M-FOREIGN-DOMAIN-CORROBORATION, M-VALIDATED-NOT-WIRED, M-EXTRAPOLATED-HOLE, M-VERDICT-DROPS-A-STAKE,
M-BAR-FROM-THE-READ, M-HOMOG, M-PARITY-PROTECT, M-FIRST-VIOLATION-ONLY

| id | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | before a freeze, show one thing alone can hold the quantity, or stake the set | reading (i)'s lone beat and calling the pair its product; every per-walker statement of A9a is a product (`walker_walk_is_lone`) | the SET is staked: both walkers, both readers, one beat (PR). PAIR-JOINT's J1, J2 are quantities no product holds (`product_keeps_product`, proved for every product). C-PRODUCT-ENCOUNTER shows a product description that moves the state and fails J1. No-gos checked: `frame_boundary_schedule_one_class`, `stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det` are about external one-body schedules and three-family CP; this plan searches no one-body or external-schedule space for a joint and reads no CP |
| M-READER-LEFT-OUT | name the reader, kept or fresh, across what, and what is dropped | writing the pair on modes only, or at A9a's `π/12` once a frame (HAND-9's P-K4), or fresh per hop | the reader is a bit per walker in the state (`LR = Mode × Bool`), kept across the fifteen hops, traced at the beat's end; what is dropped is its record at the trace. LONE-BEAT reads kept against fresh per hop (`freshR`) and once a frame (`frameBeat`); J2 reads the readers' joint record. `kept_three_thirds` against `fresh_three_thirds` is the scalar law; this stake reads it on modes with the hop between reads |
| M-JOINT-NOT-MEASURED | take three reads, each with its reader, and measure the joint, unless a proof shows fewer suffice | building the pair from pair marginals of lone reads, or never measuring what the readers hold together | the joint object is the pure state of two walkers and two readers, computed whole; J1 and J2 measure it at three settings of the meeting time (MEET-WHEN: CROSS, FRAME, END against the rule) and at `κ = 0`. At two walkers the joint of two readers and the pair is all there is. The three-reader joint (three walkers) is not measured here: not claimed, A9b-2's |
| M-SPINE-UNREAD | a stake does not test what the spine proves | re-testing `Paid0.kept_hop_whole` / `fresh_not_whole`, A9a's kept-versus-fresh, or `collective_contact` | witness line below; the scalar cadence law and the pair-sum algebra are cited, not re-tested; only the mode-state beat with the spin-turning hop and the meeting are read |
| M-BOUND-HYPOTHESIS-UNMET | a theorem is used only where its hypotheses are constructed | citing A9a's `walkBeatW` theorems (`π/12`, ring) for `π/60` a hop | section 2 states that `walker_walk_is_lone`'s hypotheses are not met here; its box form is owed (`pair_free_is_lone`) |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument must run the operator named | calling a ring or box result "the engine's encounter" | G4 ties the lone beat to `kept9.rs`; the pair's numbers are called the box model's, never the engine's (section 2) |
| M-REGIME | every number carries its regime | quoting J1 without box, angle, word | every number carries `L = 3`, `θ = κ = π/60`, `λ = 1`, `n = (1,1,1)/sqrt 3`, one word, labelled, the input |
| M-VOLUME-SCALE | a box choice can decide a result | reading `L = 3` as if it were the continuum; weight-2 hops are `∓1` shifts there | one box, named, no extrapolation; the weight-2 shift is stated |
| M-NONBIJECTIVE-STEP | each step must be checked unitary | a non-unitary meeting or hop | the instrument checks `U U^† = 1` by residues for the hop, read, meeting and each alternative on the full pair space (G7's space), count printed; a failure is CONTROL-BROKEN |
| M-BARE-CHARGE | a charged object read bare | reading the charge dependence from one word | the word charge is not read (one word); the pair generator's charge-axis form is stated by algebra (section 4); mixed charges are A9b-2's |
| M-CONTROL-CANNOT-FAIL | each control names its failing outcome | a control that holds by construction in the instrument | section 5: each control fails on a nonzero residue; P-SWAP shows the control branch can fail |
| M-PLANT-OBS, M-PLANT-SECTOR | a plant must be nonzero where its gate reads | a pair plant acting off-site, where it reads zero | each plant names what it is nonzero in (section 7); P-CROSS acts at crossing configurations G7 reads; P-SWAP at shared sites |
| M-IDLE-CALIBRATED-TIMEOUT | no plant convicted by a timeout | — | every plant is convicted by a residue or a Lean check |
| M-LEGS-SHARE-A-FOOT | two legs sharing a foot are one leg | the second instrument built from this stake or the Lean file | section 8: sheet only, separate session outside the repository; what they share is named |
| M-VACUOUS-SUCCESS | a gate that compares nothing passes | — | G8: counts asserted |
| M-RETRODICTION-AS-PREDICTION | a forecast from seen values is not a prediction | LONE-BEAT's expectation from HAND-9's gates | section 10 lists what was seen; LONE-BEAT's comparisons are sealed after |
| M-SCREEN-SCOPE-UNSTATED | a search is scoped | citing `credits.2026_12.none_integrable_occ3` as an absence in the world | cited as a search on or before 2026-12-18 only, and not stood on |
| M-STALE-STANDING-VIEW | a tool's standing view can be stale | taking the picture's "A9a not started" | A9a cited from its results file at 7ae40dc3 and `LocalState.lean` (sha256 f8fbbefc…, exists at 9ed2ee1b) |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE | an absence that is a choice is said as a choice | saying "MEET-READ has no exchange term" as a finding | section 4 says it is the rule's structure, from `A^2 = 1` |
| M-FOREIGN-DOMAIN-CORROBORATION, M-VALIDATED-NOT-WIRED | a different operator does not corroborate | crediting RCA_N_WALKER (no reader, pair-sum assumed) or HAND-9's single-walker tier for the pair | neither is stood on for PAIR-JOINT or MEET-WHEN |
| M-EXTRAPOLATED-HOLE | no transfer beyond the read region | carrying the box's sizes to density or to larger boxes | no density is read; the finite-density state is A9b-2's, written, not run |
| M-VERDICT-DROPS-A-STAKE | every rule's whole answer is reported | a headline on PAIR-JOINT only | the results report every rule's answer with evidence paths; an independent reader writes the headline |
| M-BAR-FROM-THE-READ | bars are derived before the read | a bar set after seeing a size | section 6 derives every bar; existence statements carry their size with its bound |
| M-HOMOG | a local claim and a global one kept apart | — | the meeting is local to one site after one hop (`meet_offsite`); no spatially averaged claim is made |
| M-PARITY-PROTECT | a parity can make a read vanish by symmetry | an input whose parity makes J1 vanish | the sixteen inputs include both spins and two momenta; WHEN-INVISIBLE and JOINT-NONE are run again (section 9) |
| M-FIRST-VIOLATION-ONLY | every instance is read, not the first | stopping at the first input with J1 > 0 | every input's J1 and J2 are printed, every class of every rule |

Judged not to apply: M-GAUGE-LAUNDER (no gauge link); M-LOOP-BLIND (no loop observable); M-DEVICE-CLASS (no GPU);
M-PROVENANCE-OVERREACH (no launch header claims beyond the files' digests); M-COND-PROBE (no conditioning on an
endogenous quantity); M-TRUNCATION-AS-ERRORBAR (no truncation: the box is enumerated whole); M-EMPTY-SECTOR (the
inputs are named, nonzero states).

witness: `CIRISHolon.EncounterDraft.product_keeps_product`, `CIRISHolon.EncounterDraft.meet_offsite`,
witness: `CIRISHolon.LocalStateDraft.walker_walk_is_lone`, `CIRISHolon.ReadStack.kept_three_thirds`,
witness: `CIRISHolon.ReadStack.fresh_three_thirds`, `CIRISHolon.Paid0.kept_hop_whole`, `CIRISHolon.Paid0.fresh_not_whole`,
witness: `CIRISHolon.ContactDensity.collective_contact`, `CIRISHolon.ContactDensity.contact_phase`,
witness: `CIRISHolon.ContactDensity.triple_invisible`, `CIRISHolon.Meeting.meet_whole`, `CIRISHolon.Meeting.meet_back`,
witness: `CIRISHolon.Antiparticle.dilatedRead_eq_kraus`, `CIRISHolon.OrderBlind.subs`,
witness: `CIRISHolon.RelationalEndToEnd.frame_boundary_schedule_one_class`, `CIRISHolon.RelationalEndToEnd.rank_one_no_CP`.

## 12. A9b-2, the second stake (named here, staked after A9b-1's read)

(iii) What MEET-READ gives at occupancy three. Its words at three are open between two readings that agree exactly
at two: C-PAIR, every pair at a site read by the other, `exp(-i κ Σ_{i<j} A_i A_j)` (all terms commute, so it is
pair-additive and its connected three-body term is zero by structure); C-SET, each occupant read by the rest as one
reader, `exp(-i κ A_1 A_2 A_3)` at three (a pure three-body term, invisible to every pair test, the shape
`triple_invisible` leaves open). QC asks the research lead whether the rule's words choose. A9b-2 enumerates both on
`Z_3^3` exactly (three walkers, three readers; the zero-total-momentum sector, 46,656 amplitudes), reads the size of
their difference on the beat, the triple's three-reader joint against its pair marginals with pair-equality checked
exactly first (the closure4.s0 lesson), simultaneous triple meeting against the same meetings one pair at a time, and
the word charge at mixed charges. It writes the finite-density state (a sum over occupancies on the box, the beat on
it) and its evolution without running it at density.

## 13. Taken as generated, for the strengthening pass

- `HAND9_STAKE.md:36-44` (the read: equal shares `π/60` a hop, colour's axis, kept, traced at the beat's end): exists
  where named, taken as generated, not re-checked.
- `scratchpad/read-class/REPORT.md` (the engine's read is HAND-9's forced reader; no per-site reader; no pair tier):
  an agent's identification, three citations verified by the session lead; taken as generated, not re-checked; not a
  Study record. Stood on only for section 2's edges; QA asks the lead.
- `Meeting.lean`'s header and FRAME.md's "a read is a meeting": taken as generated.
- `LocalState.lean` theorems (`walker_walk_is_lone`, the JOINT statements) and `A9A_LOCAL_STATE_RESULTS.md` at
  7ae40dc3: built here 2026-12-19, not on origin/main, unreviewed; taken as generated, not re-checked.
- `ContactDensity` (`collective_contact`, `contact_phase`, `triple_invisible`), `Paid0`, `ReadStack`, `OrderBlind.subs`,
  `Antiparticle.dilatedRead_eq_kraus`: build, on main; content taken as generated.
- `engine/crates/holon-unify/src/kept9.rs:46` (`lam * (PI / 60)`): exists, read, not run before G4.
- `sector_closed_of_relabel` (LocalState): taken as generated.

## 14. Not claimed

- That the box model is the engine, or that any number here is a kernel tier's.
- Anything at occupancy three, any three-body term, any statistics sector, any word charge or mixed charges, any
  density, any CP read, anything about `steelman.l83.finite_density_owed` beyond naming A9b-2's written state.
- That MEET-READ is the walk's encounter: it is the rule this stake reads, chosen from the record's "a read is a
  meeting"; QB asks the lead.
- That the readers' joint record at two walkers settles M-JOINT-NOT-MEASURED for three readers: not measured here.
- Any box but `L = 3`; any angle but `π/60`; any start outside the 54 and the sixteen.
- Not stood on: `found.a9a.local_state_2.read.reader_w`, `.reader_s`, `.joint`, `.occ3`, `.content`, standing changed
  (their results-file digest is of 7ae40dc3; the file changed at 71fc7dde). The stake cites the file at 7ae40dc3 and
  the Lean file instead.
- Not stood on: `conformance.unify.rca_n_walker.s1_3`'s 3.35e-16 (not found in a kept file); `rca_contact_tier.s0`
  (no plan sealed before); `kept_read1` and `water_observatory` records (lessons only, amendments not frozen before
  their reports); `credits.2026_12.none_integrable_occ3` (a scoped search, background only).

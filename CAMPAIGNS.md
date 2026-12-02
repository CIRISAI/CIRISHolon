# CAMPAIGNS — finding the edges of what the holon can do

*The instrument: exact Clifford+T amplitudes in Z[ω] with NO coefficient
envelope (the CRT residue carrier), a machine-checked merge law with
two-directional certificates (convictions never wrong: `digest_convicts`;
misses impossible on the design window: `digest_window_faithful`), a
transposed tier-1 engine at stim parity at n=1024, GPU + mesh, and a Lean 4
layer. Every campaign below names its referee and its kill before it runs —
house discipline. Ranked by impact × feasibility, from the 2026-08-27
six-lane adversarial sweep (verified claims marked in the sweep record).*

## 1. Beat α = 0.3963 — the QPG linear-code question

**The question (verbatim open, QPG, Quantum 5, 606 (2021), appendix):** does a
binary linear code L (length m, dim k < m/2) exist with
log₂χ(L̂)/(m−2k) < log₂(3)/4? Sharpest instance: **χ(cat₈) ≤ 5** (only ≤6
known; ≤5 gives α ≤ 0.3870, a world record unmoved for five years).
**Why us:** χ is exact rank over Z[ω] — floats cannot distinguish rank-5 to
1e−14 from rank 5; an existence hit needs no exhaustion; the search space
([8,3] through [12,5] codes up to equivalence) is mesh-sized.
**Win:** a new world-record simulation exponent, cascading into every
stabilizer-rank paper and the IBM tracker's quoted hardness constants.
**Kill / honest negative:** search exhausts the staked code family with no
hit → publish the certified closure of the length-8 repetition route
(χ(cat₈)=6 needs the exhaustive branch and the two-directional certificate).

## 2. The IBM tracker's fstate instance, on its magic axis

**Target:** `random_graph_sampling/nq70_depth70_checks27_basis_fstate.qasm`
(quantum-advantage-tracker, IBM-staffed, Active, rolling submissions): 70
qubits, 70 face-state rotations (arccos(1/√3) — the F-state QPG analyse),
stabilizer extent 2^23.97, defended against tensor networks at Schmidt rank
2^30 — an axis a stabilizer-rank simulator is structurally oblivious to. The
tracker's own magic-axis hardness figure is a Qiskit Aer extrapolation
(1e7 s ≈ one second per stabilizer term) — an implementation constant, not a
wall. Our exact cost at 70 F-gates: ~2.2e8 terms at the F-state exponent.
**GATE (pre-staked):** a pilot reproducing their Figure 2 at
N=20/30/42 and comparing slopes. Run the pilot regardless — it prices the
exact tier against the incumbent on a public instance.
**Kills:** the `_checks` ancilla variant carries more magic than counted;
CVP scoring needs many amplitudes, not one; the pilot shows their
extrapolation was not the bottleneck. Each kills the submission, none kills
the pilot's value.
**Side audit:** tracker issue #242 claims an exact TN contraction of the
doped instance in complex64 — an exact-arithmetic cross-check of amplitude
batches would be a first-of-kind audit (verify the claim from
arXiv:2608.13110 first).

## 3. Smallest counterexample to stabilizer-fidelity multiplicativity

**The question (verbatim, BBCCGH, Quantum 3, 181 (2019) §5.3):** "whether
stabilizer fidelity is always multiplicative for all Clifford magic states."
Reduces to: is every Clifford magic state stabilizer-aligned? Extent
non-multiplicativity is known only asymptotically and non-constructively
(Heimendahl et al. 2021) — **no explicit finite counterexample exists, and
the first open case is 8 qubits.**
**Why us — best whole-instrument fit:** F(ψ) is a max over a finite
stabilizer set (|S₆|=3.15e8 fits one 4090; |S₈|=4.18e13 is the mesh's size); the
alignment test is exact algebraic equality (needs the CRT carrier); the
exhaustive max is a distributed max-reduction (needs the machine-checked
merge law — and the no-miss direction, `digest_window_faithful`, is exactly
what makes a certified "the maximum is X" a theorem, not an assertion).
**Win either way:** an explicit counterexample converts directly into
cheaper CCZ decompositions (the authors say so); a certified "all Clifford
magic states at ≤6 qubits are aligned" is also a first.
**Bonus in the same paper:** the CCZ-hypergraph transversal-number
conjecture — anticipated, unproven, cheap to test at small n.

## 4. The 3-qubit certified T-count frontier: 6 → 8–10

Gosset–Kliuchnikov–Mosca–Russo's exhaustive meet-in-the-middle (2013) proved
Toffoli=7 and certified the n=3 frontier at T≤6; **it has not moved in 13
years**. Glaudell et al. (Jan 2026) pushed n=2 to T≤12/18 with packed exact
arithmetic and named cluster-scale runs as the next step — with an
explicitly non-cryptographic dedup path, which is precisely the soundness
gap our certificates close. Rebuild the coset MITM on the mesh with the CRT
carrier and the certified merge; depth k certifies optimality to T=2k.
**Also in range:** Gidney's overlapping-Toffoli question (8 T known, lower
bound 5 — the {5,6,7} gap); auditing AlphaTensor-Quantum's unverified gadget
mappings (the field has one prior confirmed miscount: qcla-mod7).

## 5. The verified constant-memory streaming LRAT checker (Lean 4)

Named as the plan of record by the Lean KS-bound formalization
(arXiv:2607.26413: 40.3 TiB of certificate, two uncertified order-23
obligations tracked as machine-readable goals) and independently as "the
next concrete engineering target" by Lean-QEC (arXiv:2605.16523). One
artifact, two papers' stated needs; the machine-checked merge law is already
a large fraction of its soundness argument. Smallest first deliverable:
the two order-23 obligations.

## Side-bets (small, cheap, high-signal)

- **Cryptanalyse Clifford obfuscation** (Bin Yan, arXiv:2608.15963, fresh): a heuristic hardness claim about Clifford-plus-injected-magic where
  "direct simulation" — us — is the named adversary. High signal either way.
- **Answer MQT Bench issue #924**: the maintainer asked for a reference-
  output design and said dense statevectors won't scale; a poly(n)-memory
  pointwise amplitude oracle dissolves the stated objection. Unanswered.
- **QED-C issue #692**: stale reference data, suite capped at 20 qubits —
  an MPS-tier fix in a NIST-convened suite.
- **DARPA QBI IV&V (DARPA-PA-26-02-01, deadline 2026-10-15)**: best
  whole-instrument institutional fit; pull the SAM.gov text by hand.

## Closed doors, recorded so nobody re-opens them

Arbitrary-angle families (RCS, peaked circuits, certified-randomness
pipelines at 56q) are out of the exact tier's scope — one generic rotation
costs ~3log₂(1/ε) T. The asymptotic stabilizer-rank LOWER bound cannot be
moved by finite search (Ω(n) PSV 2022 / Ω̃(n²) approximate, Mehraban–
Tahmasbi 2024). KS-set minimality is settled (Xu–Chen–Gühne, PRL 2020).
The IBM utility experiment is settled; Willow RCS refutation is crowded.
Labib–Russo 2026 MATCHES the qubit exponent on a different orbit (face
state) — it is not a 4→3 block for Clifford+T (verified twice,
independently: `conformance/srank/verify.py`).


## Unlocked 2026-08-27 — by the speed program and the bridge campaigns

**Feasibility re-grades on the standing five** (the 850×/437× magic-tier
stack, the fastest-at-every-n Clifford kernel, Born sampling, the residue
carrier, and the certified tuner all landed after the original grading):

- **#1 (beat α=0.3963)**: the 907× per-branch engine makes the
  decomposition search's exact-rank verifications cheap; the code-family
  sweep is now comfortably mesh-sized. UPGRADED.
- **#2 (IBM tracker fstate)**: the pilot's cost collapsed with the stack;
  the full 2.2e8-term evaluation moves from campaign-scale to
  routine-scale on the mesh. STRONGLY UPGRADED — the pre-staked pilot
  gate is unchanged and still gates the submission.
- **#3 (stabilizer-fidelity multiplicativity)**: exact max-reduction now
  rides the proved merge law with two-directional certificates end to
  end; |S₆| is trivial, |S₈| remains the mesh's job. UPGRADED.
- **#4 (3-qubit T-count frontier)**: the affine rewrite is exactly the
  MITM's inner loop. UPGRADED.
- Side bets: the Clifford-obfuscation cryptanalysis (we are the named
  adversary) got 850× cheaper; MQT Bench #924's pointwise oracle now
  exists as `amplitude_tuned` + Born sampling — the answer can be a PR,
  not a design sketch.

### 6. The ω-curve as a laboratory observable — unitary gravity vs collapse

**Opened by BRIDGE-2/3's measured ω = 0,1,0,1.** The interference
visibility of a mass superposition under gravitational which-path
recording is a real observable (the BMV gravitationally-induced-
entanglement program measures its initial slope; Penrose–Diósi stakes
where it first leaves 1). Our exact systems exhibit the FULL curve for a
unitary matter–geometry coupling — including the REVIVAL, which every
collapse model forbids. **Campaign: a prereg staking the ω-curve shapes**
— unitary (revival at the derived time) vs collapse (monotone loss) vs
discrete-time/Floquet (harmonic/aliasing structure) — as exact templates
computed on the bridge instruments, published as the discriminating
observable for the gravitational-decoherence experiments. The toy's
frequency is a parameter and is never quoted as nature's; the CLAIM is
the observable's existence, its shape families, and the revival as the
kill condition between theory classes. Referee: the derivations
two-routed on the exact instruments. Kill: a shape family shown
degenerate (unitary and collapse curves indistinguishable at realizable
sensitivity) kills the discriminator claim.

### 7. The exact gauge-dynamics harness as an instrument

The bridge campaigns left behind a reusable instrument: exact unitary
Floquet dynamics of quantum doubles with charged matter, full-scope
constraint gates, two-route verification, and closure-defect measurement.
Two niches it opens: **exact anyon/topological-quantum-computing
verification** (braiding and fusion as exact statements, a referee for
TQC hardware claims in the same sense the Clifford engine referees
circuit claims), and **closure-defect measurement as a portable method**
— the same v∘T vs T_cl∘v defect, posed on the crystal tier's gauge
dynamics (SCHWINGER's instrument) and on stabilizer dynamics, connecting
the bridge programme back to the Ω campaigns that started it.


## Status and new campaigns, 2026-11-29

*Appended; nothing above this heading was edited. Part A gives the status of each
campaign above in the record's own words. Part B opens campaigns 8 to 16, each with its
referee and its kill. Effort is sized by compute and scope; no calendar is given. Records named
as "survey" or "note" are read-only notes from 2026-11-29 that are not in the tree.*

### A. Status of the campaigns above

**#1 Beat α = 0.3963 (χ(cat₈) ≤ 5): not run.** No search over [8,3] to [12,5] codes and no
record of χ(cat₈) exists. What was run is next to it. The port of the Kissinger–van de
Wetering–Vilmart rule realises exponent 0.4111 at t = 28 and 0.4027 at t = 64, approaching
0.3963 from above (`conformance/srank/MAGIC5.md`); the branch-count exponent fitted over
t = 8 to 28 is 0.3962 against the published 0.3963 (`conformance/qasm/QVM_ACUITY1_RESULTS.md`),
a CONVERGENT FINDING on QPG and Bravyi–Gosset: it confirms the port and moves nothing. The
nearest search is QVM-RANK-1 on |H⟩^⊗7 (`conformance/rank/QVM_RANK1_RESULTS.md`): G1 NOT MET
(no six-term witness in 30.4 h on seven cores), G2 MET, G3 MET as a partial exclusion (no
3+3 or 2+4 split; both known six-copy classes lift in 0 ways), G4 MET (64 batches, 4,260
folds struct-equal); it says "the exponent question is untouched". Upstream has moved:
`unitaryfoundation/stabrank` holds χ(|H⟩^⊗7) ≥ 8 (`bounds/qubit_H-m7-lower-8.json`, merged
2026-11-26), which excludes every decomposition with six or seven terms. That implies the
programme's seven-copy exclusions: a CONVERGENT FINDING, ours credited as arriving second.
`TIERS.md`'s row reading `6 ≤ χ ≤ 9` predates it; with the upstream bound the cell is
`8 ≤ χ ≤ 9`. For the face-state orbit Bevins (arXiv:2610.17500) claims γ ≤ 3/8 = 0.375,
unverified here; for the H-type orbit the record is unchanged
(`conformance/prior_art/QVM_FIELD_2026-11.md`). Status: open, and the H^⊗7 branch is superseded
by upstream.

**#2 The IBM tracker's fstate instance: pilot run, narrowed; submission
not run and superseded.** The pilot's first reproduction (a flat ~10³ s curve)
put the face rotations terminally before measurement, and a diagonal
layer before computational-basis measurement leaves the output distribution unchanged, so
that family was magic-free. What stands as measured (`conformance/fstate_pilot/PILOT_RESULTS.md`):
Aer 0.17.2's extended_stabilizer rejects `rz` at any angle; the accepted `p(θ)` form costs a
size-independent ~31 s (31.1 s at one qubit, 31.8 s at sixteen). On the corrected family
(`tdg; h; p(θf); h`) the time is 31.4 s through N ≈ 18, then 33.4, 40.9 and 66.1 s at N = 20,
22 and 24. The slope claim is the bracket 0.25 to 0.35 decades per qubit on floor-subtracted
excess at those three points, anchored only to N = 24; N = 42 is not reachable under current
defaults. The record also withdraws its own "reproducible from this repository" line: no
generator is committed, the tracker's circuits are not vendored, Aer is not installed. The
numbers stand as measured, and the rebuild (vendor with a pinned hash, commit the generator
and harness, pin Aer, reproduce N = 2 to 24) is owed before any claim cites them as evidence.
The submission: the 2026-11-29 survey of the tracker found instances of 49 to 98 qubits, each
already carrying classical entries, including exact sampling of the 70-qubit doped instance
(#261 on 8 H200, #262 on one CPU). Not run; superseded. Side audit of issue #242: not run.

**#3 Stabilizer-fidelity multiplicativity: run; no counterexample; the question is
unanswered.** Every stake MET at each rung, exact and without floating point
(`conformance/rank/STABFID1_RESULTS.md` to `STABFID45_RESULTS.md`). |S_n| = 2,423,520 at
n = 5 (0.19 s all of n = 1 to 5); 315,057,600 at n = 6; 81,284,860,800 at n = 7. Exact F:
|CCZ⟩⊗|CCZ⟩ = 81/256 (n = 6); |CCZ⟩⊗|K₄⁽³⁾⟩ = 81/256 (n = 7, 0.957 s, a planted GPU fault
convicted); |K₄⁽³⁾⟩⊗|K₄⁽³⁾⟩ = 81/256 over all 41,780,418,451,200 states (n = 8): exact
certification, 1,202.48 s against a 1,200 s cap (branch (b)), 257.89 s with the optimised
kernel (`STABFID3_RESULTS.md`); |CCZ⟩^⊗3 = 729/4096 (n = 9, branch B9-2); |K₅⁽³⁾⟩^⊗2 = 1/4
(n = 10, branch B10-3; the single-copy F is 1/2, and the 25/64 in one program header is the
full-support sector). Both n = 9 and n = 10 were seen before they were run, so
`STABFID45_RESULTS.md` is a banking campaign and not a blind one; the n = 10 quotient and one
Cauchy-Schwarz sector are sampled; the Rust verifier of record
(`STABFID45_RUST_RESULTS.md`) agrees with the Python on every gate. `STAB_ALIGN_PREREG.md`
with Amendment 1: every real 4-qubit Boolean phase state and every real cubic phase state on
at most 6 qubits is stabilizer-aligned, so F is multiplicative over their products. The
prior-art screen (2026-11-29) reads the criterion as Bravyi et al.'s own (Definition 9,
Theorem 5, Corollary 4: F ≥ 1/4 implies aligned); the enumeration class by class is new as
a computation and is a check of their definition, not a new criterion. Prior art on the
values: n = 9 (729/4096) and n = 10 (1/4) are forced by Bravyi et al. 2019 (Theorem 5 with
Corollaries 3 and 4) given the single-copy values, so they are a CONVERGENT FINDING; the
single-copy F(K₅⁽³⁾) = 1/2 is NEW (not found in print; the tables of two hypergraph-state
papers were not opened); the reach and the real-state reduction are a CONVERGENT FINDING
with Hamaguchi et al. (arXiv:2406.16673, 2311.01362); the integer-only arithmetic with a
certified argmax, the sector prune, the half-split step and the GPU kernel are NEW within
the screen's limits (Heinrich–Gross, arXiv:1807.10296, was not opened, so the symmetry
quotient is not cleared). Its recorded weaknesses: the violation detector is fired by a plant only
at n = 3 (SA-NEG, added after the freeze); the n = 7 rung of the frozen scope is not run.
Sweeps on states of at most three qubits are a CONVERGENT FINDING on Bravyi et al.'s
theorem. Open: all Clifford magic states, the complex 4 + 4 pairs, the 7-qubit cubic orbits.
The CCZ-hypergraph bound F ≥ 2^(−τ(H)) had 0 violations in 13 hypergraphs at n = 3 to 5
and 0 in 5 at n = 6 and 7; the transversal-number conjecture itself was not tested beyond
that. Status: open, with next steps in campaigns 8 and 15.

**#4 The 3-qubit T-count frontier: not run.** No coset meet-in-the-middle exists in the tree.
`FENCES.md` P18 records that `zx.rs` has no extraction back to a circuit, which a T-count
result would need. The overlapping-Toffoli question and the AlphaTensor-Quantum audit: not run.

**#5 The streaming LRAT checker (Lean 4): not run.** No LRAT file exists under `lean/`.

**Side-bets.** Clifford obfuscation (arXiv:2608.15963): not run; no record. MQT Bench #924:
not answered; the survey read it open with 8 comments; `amplitude_tuned` and Born sampling
exist in `engine/crates/holon/src/run.rs`, and no benchmark number for the oracle is on the
record. QED-C #692: superseded; the issue is closed ("fixed with PR #762", 2025-09-15, per the
survey). DARPA QBI IV&V (deadline 2026-10-15): no submission is on the record.

**Closed doors.** Unchanged. Labib–Russo is still a match on the face-state orbit, not an
H-type block (`conformance/srank/verify.py`: fidelity 1.0 on the face state, 0.8249 on the
π/8 state).

**#6 The ω-curve as a laboratory observable: the instrument ran; the campaign did not.** The
curve ω = 0, 1, 0, 1 stands, two-route verified on two triangulations: BRIDGE-2 "five rungs
pass frozen on both graphs; one fires by theorem" and BRIDGE-3 "ALL GATES PASS, BOTH PLANTS
FIRE" (`conformance/gravity/BRIDGE2_RESULTS.md`, `BRIDGE3_RESULTS.md`), on a finite D4 toy.
BRIDGE-5 and BRIDGE-6 are VOID (kept, no rescue); BRIDGE-7's posable half fired: the charged
channel's difference does not reach the distant loop-class reading (`BRIDGE7_RESULTS.md`,
M-LOOP-BLIND). No preregistration of the three shape families (unitary with revival,
monotone collapse, Floquet aliasing) and no template curves are on the record. Not run; open.

**#7 The exact gauge-dynamics harness: run as an instrument; both niches only in part.**
Records: WILSON-1 VOID; WILSON-2 VOID on a misstaked null with the substantive gates passing;
CLOSURE-2 VOID by plant; CLOSURE-3 ALL GATES PASS ("the missing memory is second-order");
CLOSURE-4, then 4B, branch (a) on a validated instrument (all in `conformance/gravity/`).
Anyons: FERMION-0 on the toric code, 12 × 12 torus, engine against stim on 6,061 of 6,061
circuits, braid signs 100 of 100 each; verdict "branch (a) as amended ... a re-finding, as
staked" of Kitaev and of Levin–Wen (`conformance/crystal/FERMION0_RESULTS.md`); it is on the
tableau tier, not on the Floquet harness, and no TQC hardware claim has been refereed.
Closure defect off the bridge: SCHWINGER-4 reads the defect between two screened pairs
decaying at the banked meson mass, ratio 0.9945 and 1.0062 on the two columns against a
band of 0.8 to 1.2 (`conformance/crystal/SCHWINGER4_RESULTS.md`; the Python arm's cross-check is
CONFIRMED on both columns), and the mesh node LG passed every gate
(`conformance/mesh/LG_RESULTS.md`). On stabilizer dynamics: not run. Status: open.

### B. New campaigns

### 8. STABFID-6: exact stabilizer fidelity at n = 11, and the 4-qubit inequality

**Arm A, n = 11.** The value for |CCZ⟩⊗|CCZ⟩⊗|K₅⁽³⁾⟩ is 81/512 ((9/16)²·(1/2)), forced by
Bravyi et al.'s Theorem 5 because every factor is aligned. The run cannot show a violation;
it is an instrument run at a size beyond the published n = 9 (floating point) and n = 10
(real-state extent). |S₁₁| = 360,118,938,418,219,918,080,000, 4,098 times |S₁₀|, so the
quotient and sector reductions of n = 9 and 10 carry the load. It is a banking campaign and
says so in its header. **Referee:** an independent verifier sharing no code with the search,
applied to every witness (the STABFID-45 form); plants as in STABFID-45 (a planted GPU fault
and a corrupted target convicted). **Kill:** a value other than 81/512 is a bug until two
verifiers say otherwise.

**Arm B, blind.** The open question reduces, at 4 qubits, to one inequality: the only
stabilizer projector of rank 2⁴ on 4 qubits is the identity, so F₄ = 1/4 for every 4-qubit
state, and by Lemma 11 a 4-qubit state is aligned exactly when F ≥ 1/4. By Theorem 5, a
4-qubit pure state φ with F(φ) < 1/4 gives F(φ ⊗ φ*) > F(φ)² at 8 qubits. So: does any
4-qubit pure state have stabilizer fidelity below 1/4? That reduction is the screener's own
derivation, not found stated in print, and the preregistration draft must check it before
it is used. If no such state exists, every 4-qubit state is aligned and the 4 + 4 case is
closed; the same question at n = 5 and 6 involves F₄, F₅, F₆ against F₀. **Why us:** the
36,720 four-qubit stabilizer states are enumerated exactly in milliseconds, and the n = 8
exhaustive kernel checks any state found. **Win:** one explicit 4-qubit state with
F < 1/4, certified exactly and confirmed by F(φ ⊗ φ*) at n = 8, which is the first explicit
small counterexample to multiplicativity; or a certified minimum of F over 4-qubit states at
or above 1/4. **Plants:** a state with F ≥ 1/4 must return aligned; a mutated criterion
(the 2^(k/2) factor removed) must flag a known-aligned state, which closes the gap
`STAB_ALIGN_AMENDMENT_1.md` records. **Kill / honest negative:** the search over the staked
family finds no state below 1/4 and is reported as covering that family, not as an answer
over all 4-qubit states, unless the minimisation is certified. Places to look, none opened:
the 4-qubit Clifford-orbit states, and states tied to the Barnes–Wall lattice
(arXiv:2503.04101). **Compute:** the minimisation over 4-qubit states costs far less than
n = 8; each candidate costs one n = 8 exhaustion. The preregistration is in draft and is
not frozen.

### 9. The witness-equivalence test for the six-copy rank-6 decompositions

**The question.** Is either of the programme's two verified rank-6 decompositions of
|H⟩^⊗6 (term dimensions 2,3,5,5,6,6 and 1,4,4,5,5,6) in a class distinct from the board's
witness (1,2,5,5,6,6) under copy permutations and the symmetry of |H⟩? The term-dimension
pattern does not decide it: |H⟩ is fixed by the Hadamard gate, so a Hadamard on one copy
maps a decomposition to another with different supports. The record is also unreconciled
on the count: `QVM_RANK1_RESULTS.md` reads "two known classes", while
`conformance/rank/shot/classes6.txt` holds four decompositions and `lifted7.txt` lifts
"4 of 4 entries"; the first task is to say which of the four fall in one class.
**Why us:** the symmetry reduction exists (`holon::stabrank`, orbit counts equal to
Burnside's at m = 3, 4). **Win:** a class upstream does not have, which gates the
submission to stabrank (a pull request adding two witnesses, drafted without claiming
inequivalence). **Referee:** stabrank's own verifier on every file, and an exact canonical
form for a decomposition under the group. **Plants:** the board witness after a random copy
permutation and random Hadamards must be called equivalent to itself; two decompositions
known to differ in some invariant must be called distinct. **Kill / honest negative:** all
equivalent to the board's class means the PR adds witnesses, not a class, and the finding
"a second class" in `QVM_RANK1_RESULTS.md` section 5 is corrected by a dated amendment.
**Compute:** four decompositions, exact in the ring; small.

### 10. The order-difference formula as a general instrument

**The question.** For one frame made of an evolve step and a read step that do not
commute, the difference between "read then evolve" and "evolve then read" equals the change
in the read's strength per frame, δ, times the logarithmic slope of the yield in the read's
rate: D = (Y_RE − Y_ER)/Y_sym = δ · d ln Y_sym / d ln κ. The running campaign reports that
the engine confirms it in 12 of 12 cells on the fixed-count ladder and finds exactly zero on a
ladder whose read strength does not change (δ = 0). Those numbers were reported to the lead
and the results file is not yet on main; this entry waits on it and cites it when it lands.
Is the formula a property of leptogenesis, or of any two-step frame? **Why us:** the engine
already holds three carriers with a non-commuting evolve and read: the shallow-water
coarse-graining in `engine/crates/holon-render/src/km_world.rs` (read = the coarse block
projection), the water observatory's driven response (`RESPONSE1_RESULTS.md`), and the
Clifford+T mesh's merge order (`conformance/bigqvm/MESH_CLIFFORD_RESULTS.md`). **Win:** the
formula holds on a carrier outside leptogenesis with its own δ and slope measured
independently. **Referee:** the prediction is computed from δ and the symmetric yield alone
before the two orders are run; the two orders are the measurement. **Plants:** δ = 0 must give
exactly zero; reversing the sign of δ must reverse the sign of D. **Kill / honest negative:**
a cell where the plants hold and the formula misses by more than the staked tolerance, on a
carrier where the commutator is nonzero, confines the formula to the toy; that is reported
as such. The tolerance, cell count and carrier are staked in the preregistration.
**Compute:** two orders times the cells on the chosen carrier; the water and mesh carriers
are the larger.

### 11. The fixed-duration walk and the per-decay normalisation

**The question.** The banked coefficient c = 0.30 to 0.35 was measured on a ladder with a
fixed number of frames per Hubble time, n. The frame's own walk has a fixed duration, one
Planck time, so n = 1/(Hτ) grows as z² through the run, and on that walk the first-order
bias has the opposite sign and a different weighting (the order note's section 3.4). Does
c/n carry to it, with the engine's c = d ln Tr_sym / d ln κ and the net per decay
−∫ρ(z)/n(z) dz? Second, is the per-decay normalisation c/n or c/2n: one decay gives one
lepton or one antilepton, so the sector sources are g/2 each, a factor of two in every frame
count (at K = 46 the walk needs n = 5.80 × 10⁴ in one convention and 2.90 × 10⁴ in the
other). **Status:** running, staked at `a087e64` on branch `baryo/const-tau-walk`, results
unread; its sibling, the washout range 50 to 60 on the banked ladder, is running and staked
on `baryo/two-sector-k60`, also unread. **Referee:** the formula's prediction written
before the run; plant: the ladder uniform in z, which gives zero. **Kill:** the sign or
weighting of the constant-τ walk differing from the prediction, or the two normalisations
not separated by the run. **Compute:** the two-sector walk at the staked grid.

### 12. The cell's size from the horizon entropy of the walk

**The question.** The ground-state entanglement entropy per boundary cell, k, fixes the
cell's length as l = 2√k Planck lengths. The note's verdict is "not determined": one
2-component naive-lattice Weyl field gives k = 0.0944 nat per cell (0.0118 per cone, the
mapping to chains not yet checked); the Standard Model's content gives about 0.75 to 1.4 if
each Weyl field is one cone and near 5 with doublers. Hypotheses, staked before the
function is written: k = 1/4 (l = 1, the Planck cell); k = 1 nat (l = 2, a cell of two
Planck lengths); k = ln 2 (l = 1.665, one bit per cell). **Instrument:** the quadrature of
`ENTROPY.md` section 3.2 as a Rust function in the engine: midpoint grid over (k_y, k_z),
m = √(sin²k_y + sin²k_z), λ = e^(−2 asinh m), ε = πK(k′)/K(k), the corner-transfer sum with
the AGM for K. **Referee:** the half-line correlation-matrix route (2L × 2L, L = 12 ξ),
compared at m = 0.1, 0.5 and 1.0; until that agrees the 0.0944 is not banked. **Plant:** the
referee must convict a mapping with ε off by a factor of two. **Win:** k fixed to within
30 % of a lattice and field content the frame itself names; k = 1 and k = ln 2 differ by
44 %, so separating them needs about 20 %. **Kill / honest negative:** k moving by more than
a factor of two under a choice the frame has not made (the doubler count, the gauge and
Higgs walkers, bare against renormalised entropy), which is the note's verdict now. The
result is then stated as the species problem, arrived at from the frame's side. **Compute:**
the quadrature is small; the referee scales as the segment length and is the larger part.

### 13. The one-loop limiting speeds of an interacting walk

**The question.** Does a fixed cubic Planck grid with interactions meet the Lorentz bounds?
The note's estimate says no: the electron–photon speed difference D_e = v_e − v_γ is about
+4 × 10⁻⁴ to +1 × 10⁻³ against bounds of 10⁻¹⁵ (collider), 6 × 10⁻²⁰ (best electron
combination) and 10⁻²⁷ (nucleons), a miss by 12 to 24 orders; the exact lattice symmetry
group contains no boost, the infrared flow removes a factor of 1.3 to 10, and the frame's
equal bare speeds leave no tuning to cancel it. Only the electric half of the photon side
is evaluated (checked against the QED beta function). **The campaign:** evaluate K_B and
K_Σ of `LOOP.md` section 5, the 4D subtracted integrals over (q₁, q₂, q₃, Ω), as a Rust
quadrature. **Referee:** its four gates (the log coefficient 8e²/(12π²) in each of Z_E and
Z_B; δ_f and δ_γ ≥ 0; a − b independent of the photon gauge parameter; the same code with a
Euclidean hypercubic regulator returning D = 0 to machine precision). **Kill:** the integral
confirming D_e in the estimated band, which closes the fixed cubic grid as a Planck grid;
that is the expected outcome and is recorded as a result. **The alternative to test** if it
does: a grid that is not fixed. The note's ways out are a Lorentz-invariant discreteness
(a sprinkling, at the price that no finite-valency graph attaches to one), exact
supersymmetry (not known on a lattice), or a bare speed per species (18 tunings). Which of
these a walk can take is the next question. **Compute:** a 4D quadrature with a
subtraction; modest.

### 14. The supersymmetric reader: CLOSED

Read 2026-11-29 (`SUSY.md`): at tan β = 50 and K = 46 the order mechanism reaches 0.4 to 1.0
of the observed 6.1 × 10⁻¹⁰ (c/n; 0.2 to 0.5 with c/2n), only with frames counted at T = M
and at M = 6 × 10¹⁵ to 1.06 × 10¹⁶ GeV; counted where the asymmetry forms it is 1.1 × 10⁻²,
about 90 short. Verdict as staked: NEAR, blocked by the gravitino bound. The mechanism needs
T of 10¹⁵ to 10¹⁶ GeV; thermal gravitino production limits supersymmetric cosmology to
about 10⁶ to 10¹⁰ GeV, 5 to 10 orders short, and the excess scales as T². The note names no
open calculation that would decide it; its "not done" list (thresholds at the soft scale,
K below 8, the SO(10) value K ≈ 1) does not touch the gravitino bound. Not a campaign to run.

### 15. Benchmark entries and a methods note

**ABSTRACTS** (arXiv:2608.24370; a pull request is invited by the venue). A benchmark entry,
not an open problem: the wrapper (a QASM string in, the amplitude ⟨0…0|C|0…0⟩ out) and one
local run under their stated limits (2 vCPU, 2 GiB, 5 min a circuit) come before any
submission, because a submission triggers their run and they ask not to resubmit
incrementally. Prepared in part and stopped for a scheduler breach. The certified-ε mode is
acceptable to the suite ("approximate simulators are not marked as failed"). Referee: their
own reference outputs; kill: a circuit under the limits on which the exact tier exceeds
them is reported as such. `conformance/qasm/QVM_BENCH2_PREREG_DRAFT.md` plans this arm.
**Methods note on exact stabilizer fidelity** (the STABFID-1 to 45 instrument). The screen
is done (Part A, #3): it credits Hamaguchi et al. and Bravyi et al., and what is left to
claim is the single-copy F(K₅⁽³⁾) = 1/2, the integer-only certified argmax, the sector prune,
the half-split step and the GPU kernel. Still owed before it is written: the two
hypergraph-state papers' tables, Heinrich–Gross, and the rest of 2406.16673. Compute: none.

### 16. Melting by direct coexistence, for the mW model

**The question.** The documents once stated a melting bracket of 265 to 280 K by direct
coexistence against the published 274.6 K (Molinero and Moore 2009). No record holds it: on
main, melting in `km_world.rs` is a one-point calibration to 274.6 K, not a coexistence
measurement (`STANCE.md`; the audit of 2026-11-29). **Why us:** the mW core exists and
reproduces the model's density, 0.9985 against 0.997 g/cm³, and its cohesive energy,
10.05 kcal/mol. **Win:** a coexistence run of the engine's mW water with the melting
temperature read from the interface's motion, bracketing the published 274.6 K. **Referee:**
274.6 K; the bracket and its width are staked before the run. **Plants:** a coexistence
cell started all liquid and one started all solid must each move to its own phase at a
temperature clearly above and below the bracket. **Kill / honest negative:** a bracket that
excludes 274.6 K is a MISS, named as one; an interface that does not move at any
temperature in the window means the cell is too small or too short, and no melting
temperature is claimed. **Compute:** a two-phase cell at each temperature of the bracket;
the cell and run lengths are staked in the preregistration.

### D. Open questions as campaigns (2026-11-30)

Each line is a question and the run that decides it. A stake is committed before its run, as for
every campaign above. These were carried as caveats beside results in the root documents and
the declarations `cosmos.frame`, `cosmos.frame_walk` and `cosmos.frame_join`; they live here
now.

- **17. The cell's size.** Question: the cell is put in as one Planck length; what does the
  walk's horizon entropy per cell give? Run: the horizon entropy per cell of the two-sector
  walk against `π N²` nats, with the stake for the ratio committed first.
- **18. Lorentz covariance with interactions.** Question: is the frame Lorentz covariant when the walls
  interact?
  Run: a covariance test of the interacting walk, its bar committed first.
- **19. Gravity's strength.** Question: what strength of gravity does the frame give? Run: the strength measured on the walk and set against `M_Pl`, its bar committed
  first.
- **20. The gauge groups, the couplings and the masses.** Question: which groups, couplings
  and masses the walk forces, beyond the lightest neutrino `2.2404` meV. Run: one named
  coupling or mass at a time, each staked before it is read.
- **21. Which sector takes which order.** Question: the walk gives matter `ER` and antimatter
  `RE`, or the reverse; swapping flips the sign exactly. Run: a prediction whose sign differs
  between the two assignments, staked before it is read.
- **22. Washout above 46.** Question: the frame counts and the epoch at washout strength `K` of
  50 to 60. Run: the blind stake `baryo/two-sector-k60`, already committed and running; its
  numbers are not read before it closes.
- **23. The reader's derivation.** Question: the walk runs at a reader rate of 0.03 to 0.5 of
  the expansion rate, about a thousand times the Standard Model's tau Yukawa (`2.5e-5`) at
  `1e16` GeV; what supplies it? Run: the lepton-flavour interaction at `1e16` GeV derived from
  a stated model and compared with the range, bar committed first.
- **24. Frame counts above 128 at the reference epoch.** Run: the walk at `n_M = 256` (460800
  frames), which needs a longer scheduler limit than the one it was refused under.
- **25. The reader's supersymmetric coefficient and the neutrino splittings.** Run: FRAME-JOIN-1
  repeated with the supersymmetric coefficient of the reader and the splittings read from the
  primary NuFIT 6.0 tables.
- **26. The exact programme's remaining theorems.** Theorem 2's general mechanization; T1's
  general converse; the continuum limit of the deficit ladder; 3+1 constraints; deriving the
  dynamics from closure; the informed-rent object with its restriction stated as information.
  Run: the Lean statement of each, with the plant that must fail without it.
- **27. The water observatory's open readouts.** Whether density plus momentum closes at any
  cell size at equilibrium; the readout cadence of a fluid element; the Stokes-Einstein
  violation (about `5×` at `k = 0.27 Å⁻¹`) and whether `η(k → 0)` closes it; locality on the
  cell graph; nonlinear views; the model's long-wavelength sound speed. Run: each as its own
  stake on the observatory's carrier.
- **28. Freezing, driven systems, the nucleus.** Crystallisation and the hydrogen-bond network
  under it (`TIERS.md` section 6); the driven and cross-system campaigns of `TIERS.md` section
  1.5; the nucleus as a derived quantity. Run: one preregistered measurement each.
- **29. The weak-coupling vacuum at `x = 16` past `N = 12`.** Run: a compressed Pauli
  matrix-product state or perfect Pauli sampling, built and gated.
- **30. What supplies the consumer when none is declared.** Quantum Darwinism's redundancy of
  conserved charges and order parameters, against the removability gate. Run: the redundancy
  measured on a carrier, stake committed first.
- **31. The reasoning-trace dictionary and the organised share by tier.** Run: the dictionary's
  transfer to the named target; the organised share measured at each tier (`OBJECT.md`, "Two
  portions").
- **32. The selection rule blind on an unread carrier.** Question: does the rule in
  compression form pick the right summaries on a carrier it has not read? Run: a frozen stake
  on an unread carrier, and a sweep over several consumers on the reasoning traces.
- **33. A generated scene certified end to end.** Question: can a scene generator produce a
  scene whose tables certify end to end? Run: the generator on a held-out scene, its bars
  frozen first.

## Results, 2026-11-30 to 2026-12-01

*Appended; nothing above this heading was edited. Each entry gives the finding first, then its
numbers and its record. HIT means a stake of the project's own met; CONVERGENT FINDING means the
engine arrived at another programme's result, credited by name (`STANCE.md`, "Three words").*

### E. The unification lane (`engine/crates/holon-unify`, records in `conformance/unify/`)

The frame's matter excess sits at the grand-unification scale (`OBJECT.md`, the frame's own
walk). This lane asks what the forces and the matter must be at that scale, one campaign per
question, each staked before its code. Together they answer campaign 20 above for the groups, the
charges, the couplings and the third family's masses.

- **GROUP1: SO(10) is the smallest group that holds one generation in one representation.** Of the
  132 irreducible representations of dimension 2 to 32 in the 30 compact simple groups of rank at
  most 8, exactly 4 are chiral and anomaly-free: SO(10)'s 16 and 16bar, and E6's 27 and 27bar. SO(10)
  (dimension 45) is the smallest; SU(5) holds a generation only as `5bar + 10`; every hit gives
  `sin²θ_W = 3/8` at unification. Stakes G1, G2, G3 met: three HITs, each a CONVERGENT FINDING on
  Georgi and Glashow, Fritzsch and Minkowski, Georgi, and Gürsey, Ramond and Sikivie
  (`GROUP1_RESULTS.md`).
- **CHARGES1: the generation's charges are the unique answer of their size.** An exhaustive search of
  chiral, anomaly-free sets (182 million and 277 million nodes on the two arms) finds that 15 states
  is the smallest set in which one field carries colour, weak isospin and hypercharge together, and
  that at 15 states the only answer is the Standard Model generation `Q, u^c, d^c, L, e^c` with
  `6Y = 1, −4, 2, −3, 6`, up to relabelling. With a neutral singlet the 16-state answers all lie in
  the plane of `Y` and `B − L`, which is the 16 of SO(10). The smallest full-content set has 14
  states, a family of twelve, found here. A CONVERGENT FINDING on Geng and Marshak, Minahan, Ramond
  and Warner, Babu and Mohapatra, and Lohitsiri and Tong (`CHARGES1_RESULTS.md`).
- **RUNNING1: the three couplings meet.** At two loops with superpartners at 3 TeV and
  `tan β = 50`, the couplings meet at `M_U = 1.044e16` GeV with `1/α_U = 26.03`; the strong
  coupling misses the meeting point by `D = −0.127`, inside the staked `|D| ≤ 0.69` by a factor of
  5.4 (a HIT). The meeting falls inside the frame's epoch `1.25e16` to `1.85e16` GeV for
  superpartners between 522 and 1724 GeV, and all three couplings meet exactly near 1.6 TeV at
  `1.26e16` GeV (`RUNNING1_RESULTS.md`).
- **MASSES1: the top mass, the strong coupling and the proton mass from the unification point.**
  With one Yukawa coupling at `M_U` fixed by the tau mass, the run gives `m_t = 174.8` GeV against
  `172.57` (1.3 %); read backwards it gives `tan β = 48.9`, inside the frame's reader range of 45 to
  55. With no measured strong coupling anywhere, `α_s(M_Z) = 0.1196` against `0.1179`;
  `Λ⁽³⁾ = 352` MeV against `338`; and the proton mass `0.977` GeV against `0.938`. Four HITs; the top
  mass, `α_s` and the proton scale are CONVERGENT FINDINGS on Ananthanarayan, Lazarides and Shafi and
  on Hall, Rattazzi and Sarid (`MASSES1_RESULTS.md`).
- **SPECTRUM1: the superpartner spectrum the point admits.** Of 23,520 grid points, 18,859 break
  electroweak symmetry and 3,851 also meet the bottom threshold and the coupling window. The
  survivors are heavy: `μ > 0` at 2.6 to 19 TeV, first-family squarks from 3.8 TeV, a bino or a stau
  lightest at 1 to 1.9 TeV, the gauginos in the ratio `1 : 1.9 : 5.3`. 3,440 of them pass the LHC
  limits. The colour-triplet Higgsino gives `p → K⁺ ν̄` a median lifetime of `4.7e27` yr. Stakes S1,
  S3, S4, S6 and S7 met: five HITs; the heavy spectrum is a CONVERGENT FINDING on Baer and Ferrandis
  and on Blažek, Dermíšek and Raby (`SPECTRUM1_RESULTS.md`). The lifetime is the question TRIPLET1
  takes up (campaign 41).
- **GENERATIONS1: the walk's doublers come in twos, not threes.** The three-axis walk has 8 Weyl
  nodes, 4 of each chirality, all at one cell per frame. Its exact symmetry group is a 2-group of
  order 64, so its orbits have 1, 2, 4 or 8 members: 2 orbits of 4 under the chirality-keeping
  symmetries. The three axes enter as `2³`, not as a triplet; a symmetric step does group in threes
  (`1 + 3 + 3 + 1`), and the walk's split step order is what removes it. Stakes N1, N2, N3 met: three
  HITs; the node count is a CONVERGENT FINDING on Karsten and Smit and on Nielsen and Ninomiya
  (`GENERATIONS1_RESULTS.md`).
- **LINKS-1: the strong force's link confines the Casimir way.** On the same chain, SU(2) and SU(3)
  links bind static charges with a string tension per link of `C_F`: slope `0.749997` against `3/4`
  and `1.333328` against `4/3`, a ratio of `1.77778` against `16/9`. Every low state is an exact
  colour singlet (Casimir `≤ 2.9e-15` in 20 of 20 cells), and the U(1) case matches the dense
  reference to `2.7e-13`. Stakes S1, S2, S3 met: three HITs; the Casimir scaling is a CONVERGENT
  FINDING, the textbook 1+1D result (`LINKS1_RESULTS.md`).
- **CELL1: the cell is 3.25 to 3.71 Planck lengths.** The walk's filled band carries
  `k₁ = 0.4343` nat of entanglement per boundary cell, by the correlation-matrix route
  (the naive two-component fermion gives `0.3933`). Under the staked species rule the cell is
  `l = 3.25` to `3.71` Planck lengths, central `3.53`; a cell of 2 Planck lengths or one bit per cell
  are both below the band. Two findings beyond the stake: the walk's entropy depends on the cut's
  axis (`0.194 : 0.389 : 0.720`), and the time-reversal-broken walk gives exactly `ln 2` per cell
  (`CELL1_RESULTS.md`). This answers campaigns 12 and 17.
- **ORDER_LIMIT1: the order coefficient climbs to 1.** In strong washout the order coefficient's
  maximum is `c_max = 1 − 2/√(Λ + γ) + …` with `Λ ≈ (1/3) ln K + ln ln K`, so `c_∞ = 1` for every
  flavour mix; the banked values are a slow logarithmic climb that passes `3/8` at `K = 261`. Written
  before the `K = 50` to `60` run was read, the formula forecast `c_max = 0.3508, 0.3523, 0.3537`; the
  run then measured `0.3504, 0.3520, 0.3534` at `p = 0.5` (`ORDER_LIMIT1_RESULTS.md`;
  `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`, table 6).

### F. The frame, the walk and the vacuum

- **Campaign 22, washout above 46: met.** The blind stake `baryo/two-sector-k60` put the crossing
  of the target asymmetry at `K* = 55.2` (window 54.8 to 55.5). The walk crossed at `K = 55.25`
  (`p = 0.3`) and `55.24` (`p = 0.5`), with order `1.0000` in `1/n` at every row: a HIT
  (`conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`, "K = 50 to 60").
- **FRAME-JOIN-1: the joining relation and the lightest neutrino.** At inputs fixed in advance the
  walk gives `n* = 1.686e4` frames per Hubble time at `T = 1.88e16` GeV and a final horizon of
  `1.979e61` cells, `1.929` times the measured `1.026e61`, inside the staked factor of 2. The
  lightest neutrino is `2.2404` meV; normal ordering sums to `61.36` meV, under the `64.2` meV bound.
  Two HITs, counted in `STANCE.md` since 2026-11-30 (`conformance/omega/FRAME_JOIN1_RESULTS.md`).
- **VACUUM-GAP-1: the lattice chain's "massless" gap excess is its hidden mass.** At `x = 7` the
  `μ = 0` chain sits above the `μ = −¼` chain by `0.084130` against the formula's `0.0845734`, and
  the cancelled chain sits on `1/√π` to `0.19 %` and `0.10 %`. Four HITs and a CONVERGENT FINDING on
  Dempsey, Klebanov, Pufu and Zan (`conformance/crystal/VACUUM_GAP1_RESULTS.md`).

### G. The stabilizer-rank board

- **Campaign 9, witness equivalence: answered.** The eight rank-6 decompositions of `|H⟩^⊗6` on
  record fall into exactly two classes under the group of order 92,160 (copy permutations, local Hadamards, conjugation;
  searched exhaustively; the entangling Cliffords that fix the target are not searched, campaign 50): the board's class, and the V-split class, which the board does not hold
  (`conformance/rank/WITNESS_EQUIVALENCE.md`; `engine/crates/holon/src/stabequiv.rs`).
- **Upstream.** `unitaryfoundation/stabrank` pull request #207 merged on 2026-12-01 (18:38 UTC, approved by the maintainer): `qubit_sqrtT`
  at `m = 8, 9, 10` has `χ ≥ 7` by projection monotonicity. Pull request #210 merged on 2026-12-01 (23:45 UTC, approved by the maintainer), with all CI
  green: `qubit_H` `m = 8` rises to `χ ≥ 8` and `m = 10` to `χ ≥ 10`; cat `m = 9, 10` rise to
  `χ ≥ 6`, each with a wrapper certificate. The V-split class is pull request #212, merged on 2026-12-02.
  

### H. Open questions as campaigns (2026-12-01)

- **34. The light quarks.** The bottom mass closes with a supersymmetric threshold of `+0.14` to
  `+0.26` (`MASSES1_RESULTS.md`); the strange and down masses want `+0.49` and `+0.26`. Run: the
  family-by-family thresholds computed from SPECTRUM1's survivors, set against those three numbers,
  bar committed first.
- **35. The neutrino from the seesaw at `M*`.** The unit-Yukawa seesaw at `M* = 1.35e16` GeV gives
  `0.667` meV; the frame gives `2.24` meV. Run: the Dirac Yukawa of the 16's neutrino at `M_U` from
  SO(10)'s relation to the up quarks, staked before it is read.
- **36. Why three families.** GENERATIONS1 gives `2³` doublers and no triplet; anomalies alone allow
  any number; the quark-mixing phase needs three. Run: the step order of a walk on a lattice whose
  symmetry group has an element of order 3, staked before it is built.
- **37. The meson masses on the links.** LINKS-1's mesons sit `2.3 %` (SU(2)) and `1.6 %` (SU(3))
  from their references at `x = 4`. Run: the `L = 14` and `L = 10` size checks and the extrapolation
  past `x = 16`, by a compressed state (campaign 29).
- **38. The cell's cut dependence.** Run: the entropy per cell read at the step's midpoint against the
  three axis cuts, staked first.
- **39. The order coefficient past `K = 60`.** Run: the walk at `K = 261`, where the formula says
  `c_max = 3/8`, its stake written from the formula before the run.
- **40. LORENTZ1** (campaign 13): run; its result is in section I.
- **41. TRIPLET1:** run; its result is in section I.
- **42. TRIPLET-C1: a read is a colour-singlet record.** Question: the doublet and triplet reads of
  the 10 share one coupling (`16 × 16 = 10 + 120 + 126`, one 10), so what keeps the triplet's read
  off the horizon? Run: a walk whose read half reads a colour-non-singlet component, and a test of
  whether its record is allowed on the horizon, staked before it is built. Read: campaign 47, seven stakes met.
- **43. The heavy SO(10) states against `ΔK = 3.06`.** Question: unification fixes the triplet's
  effective mass, so the rest of the SO(10) spectrum (the 45's octet and weak triplet, the breaking
  sector, the `X, Y` bosons) must supply `ΔK = 3.06` at the median survivor. Run: each state's
  threshold priced against that number, bar committed first. Not owed: `TRIPLET_C1_RESULTS.md` finds nothing to lift, a boundary replacing the triplet.
- **44. LORENTZ2: the term that sets `κ = 0`.** Question: no member of the photon family on its
  stable interval gives the electron and the photon one limiting speed at one loop; which term the
  frame's own rules allow does? Run: a counterterm the frame's rules allow, or a coupling of the
  fermion's hop to the record, staked with its `κ` before the integral is read. Read: campaign 48, the partners add to the slowing, `kappa = -6.5584`; the term that restores the speed is staked next.

### I. TRIPLET1 and LORENTZ1 (2026-12-01)

- **TRIPLET1: the measured couplings fix the colour-triplet Higgs mass.** Across SPECTRUM1's 3,851
  survivors, two-loop running with each survivor's own thresholds puts the triplet at a median
  `M_HC = 6.17e15` GeV (range `4.40e15` to `1.65e16`). The Dimopoulos–Wilczek texture is pinned
  the same way: once the three couplings meet, the effective mass `m²/M'` returns to that `M_HC`
  within 10 % over six decades of `M'/m`, so gauge unification fixes the suppressed operator as it
  fixes the unsuppressed one. At that mass `p → K⁺ ν̄` has a median lifetime of `6.6e26` yr, and
  `p → e⁺ π⁰` a median of `1.43e35` yr, every survivor above Hyper-Kamiokande's reach of `7.8e34`.
  The heavy SO(10) states must supply `ΔK = 3.06` (campaign 43), and the doublet and triplet reads
  share one coupling (campaign 42). Stakes T2, T3, T4, T6, T7, T8, TC1 and TC2 met: eight HITs. T2
  and T4 are a CONVERGENT FINDING on Murayama and Pierce, T7 on Babu and Barr
  (`conformance/unify/TRIPLET1_RESULTS.md`).
- **LORENTZ1: the photon's speed is not renormalised; the electron is slowed.** For the split walk
  `A B C B A` on its own vacuum, every static response integral of the photon vanishes exactly
  (theorem T1: `U(k + π e₃) = −U(k)`; `Z_E`, `Z_B`, `Π_L` at `1e-17`), so `κ_γ = 0`. The fermion is
  slowed by `κ_f = 4π² δ_f = 3.063` per `e²`, giving `κ = −3.063`; the axis-symmetric Cayley walk
  gives `κ = −4.690` with zero anisotropy. Across the photon family's stable interval `ρ ∈ [1, 2]`,
  `κ` runs from `−2.80` (at `ρ = 1.25`) to `−9.61` (at `ρ = 2`). The vertex's Ward identity holds
  below `1e-14` and `κ_f` does not depend on the gauge parameter. Theorem T1, gauge invariance and
  the axis symmetrisation are graded HIT: three HITs (`conformance/unify/LORENTZ1_RESULTS.md`).
  The term that sets `κ = 0` is campaign 44.


### J. RCHARGES1, SPLIT1 and the scaffold's first two steps (2026-12-01)

- **RCHARGES1: one R symmetry closes the proton, and four dimensions cannot hold it.** Over
  `N = 3` to `48`, exactly one discrete R symmetry forbids the proton operator `16 16 16 16` and
  the Higgsino mass while allowing the Yukawa coupling and the neutrino operator: `Z_4^R`, the 16
  at charge 1 and the 10 at charge 0. In the two-ten texture that splits triplets from doublets,
  the 45's vacuum value breaks the symmetry to a subgroup that allows both, in all 1,726 charge
  assignments. Four HITs, each a convergent finding on Lee et al. (arXiv:1009.0905) or on
  Fallbacher, Ratz and Vaudrevange (arXiv:1109.4797) (`conformance/unify/RCHARGES1_RESULTS.md`).
- **SPLIT1: heavy scalars close the proton only by giving up the bottom mass.** With the bottom
  threshold kept, 17 points survive and the longest `p → K⁺ ν̄` lifetime is `1.2e28` yr. With it
  dropped, 83 points clear `5.9e33` yr, from a scalar scale of 150 TeV up, and the bottom
  threshold there is at most `0.0001`. Four HITs, two of them convergent on Hisano et al.
  (arXiv:1304.3651) (`conformance/unify/SPLIT1_RESULTS.md`). Together the two campaigns give
  TRIPLET-C1 (42) its target: a boundary at the horizon under which the colour triplet has no
  record and the doublets do, with `Z_4^R` unbroken inside.
- **The scaffold, S0: cells and photons.** One hand-written WebAssembly kernel in which the
  tier's carried state is the draw list. Gates K1 to K8 and X1 to X3 green, ten plants caught;
  5,188 bytes and 7.2 µs a frame against 100,976 bytes and 8.5 µs compiled from the Rust referee,
  the same digest (`engine/kernel/S0_RESULTS.md`, `engine/SCAFFOLD.md` §7).
- **The scaffold, S1: cells in three axes.** The walk LORENTZ1 measured, on a 64-per-axis
  lattice, bit for bit with the referee over 13 frames; the coarse law one derived number,
  `V = 0.157947` cells² per frame² on all three axes, the fine second moments within 2.3 % of it;
  every float cell equal to the integer walk and to the WebGPU shader's 131,072 integers. Gates
  J1 to J7 and Y1 to Y3 green, eleven plants caught; a fine frame 2.1 ms
  (`engine/kernel/S1_RESULTS.md`, `engine/SCAFFOLD.md` §11).
- **45. S2, links with the closure gate:** built; gates G1 to G8 green, nine plants caught (`engine/kernel/S2_RESULTS.md`).
- **46. S3, the nucleus, DECLARED:** built on a table of ten measured rows; gates N1 to N7 green, eight plants
  caught; the swap to a derived table is the nucleus path (`engine/kernel/S3_RESULTS.md`, `engine/SCAFFOLD.md` §13).
- **47. TRIPLET-C1, one boundary in place of the triplet:** read; seven stakes, seven HITs: 3,649 of 3,851 survivors
  solved by a short tower (`conformance/unify/TRIPLET_C1_RESULTS.md`).
- **48. LORENTZ2, the partners on the walk:** read; four stakes, four HITs: the partners add to the electron's slowing, `kappa = -6.5584` (`conformance/unify/LORENTZ2_RESULTS.md`, `LORENTZ2_STAKE.md`).

### K. The board (2026-12-02)

State: stabrank #207 and #210 merged upstream on 2026-12-01 (seven lower bounds by projection
monotonicity); #212 merged on 2026-12-02 (the V-split class at `qubit_H` m = 6, with its checker).
Every bound that follows from the board's own cells by tensor products or projection is recorded;
what remains is work. Each item that posts to the upstream repository goes out on Eric's word.

- **49. The cat postselection lemma in Lean.** **The question:** does `<0|` on one qubit send every
  stabilizer state to a stabilizer state or zero, proved in the board's Lean library, so that
  `chi(cat_{m+1}) >= chi(cat_m)` is a theorem there as the tensor-power lemma already is for
  `qubit_H` (`qubit_h_stabRankP_mono`)? **Win:** the cat m = 9 and m = 10 lower bounds, and any
  later cat bound, rest on a Lean lemma and not on a certificate script. **Referee:** `lake build`
  and the board's Lean receipt. **Kill:** the lemma needs a definition of stabilizer state the
  library does not have; then the campaign is that definition first.
- **50. The entangling Cliffords that fix `|H>^6`.** **The question:** is the stabilizer of the
  ray of `|H>^{⊗6}` in the six-qubit Clifford group larger than the group of order 92,160
  (copy permutations, local Hadamards, conjugation) that `stabequiv` searches, and if it is, do the
  two rank-6 classes stay distinct under it? **Win:** "inequivalent under G" in #212 and "the group of order
  92,160" in `conformance/rank/WITNESS_EQUIVALENCE.md` become one exact
  statement. **Referee:** the stabilizer computed two ways (from the Pauli expansion of the
  projector onto the target, and by orbit counting at m = 2 and 3 against Burnside); the upstream
  Python checker extended to the same group. **Plants:** a known entangling symmetry at small m, if
  one exists, must be found; a Clifford that does not fix the target must be refused. **Branches:**
  no larger group (the statement stands as written); a larger group and still two classes; a larger
  group and one class (the finding is corrected in both places by a dated amendment).
- **51. Board features the maintainers asked for.** stabrank issue #164 (qubit cells to m = 12, or
  a family-exponent entry for recursive constructions) and #195 (`lake exe cache get` before
  `lake build` in the Lean workflow). Engineering, in upstream's language, by pull request.
- **52. `qubit_H` at m = 7: 8 or 9.** The board's one-gap cell on the H orbit (lower 8, upper 9).
  **The question:** is there a rank-8 decomposition of `|H>^{⊗7}`? On record: both known rank-6
  classes at m = 6 lift to seven copies in 0 ways (`conformance/rank/shot/lifted7.txt`), which is
  evidence and not an exclusion. **Arms:** a search for a rank-8 witness (the V-split route at
  m = 7; slice-and-lift from m = 6 with two added terms), and a rank-8 exclusion by the symmetry
  reduction in `holon::stabrank`. **Referee:** the board's verifier for a witness; for an
  exclusion, a certificate in the board's attested form with stored batches and a re-run subset.
  **Stake first:** the cover count and the cost bound for the exclusion, committed before the run.
- **53. `qubit_sqrtT` at m = 6: 7 or 8.** The same two arms at the cell whose lower bound (7)
  already propagates to m = 10; deciding it moves five cells.
- **54. A home for exact stabilizer fidelity.** The board ranks rank only. The exact values at
  n = 9 (`729/4096`) and n = 10 (`1/4`, multiplicative) with their witnesses
  (`conformance/rank/STABFID45_RESULTS.md`) have no venue. An issue upstream asking whether a
  fidelity track is wanted; and a survey of other open venues that rank machine-checked
  submissions (in progress, 2026-12-02).

Timing on record, 2026-12-02, same GPU, sources from main: the n = 8 exact search on
`|K_4^(3)>^{⊗2}` returns `81/256` in `0.007` to `0.009 s` (`stabfid4_n9_cuda.cu`, three runs) and
in `2.78 s` (`stabfid3_fast_cuda.cu`). No n = 11 instrument exists: by state count (4,098 times
n = 10) and the target's smaller automorphism group (8,640 against 28,800), the present
reductions do not reach it; campaign 8's Arm A needs one more exact reduction first.

## L. The temperature at the origin of matter (2026-12-02)

- **55. `T*` against the gravitational-wave limit.** FRAME-JOIN-1's primary row makes matter at
  `T* = 1.88e16` GeV (`conformance/omega/FRAME_JOIN1_RESULTS.md`). The published limit on
  primordial gravitational waves is `r < 0.036` at 95 % (BICEP/Keck Collaboration, Phys. Rev.
  Lett. 127, 151301 (2021), arXiv:2110.00483, abstract opened 2026-12-02). In slow-roll inflation
  `V = (3 pi^2 / 2) A_s r M_red^4`; with `A_s = 2.1e-9` and `M_red = 2.435e18` GeV (both from
  memory, to be read from Planck 2018 before the stake) that is `V^(1/4) < 1.41e16` GeV, and
  instant reheating gives at most `T = (30 / (pi^2 g*))^(1/4) V^(1/4) = 0.3395 x 1.41e16 = 4.8e15`
  GeV at `g* = 228.75`. `T*` is `3.9` times that. Raised by an outside reader on 2026-12-02; the
  record had no line on it. **The question:** what is the frame's fast-growth epoch, stated so
  that its tensor amplitude can be computed, and does a thermal bath at `T*` exist in it?
  **Arms:** (a) the limit applied as written, over the reader's range (tan beta 45 to 55,
  `T*` from `1.21e16` to `2.85e16` GeV), which decides how much of the range the limit leaves;
  (b) the frame's own epoch (the read's strength changing frame to frame) given a tensor
  amplitude, which decides whether the limit applies at all. **Owed before any run:** the stake,
  with the Planck values opened and the pivot scale of `r` stated. **Decided by:** arm (a)'s
  table and arm (b)'s amplitude against `r < 0.036`.

## M. Raised by an outside audit (2026-12-02)

An outside reader's audit of the public pages, 2026-12-02. Its points that were already on the
record are not repeated here (Lorentz: campaign 44; the temperature: campaign 55). Corrected on
the pages the same day: the final horizon was called "the visible universe" on the announcement
(`N = 1.026e61` cells is 17.5 billion light-years, the final horizon `c / (H0 sqrt(Omega_Lambda))`;
the Hubble radius is `0.8276` of it, 14.5 billion light-years; the observable universe's radius
is about 46 billion light-years, a standard figure not opened here). Owed as runs:

- **56. The horizon result with its uncertainty.** J1 is MET at `1.929`, `3.6 %` inside the edge
  of a band the stake itself calls narrower than the propagated input uncertainty (factor `1.6`
  at one sigma). **The question:** with every measured input drawn from its published
  uncertainty, correlations included where published, what fraction of draws lands in
  `[1/2, 2]`, and what is the distribution of `N_pred / N_meas`? **Stake first:** the input
  list with sources, the sampler, and the reading of each outcome.
- **57. The asymmetry in kinetic-equation terms.** What `A_phys` is (a decay asymmetry, a
  lepton number after washout, a baryon number), the conversion `d` with its sphaleron factor
  opened in a source for the particle content used (`8/23` is from memory in the stake), and
  the walk's two-sector run set beside the standard Boltzmann treatment at one benchmark point.
- **58. The neutrino bound under the frame.** The `64.2` meV bound assumes the standard
  cosmology. The frame's expansion history is the standard one; its perturbations are not
  computed. **The question:** does the frame change the growth of structure enough to move
  the bound?
- **59. One joint scan.** FRAME-JOIN-1 runs at `tan beta = 50` and gives `T* = 1.88e16` GeV,
  just above the first run's `1.25e16` to `1.85e16` GeV on which the superpartner window
  `522` to `1724` GeV was set; SPECTRUM-1's `3 851` survivors sit at `tan beta = 48.9`.
  **The question:** is there one point that meets the couplings, the spectrum, the wall and
  the joining relation together, and what does J1 read there?
- **60. The join log regenerated.** `FRAME_JOIN1_RESULTS.md` gives the inverted-ordering sum as
  `101.26` meV and its run log prints `102.765` from an earlier assignment of the splitting.
  Fix `neutrino_masses_mev` to the PDG convention, regenerate the log, and record the change
  as a dated amendment after the run.

## N. Raised by a second outside audit (2026-12-02)

A second outside reader, same day. Already on the record and not repeated: Lorentz (44), the
temperature (55, where the bound is stated as the instant-reheating case and the four
quantities are kept apart), the band and its uncertainty (56), the kinetic equations (57), the
neutrino bound (58), the joint scan (59). The halved two-sector normalisation it cites is the
one the pages already use (`A_phys`, `CONST_TAU_WALK.md`). New, and owed as runs:

- **61. The horizon result is not independent of the horizon.** FRAME-JOIN-1's washout
  `K = 2.864` comes from the lightest neutrino `2.24` meV, and that mass is computed from the
  measured horizon `N_meas` (`FRAME_JOIN1_STAKE.md` R2). `N_pred` is then compared with
  `N_meas`. **The question:** with the mass taken from the run's own `N_pred` and iterated to a
  fixed point, so that no measured horizon enters, what does the walk give, and how far does
  `N_pred` move per unit of `K`? **Stake first.**
- **62. The current proton limit.** The record uses Super-Kamiokande's `2.4e34` yr
  (arXiv:2010.16098). The reader reports a newer `3.4e34` yr from a 2025 institute report; it is
  not opened here and a search did not find it published. Matter on the unified wall has median
  `2.26e34` and `2.92e34` yr under the two counting rules: either side of the first limit, both
  below the second. **Owed:** open the current limit and re-read C4 against it.
- **63. One cell, three widths.** The frame's cell is one Planck length; one unit of record
  per cell gives two; CELL1's measured entropy gives `3.25` to `3.71`; the horizon's entropy `pi N^2` is a quarter
  of its area in Planck areas. **Owed:** one statement of which count is radial, which is
  area, and what one unit of record occupies.
- **64. Every input with its source.** `frame.rs` says its constants were typed from memory of
  the CODATA tables; the stake's neutrino splittings were read from secondary quotations of
  NuFIT 6.0. **Owed:** each input opened in its primary table, with the table, the value, the
  uncertainty and the date, and the runs repeated if a digit moves.
- **65. Dark energy, kept current.** The frame says `w = -1`. DESI's second release with the
  Lyman-alpha forest (arXiv:2607.27410, read from a search summary on 2026-12-02, the paper not
  opened) prefers an evolving `w` at `2.7` sigma with the CMB and `3.2` sigma with supernovae
  added. **Owed:** the paper opened, and the number at which the frame counts as ruled out
  written down before the next release.
- **Also stated on the pages:** of the `3 649` boundary solutions, `981` have their cutoff
  inside the first run's epoch.

- **66. The spectrum against the collider searches.** SPECTRUM-1's `3 851` survivors put the
  partners at `522` to `1724` GeV. No survivor has been recast against the LHC's published
  searches. **Owed:** the limits opened in their sources, each survivor's coloured and
  electroweak partners read against them, and the count that remains.

## O. Raised by five blind model critics (2026-12-02)

One prompt, the public page's text attached, web search only, no project context; five models
answered before and four after the "Why we are publishing this" note (`GPT-6.2 Sol`, DeepSeek V4
Pro, Kimi K3.1 Pro, Grok 4.7, GLM 5.4). Every one raised Lorentz, the circular horizon input,
the loose band, the missing kinetic equations and the absence of replication: campaigns 44, 61,
56, 57. Every one credited the candour about failures. New, and owed:

- **67. The step-order law's scope.** PREDICTIONS item 9 says "any system that is read in
  steps". The record shows it on 12 cells of the two-sector model. One critic gives a
  counterexample of a Hadamard step with dephasing. **Owed:** the class of systems for which the
  identity is a theorem, stated and proved or bounded; the counterexample run.
- **68. The critics' arithmetic, recomputed.** The SU(3) meson: the formula gives `3.8648` and,
  with the SU(2) ratio `0.96351`, `3.7238`. GROUP-1: 30 compact simple Lie algebras of rank at most
  8 searched, 29 with a representation of dimension 2 to 32; E7 has none below 56, and E8, the thirty-first, none below 248.
  The cell length: `l = 2 sqrt(k)` with the species-counted total `k = 2.63` to `3.45` gives
  `3.25` to `3.71`; the walk's single band is `0.4343`. Also recomputed: `kappa alpha/pi` at
  `alpha = 1/105`, the joining constant over `n*`, `3 / N^2` in metres, the horizon in
  light-years and the Hubble radius.
- **69. The Lorentz bound, coefficient by coefficient.** The range `1.2e-11` to `3e-20` spans
  bounds on different coefficients. **Owed:** the coefficient the walk's `kappa alpha/pi`
  maps to, and that coefficient's own bound.

### P. From the third blind round (2026-12-02)

70. **The critics' figures, each recomputed from the record.** Seven outside models gave their own values for figures on the pages: a tau Yukawa of 0.460, 0.511, 0.562 at tan beta 45, 50, 55 beside the pages' 0.421, 0.535, 0.732; a washout K of 2.07 beside 2.864; a bottom threshold beside +0.197; a solar splitting of 8.90 meV beside 8.94; a kaon-channel lifetime of 1e29 to 1e30 yr beside 6.6e26; the coefficient 2.338 beside 1.0188 in the meson result; and the sign and factor conventions of the two-loop running equation as printed. Deliverable: each figure traced to its line in the record with the convention that produces it (tree level or run to the unification scale; the equilibrium mass used; the scheme), stated on the scientists page beside the number.
71. **What sets the two step orders apart.** The walk gives matter and antimatter opposite step orders. Deliverable: the symmetry statement of that assignment (which of C, CP and CPT it breaks, and where a phase would enter), and what a measured CP phase in neutrino oscillation would and would not say about it.
72. **The neutrino Yukawa and the Higgs value in the joining relation.** `m = v^2 / T*` takes a neutrino Yukawa of one and one convention for `v`. Deliverable: the joining ratio with the Yukawa free and with `v` = 174 and 246 GeV, and the band each choice leaves.
73. **The superpartner requirements, side by side.** The threshold sits between 522 and 1,724 GeV; the split run needs heavy scalars. Deliverable: one table of every requirement on the superpartner spectrum from every record, with the Higgs mass, the gravitino bound at the temperature of the origin of matter, and the heavy-Higgs and rare-B limits at tan beta 45 to 55, and whether one spectrum meets them all.
74. **Whether the heavy states were ever in the bath.** The temperature of the origin of matter is above the instant-reheating bound. Deliverable: the production of the heavy states computed without assuming a thermal start.

- **63, run (CELL-WIDTH-1, 2026-12-02).** At the measured cell width `3.53` the temperature of the origin of matter is `1.339` times the reheating bound (from `3.910`) and the horizon ratio is `0.2262` (from `1.9286`); the two move on one line and no width meets both. Record `conformance/omega/CELL_WIDTH1_RESULTS.md`. Still owed: the one statement of which count is radial, which is area, and what one unit of record occupies.

### Q. From the fourth blind round (2026-12-02)

75. **What a read is, in the engine and in the frame.** In the walk the read is a unitary step with a rate; in the frame's words it is a record being written. Deliverable: one definition that both use, with the place where a record becomes irreversible stated, or the two named as different objects.
76. **The step-order difference against the splitting scheme.** The matter excess is the difference between two orders of a split step, first order in one over the frame count. Deliverable: the same excess computed with the symmetric split and with a second-order scheme, and a statement of what in the frame fixes the order so that it is not a choice of integrator.
77. **Which measurement tests prediction 10.** The card names the neutrino CP phase. Deliverable: the observable the two step orders do fix, and whether the oscillation phase bears on it at all (with campaign 71).
78. **One content for both matter tables.** The first matter table uses the Standard Model's `g* = 106.75`; the staked run uses `228.75`. Deliverable: the first table re-run on the supersymmetric content, and the superpartner window that follows from it.

### R. Answers from the record and from FRAME-CHECKS-1 (2026-12-02)

- **59, run.** At the spectrum's tan beta 48.9 the join gives `r = 1.6000` with the engine's tau Yukawa `0.5673` and `2.2898` with the first run's table. Still owed: the threshold and the boundary at the same point, in one row.
- **60, done.** The engine function gives `61.360` and `101.264` meV; `FRAME_CHECKS1_RUN.txt` is the log.
- **61, run.** The loop closed on the lightest neutrino: `1.8899`, `1.4512`, `0.6367` at tan beta 48.9, 50, 55 with the engine's Yukawa; `2.67516` at `0.535`; no fixed point at `0.467`. Record `conformance/omega/FRAME_CHECKS1_RESULTS.md`.
- **63.** The reading to state: one Planck length is the step light takes; `2` and `3.25` to `3.71` are sides of the area one unit of record, and one cell's record, occupy. Owed: that sentence checked against CELL1's definition of the cut.
- **66.** The window `522` to `1724` GeV is the partners' effective threshold. `3440` of `3851` spectra pass the coloured cut already. Owed: the heavy-Higgs searches and the `1588` spectra with a stau lightest.
- **67.** The identity holds for any stepped chain with a commuting family of reads whose start is unchanged by a read and whose result is unchanged by a final read. Owed: that proof written out, and one chain outside the class run beside one inside it.
- **70.** Each of the outside figures is a convention: the tree-level tau Yukawa against the one run to the unification scale; the Standard Model equilibrium mass against the supersymmetric one (`2.0955` against `2.864`); the threshold defined through the running against the naive ratio; a solar splitting from an earlier fit; a kaon-channel lifetime at low tan beta; the first zero of the Airy function against that of its derivative. Owed: each convention stated beside its number on the scientists page.
- **73.** The requirements on the partners, with records: threshold `522` to `1724` GeV (RUNNING-1); the bottom threshold correction (MASSES-1); the coloured cut (`3440` pass); a neutral lightest partner (`2263` of `3851`); the boundary (`3649` solve). Not computed: the Higgs mass, the heavy-Higgs and rare-B limits, the relic density, and the gravitino bound at the first heat.
- **75.** In the engine a read multiplies the flavour coherence by `exp(-kappa h)` and leaves the trace: an irreversible, weak read, about `2e-6` per frame at the staked point. Owed: that definition stated in FRAME.md beside "at a read a particle".
- **76, run.** Symmetric with symmetric gives `0`; one symmetric sector gives half; the excess is the first-order term of the split.
- **77.** The oscillation phase does not test prediction 10. The card now names the temperature and the lightest neutrino.
- **79. The step that treats the frame axis and the cell axes alike.** The one route to the speed of light not yet priced (campaign 44). Deliverable: the electron and photon on a step symmetric between the frame axis and a cell axis, through LORENTZ-2's readout, staked at `kappa = 0`, and what that step costs the rule of one cell per frame.
- **80. The heavy states from a late start.** The excess is fixed near one-eighth of the heavy mass. Deliverable: the walk started at a bath temperature of `4.8e15` GeV with no heavy states present, and the excess it leaves (with campaign 74).

- **81, run (FRAME-WORDS-1, 2026-12-02). The read schedule as a word of bits.** The excess between two sectors is one constant times the difference of their mean read offsets (`10|01` 1, `10|11` 1/2, `0001` against `1000` 2.99806, `1001` 1.49902); a sector not read at all leaves an excess that does not fall with the frame count, `888` times the `10|01` excess per decay at 128 frames. Record `conformance/omega/FRAME_WORDS1_RESULTS.md`. Owed: the same words on a second carrier (a qubit register with a ramped weak measurement), and a reason from the frame for any sector's offset.

- **82, run (FRAME-THIRDS-1, 2026-12-02). The read among a frame's three axis steps.** A read placed after 0, 1, 2 or 3 of a frame's three axis steps leaves excesses `0`, `0.33336`, `0.66670`, `1.00000` of the full matter-antimatter excess; with two steps the interior placement gives `0.50003`. The frame reads the four placements as the four sizes of electric charge in one generation. Record `conformance/omega/FRAME_THIRDS1_RESULTS.md`. Owed: the rule that puts each particle at its placement; the hypercharges of one generation (multiples of one sixth) from that rule; the same thirds in the three-axis kernel walk itself (S1), where the axis steps are the real ones; and why three axis steps is also three colours.

## S. Raised by the sixth round of blind model critics (2026-12-02)

- **83. The neutrino's own coupling in the joining relation.** The relation takes the heavy scale equal to the first heat with a neutrino coupling of one; the horizon count goes as the inverse fourth power of that coupling. Deliverable: the relation with the coupling as a stated input, the value that the frame's own spectra give it, and the horizon ratio at that value.
- **84. Predictions 4 and 11 counted once.** The partner window was set on the first run's range for the origin of matter. Deliverable: the window recomputed with no input from the matter epoch, and a statement of how many of the fifteen predictions are independent.
- **85. The offset between sectors against CPT.** Deliverable: the two sectors' steps written as one operator and its conjugate, with the CPT transformation applied explicitly; either the offset is the conjugate's own order, or it is an added breaking and is named as one.
- **86. The excess with no absorptive part.** A theorem of Nanopoulos and Weinberg requires an absorptive part for an excess in decays. Deliverable: where the walk's excess gets its imaginary part (the read is a damping, so the step is not unitary), stated and checked by switching the damping off.
- **87. The partners and the speed of light, against the published suppression.** Supersymmetry is known to suppress radiative changes to the speed of light on a lattice (Groot Nibbelink and Pospelov, to open). Deliverable: the walk's partner calculation repeated with a regulator that keeps the supersymmetry, and the coefficient it gives.
- **88. The Higgs mass.** Deliverable: the light Higgs mass for the surviving spectra at 0.5 to 1.7 TeV, against the measured value.
- **89. The labels of two quoted figures.** The tau coupling quoted for the Standard Model at the first heat, and the significance quoted for the changing-dark-energy result. Deliverable: each recomputed or opened at its source, with the page corrected to match.

- **90. The sixteen from one read bit and three axis steps.** Candidate rule for campaign 82: charge `Q = b - k/3`, `b` the this-beat-or-next bit and `k` the number of the three axis steps before the read, with `C(3,k) = 1, 3, 3, 1` ways. It gives the sixteen states of one generation with their charges (`0, -1/3 x3, -2/3 x3, -1` and `+1, +2/3 x3, +1/3 x3, 0`). The table is the known binary code of SO(10)'s sixteen (Wilczek and Zee) and the rishon count (Harari; Shupe), to open and credit as convergent. Owed: the second weak bit and the parity that fixes it; hypercharge and weak isospin from the same word; the walk run with `b` and `k` together; and whether the three ways are the kernel walk's three axes.

- **91, run (WORD-STAB-1, 2026-12-02). The four-bit word states against the stabilizer set.** All 14,348,907 states with a cube-root phase on each four-bit word are stabilizer-aligned; the exact family minimum is `(2 + sqrt 3)/8 = 0.466506`, attained by 90,720 states; the charge word state reads `(26 + 15 sqrt 3)/64`. STABFID-6B's question for all 4-qubit states stays open. Record `conformance/rank/WORDSTAB1_RESULTS.md`. Owed: the same family with sixth-root phases (the half beat), restricted by symmetry to a size that can be covered.

## T. Raised by a third outside audit (2026-12-02)

An outside model audit of the announcement and the scientists page. Its ten priorities are the pages' own open questions (the speed of light, the first heat, the full kinetic treatment, the horizon's inputs, one parameter point, the proton beyond tree level, the cell, outside reproduction, propagated uncertainty, primary sources), already campaigns 44/79, 55, 57, 59, 67, 62, 63, 64 and 83 to 89. Two are not yet campaigns:

- **92. Likelihoods against the baselines.** Deliverable: for each numerical prediction, the likelihood of the measured value under the frame and under the Standard Model with the standard cosmology, with the parameter choices and the configurations rejected along the way counted, in place of pass or fail against a band.
- **93. One table of propagated uncertainty.** Deliverable: every reported prediction recomputed from one common parameter set with its inputs' uncertainties and their correlations propagated, measurement uncertainty and model uncertainty in separate columns.

- **94, run (FRAME-DERIVE-1, 2026-12-02). The sector offset from one rule; the record's energy as an identity.** Answers 71 and 85 in the walk: with the antimatter frame defined as the matter frame read backward, read-then-travel is the adjoint of travel-then-read exactly (both steps are self-adjoint in the trace inner product; checked to `1e-19`, a non-self-adjoint read convicted at `1.093e-3`); the net is exactly `0` in an unchanging history and changes sign when the read widths run backward. And `E = T S` exactly for the final horizon, with the dark-energy share today equal to `(R/l)^2 = 0.6849`. Record `conformance/omega/FRAME_DERIVE1_RESULTS.md`. Owed: the adjoint statement in the kernel walk; Padmanabhan's papers opened and credited.

- **95, run (FRAME-SIXTEEN-1, 2026-12-02). The sixteen from the word.** Answers the arithmetic half of 90: eight read moments leave excesses `0, 1/3, 2/3, 1, 1, 4/3, 5/3, 2` of the unit (within `0.02 %`), one less than which are the charges; five signs with even parity give exactly one generation's weak isospin and hypercharge with every anomaly sum zero; the two neutral sectors are one moment, and the double-beta mass from the frame's spectrum is `0.0618` to `5.3066` meV. Record `conformance/omega/FRAME_SIXTEEN1_RESULTS.md`.
- **96. One symmetric step, three debts.** Three open items point at the same change to the kernel's beat. `GENERATIONS1` found the walk's 8 nodes group as `1 + 3 + 3 + 1` only under a step symmetric in the three axes, which is the sixteen's colour count; campaign 79 names the symmetric step as the one untested route for the speed of light; campaign 82 needs the thirds on the kernel's real axes. Deliverable: one stake for a step symmetric in the three axes, with three readings staked together: the node grouping, the limiting-speed coefficient, and the read placements.
- **97. The double-beta mass as a prediction.** Deliverable: the mixing angles opened at their source, the range recomputed, and the lead's ruling on adding it to the predictions (below the reach of the experiments now planned, so it predicts they see nothing).

- **98. The thirds on the kernel's axes.** KERNEL-READ-1 (`conformance/omega/KERNEL_READ1_RESULTS.md`) ran a read in the three-axis walk's mode picture: a read moved by a whole beat changes nothing when the travel is the same in every frame, and a read placed inside the beat damps along a turned axis. Deliverable: the mode walk with a slowly changing step (the history) and a read carried along by the sub-steps (only its timing moves), staked for thirds in the symmetric beat before it is run; then campaign 96's three readings on that beat; then the kernel tier.

- **99, run (KERNEL-READ-2, 2026-12-02). The thirds on the walk's own axes.** Answers 98: with flavour carried beside the spinor on the three-axis walk's modes, a beat symmetric in the axes puts read placements at `0.333338` and `0.666683` (staked thirds, within `0.0025 %`); the kernel's present beat puts them at `0.2173`, `0.4347`, `0.5663`, `0.7832`, its middle double step carrying `0.132` of the whole. Record `conformance/omega/KERNEL_READ2_RESULTS.md`. Next: campaign 96 on the symmetric beat (node grouping, limiting speed), then the kernel tier with flavour and the read, staked with its byte contract.

- **104, run (RENT-CUT-1, 2026-12-02). The rent-cut on the walk.** The materials bet is vendored at `conformance/materials/` from `coherence-ratchet` commit `0c4edfb`. On the walk a pumped state holds at `0.113705`, pays `7.87 %` of itself per beat, and after the cut decays as its held response predicted (to `1.1e-12`), to a half in 41 beats and at a last rate of `3.567e-3` per beat. Record `conformance/omega/RENT_CUT1_RESULTS.md`. Next: the pump in the kernel's read tier with the rent as a ledger column; noise, so that the response is measured from fluctuations as the bet asks.
- **102, run (MASS-PERIOD-1, 2026-12-02). The patterns that return.** On the kernel's lattice the frame's returning modes have periods 1, 2, 4, 8, 16, 32, 3 and 6 only (derived before the run from the field of 32nd roots of unity); 6,208 of 32,768 modes return; the 368 modes at rest all have period 4; the diagonal read leaves no mode alone. Record `conformance/omega/MASS_PERIOD1_RESULTS.md`.
- **103. Packets that jump, and what traps a wave.** MASS-PERIOD-1's jump families counted phase coincidences. Deliverable: the families with one shared group velocity, staked on the frame and on beat P; a kernel gate that a sheet carried as a word and a counter equals the stepped sheet bit for bit; and the first trap (a flip between the handednesses at a fixed rate, or a wall), with the period it gives staked before it is run.
- **96, first run (BEAT-CYCLE-1, 2026-12-02).** The kernel's frame with the axes cycled over three frames is local with an exact threefold screw symmetry; it has 36 simple nodes (the 8 corners in orbits `1 + 3 + 3 + 1`, and 28 more) at five speeds, and a read at its frame boundaries falls at `0.333129` and `0.666519`. The six-order beat has zeros that are not isolated. Record `conformance/omega/BEAT_CYCLE1_RESULTS.md`. The limiting-speed reading stays with campaign 79.
- **100. The three of colour in a local walk.** BEAT-CYCLE-1 leaves the node route to `1 + 3 + 3 + 1` with the Cayley step alone, which is not local. Deliverable: a staked search for a local beat with 8 nodes in orbits `1 + 3 + 3 + 1` (body-diagonal steps; a Cayley step truncated to a fixed reach, with its node count priced), or a proof that none exists at a stated reach; and the other reading, in which colour is the three placements of the read and not a property of the nodes, stated as its own stake.
- **101. The kernel's read tier on the cycled beat.** Stake and byte contract for a tier that carries flavour per mode beside the spinor on beat P, with the read scheduled by a word among the three frames; the Rust referee bit for bit; gates for the thirds, for no offset when nothing changes, and for the mirror rule.

- **101, built (S1R, 2026-12-02). The kernel's read tier.** `engine/kernel/SPEC_S1R.md` and `S1R_RESULTS.md`: flavour on 4,096 modes, the cycled beat, the read scheduled by a word; 6 of 6 gates, 8 of 8 plants; placements `0.333120` and `0.666510`. Next on this tier: the two beat bits and the parity rule (campaign 90), and the coupling of flavour to S1's spinor.

- **S1P, built (2026-12-02). S1 on the cycled beat.** `engine/kernel/SPEC_S1P.md` and `S1P_RESULTS.md`: one header switch; with it off the tier is S1 bit for bit (pins byte-identical, gate 9 of 9). 6 of 7 gates, 7 of 7 plants; the cycled walk spreads at `0.4178` of the original's rate and its axes are less even (`5.2 %` against `1.6 %` at frame 12).
- **106. The cycled walk's coarse law.** S1P's Q5 is red: at frame 12 the fine second moments are `1.10` to `1.16` times `4 VP t^2`. Deliverable: the term that does not grow like `t^2` (the interband part of the second moment from a point start), derived per axis and per place in the beat, written as a second generated constant, with Q5's band met; then the exact integer arm on the cycled beat.
- **105. DIAL-1, a slow handle on the read's placement. First run (2026-12-02):** `conformance/omega/DIAL1_STAKE.md`, `DIAL1_RESULTS.md`. A drive lasting many beats, the same on every axis, leaves the placement shares where they were (`0.00004`); a zero-mean drive on one axis moves share between the first two frames by `0.0018` at 5 % strength, as a sinusoid in the drive's phase; a constant drive on one axis is not linear (D2 failed). Next: the constant drive's curve, the swinging drive's amplitude against strength and cycle count; the bound on unevenness between the axes that the neutrality of matter sets, with its source opened.

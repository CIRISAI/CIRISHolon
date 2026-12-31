# V. Persistent excitations, flavour and the common propagation cone

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: local encounters](IV.md) · [Next: the whole](VI.md)

**Question.** Which returns persist as excitations, what charges do they carry, and do their dispersions share one propagation geometry?

*How to read.* Results are numbered by section. A mark follows each number: ✓ proved and checked in Lean 4, ◇ computed, ○ open with its test, △ proved on paper and not yet formal, ⚑ ruled by the research lead; a definition with no mark is not formalised. The body names no file and no formal declaration: Appendix F gives each checked result's declarations, module, status and axioms; Appendix C each computation and the records cited; Appendix P the frozen stakes; Appendix D what each result uses. The appendices are generated at the commit their first line names.

## 1. One spectral object

**Definition 1.1 (The response).** For a physical source embedding $B_w$, total momentum $K$ and evolution $T(K)$, examine

$$G_w(z,K)=B_w^\dagger(zI-T(K))^{-1}B_w.$$
<!-- {#def:1.1} source: archive/2026-12-15f/papers/4/interacting_walk.tex -->

An eigenphase that the source cannot excite carries no weight in this response. Follow a candidate pole by its residue and projector overlap as momentum and volume change. Specify the stationary state, charge normalization, spin, statistics, chirality, mirror content, cuts and common units. A finite-density correlator needs its own derivation from the joint dynamics of IV.

## 2. Three analyses that meet on the same state

### 2.1 Poles and masses

Establish isolation or a controlled resonance, gap, residue, lifetime and the size of the retained space. Track charged, neutral and transverse channels independently.

**Theorem 2.1 (Light alone is massless on the reference carrier).** ✓ On the reference carrier a fresh reader reads after every hop, fifteen a beat, so the hops' keeps multiply; the compounded leak is zero at the origin and nowhere else, so light is the only massless thing at every strength up to the walk's.
<!-- {#thm:2.1} lean: CompoundKeep.Kb_zero_iff; source: archive/2026-12-15f/papers/8/origin_costs_nothing.tex -->

Proof: formally verified (F.1).

**Theorem 2.2 (The corners' weight and the form's arithmetic).** ✓ On one reader kept across the beat and turned once a frame, the seven other corners stay massless and weigh exactly $-32/9$ in light's loop; turned at every hop, it lifts them. The closed form's arithmetic is proved: the seven corners weigh $-32/9$; with the partners' $3/2$ the coefficient is $2/(9\pi^2)$; and the coefficient times $\ln 3$, less $1/(24\pi^2)$, is $(16\ln3-3)/(72\pi^2)=0.0205144$.
<!-- {#thm:2.2} lean: KeptLeak.kept_W_one, EndToEndShort.coefficient, EndToEndShort.price_form; source: archive/2026-12-15f/papers/drafts/8_carrier/carrier.tex -->

*Proof.* $-4+4/9=-32/9$; $\tfrac32\cdot\tfrac{32}9=\tfrac{16}3$ and $\tfrac{16/3}{24\pi^2}=\tfrac2{9\pi^2}$; the last is arithmetic. ∎ Formally verified (F.2). The difference of the two prices on the kept carrier is owed to HAND-9.

**Computation C.1 (The first-band slowing).** ◇ The first-band slowing is 0.0205143 per unit coupling, alike on three axes to seven figures: the coefficient of $\ln 3$ reads 3.5555357 to $2\times10^{-8}$ on the certified kernel (PRICE-FORM-3). PRICE-FORM-1 reads NOT-PINNED over six resolutions, at 0.0205139. PRICE-FORM-3 reads NOT-32/9: the form of Theorem 2.2 is not the price's coefficient on the frame's own cut. Keep the 2,048 cuts as the reference-family comparison.
<!-- {#comp:C.1} run: conformance/unify/PRICE_FORM1_RESULTS.md, conformance/unify/PRICE_FORM3_RESULTS.md; source: conformance/unify/price_form1/runs/l2gpu/P_L6.json; stake: conformance/unify/PRICE_FORM2_STAKE.md, conformance/unify/PRICE_FORM3_STAKE.md; uses: thm:2.2 -->

A fixed lattice with interactions slows the electron against light by an amount that does not shrink with the cell (Collins, Perez, Sudarsky, Urrutia and Vucetich 2004; Polchinski 2011), and the one-loop speed-of-light coefficient of a lattice action is Groote and Shigemitsu's (2000); the value on this walk is a new evaluation.

### 2.2 Flavour

Measure each word's three-source return matrix on the joint dynamics of IV, the walkers' encounters, in the same weak-current basis: on the external one-body read every frame-boundary schedule stays in one class, stationary mixing needs distinct word reductions, and a rank-one form gives zero three-family CP (paper III, Theorems 1.1 and 1.3). Form the projected self-energies, normalize the kinetic terms, resolve nondegenerate masses and compare the up/down eigenbases. Compute the scale-independent Jarlskog invariant (Jarlskog 1985) both from the commutator with the mass differences divided out and from a mixing quartet.

**Theorem 2.3 (The commutator's determinant).** ✓ In a basis where one form is diagonal, the commutator's determinant is the product of the three mass differences times the difference of the two cyclic triple products of the other form's entries, and that triple product is unchanged when the states' phases are turned.
<!-- {#thm:2.3} lean: StrongCP.commutator_det, StrongCP.triple_rephased -->

Proof: formally verified (F.3). The quartet route has no theorem. Repeat for charged leptons and neutrinos.

**Theorem 2.4 (The gap ratio).** ✓ The rule gives $33.36<((12+6\sqrt3)^2-1)/15<33.362$.
<!-- {#thm:2.4} lean: Locks.gapRatio_bounds -->

Proof: formally verified (F.4), by interval bounds on $\sqrt3$.

**Prediction 2.5 (The neutrino gap ratio).** ○ Test the three beat rows, the rest edge and the neutrino gap ratio 33.361, frozen ahead of its measurement. The rows on the beat test the identification that the rule's masses are the neutrinos' (campaign 118). Pass the absolute scale relation to VI for the horizon check.
<!-- {#pred:2.5} stake: conformance/omega/NU_GAPS1_STAKE.md; uses: thm:2.4; test: the first measured ratio at 0.5 %, and campaign 118's rows on the beat -->

### 2.3 Propagation and gauge dynamics

**Theorem 2.6 (The link on the one-walker beat).** ✓ On the one-walker beat, where the link is a fixed site function, the link's transformation on every hop, the dressed beat and the spectrum it keeps are proved.
<!-- {#thm:2.6} lean: LinkRead.spectrum_kept, Paid0.unit_gauge -->

*Proof sketch.* The dressing is a similarity by an invertible diagonal matrix, which keeps the characteristic polynomial. ∎ Formally verified (F.5). Derive from the encounter rule the same transformation, the Gauss constraint, the effective action, the Ward identities and positive kinetic coefficients (B7a, B7b, B11, B10). Locate the gapless transverse pole independently of the stiffness ratio.

**Definition 2.7 (The half-Hessian).** In common units write the physical half-Hessian as $D_s$ in

$$E_s(p)^2=E_s(0)^2+p^T D_s p+O(|p|^4).$$
<!-- {#def:2.7} uses: def:1.1 -->

**Theorem 2.8 (Cyclic symmetry and reflection force isotropy).** ✓ Cyclic symmetry makes the three diagonal entries agree. For a symmetric cyclic tensor, a reflection removes the common off-diagonal entry. Compare axes and diagonals: a symmetric matrix that is cyclic and reflection-symmetric is a multiple of the identity.
<!-- {#thm:2.8} lean: FinalThree.cyclic_reflection_forces_isotropy, FinalThree.isotropic_cone_iff; uses: def:2.7 -->

Proof: formally verified (F.6).

**Theorem 2.9 (DISC-14 · The common-cone criterion).** ✓ With symmetry, cyclicity, reflection, positive coefficients $Z_E,Z_B,Z_{t,s}$ and the axis normalization $D_{s,00}=Z_{x,s}/Z_{t,s}$, the common-cone criterion reduces to

$$D_s=c^2 I,\qquad c^2=Z_B/Z_E,\qquad Z_{x,s} Z_E-Z_B Z_{t,s}=0\quad\text{for every identified }s.$$
<!-- {#thm:2.9} lean: ContactEndToEnd.cone_iff_cross; uses: thm:2.8 -->

*Proof.* Taking one diagonal entry gives the cross identity. Conversely it fixes all three entries and reflection removes the mixed terms. ∎ Formally verified (F.7).

## 3. What the algebra establishes

**Theorem 3.1 (The cone within residuals).** ✓ With residuals it is proved as staked (B16a): bounds on each species' cross residual and on its matrix's axis, symmetry, cyclic and reflection residuals, against one shared pair $Z_E,Z_B$, put every species' matrix within $f_s$ of one $c^2I$ with $c^2=Z_B/Z_E$; each of the five bounds is needed, four are tight, and the reflection term's largest checked ratio is $7/10$. It is a theorem on real matrices and scalars; the walk's joint run supplies its bounds when B16 reads them.
<!-- {#thm:3.1} lean: ConeQuant.cone_within; run: conformance/unify/B16A_CONE_WITHIN_RESULTS.md; uses: thm:2.9 -->

Proof: formally verified (F.8).

**Proposition 3.2 (The species set).** ✓ The species set is declared (B14a): the charged pole (B5) and the transverse pole (B8), with later poles added as a sum and the set unedited; it plugs into the cone theorem as it stands. Identifying the two poles on the walk is owed (B5, B8), and their $x$, $t$ and matrices (B9, B10).
<!-- {#prop:3.2} lean: SpeciesPlug.species_cone_within, ConeQuant.cone_within; run: conformance/unify/B14A_SPECIES_RESULTS.md; uses: thm:3.1 -->

Proof: formally verified (F.9). The equivalence does not select the ratio:

**Proposition 3.3 (DISC-14 · Why measure both sectors?).** ✓ For any matter contributions $E_0,B_0$ and desired squared speed $v>0$ there are independent positive additions that give total ratio $v$. So the cone equivalence leaves the ratio $Z_B/Z_E$ free when the gauge action has its own positive electric and magnetic terms.
<!-- {#prop:3.3} lean: ContactEndToEnd.independent_stiffness; uses: thm:2.9 -->

*Proof.* Take $t>\max(0,E_0,B_0/v)$. Independent positive additions $t-E_0,vt-B_0$ give total ratio $vt/t=v$. ∎ Formally verified (F.10). Whether the walk's link carries such terms or only what matter induces is B7b's question, so M4 measures the independent transverse pole unless B7b shows the action is induced.

**Theorem 3.4 (DISC-15 · Strong CP and a mixing phase).** ✓ For unitary $W$ and record channels with $R^\dagger R+S^\dagger S=I$, set $K=WR$. The taken form $I-(K^t)^\dagger K^t$ is positive semidefinite. Restricting it to any source columns preserves positivity. The two determinants are nonnegative, so the product has zero phase when nonsingular. A positive-form witness has a nonreal cyclic product of entries: positivity alone therefore does not erase every mixing phase.
<!-- {#thm:3.4} lean: StrongCP.angle_kept, StrongCP.two_sectors, StrongCP.phase_stays; uses: thm:2.3 -->

Proof: formally verified (F.11). At zero determinant no physical determinant phase is defined; the formal statement takes the argument of zero to be zero. The physical test identifies the two mass operators and the weak current in one basis. A mirror that makes the quark mass forms Hermitian, so that their determinant is real and the angle zero while the mixing keeps a phase, is the result of Beg and Tsao, Mohapatra and Senjanovic, Babu and Mohapatra, Barr, Chang and Senjanovic, Nelson and Barr; what the walk adds is the origin: a mass is what a read takes, and what a read takes is a sum of squares.

**Two publication tests.** M3 requires a charged pole with a stable projector and nonzero source weight under controlled limits. M4 adds the transverse pole, stiffnesses, Ward identities, all directions and species, and the microscopic signal bound.

**Proposition 3.5 (A displaced zero).** ✓ A displaced zero can mimic a rest gap: the equal-copy control has a zero at $k_y=\pi/288$. Search momentum space before assigning a mass at the origin.
<!-- {#prop:3.5} lean: ContactEndToEnd.shifted_zero -->

Proof: formally verified (F.12).

## 4. Decisive controls

**Computation C.2 (The dilute singlet).** ◇ The dilute singlet calculation reads FINITE-VOLUME-DRIFT: on even volumes the neutral diagonal deviation goes from 0.107% at $L=6$ to 0.056% at $L=12$ while the speed moves from 0.7546 to 0.8285, on a two-walker pair whose contact dilutes as $1/L^3$; $L=9$ reads 3.749%, and the charged channel is not read at $L=9$ and 12.
<!-- {#comp:C.2} run: conformance/unify/EFFECTIVE_CONE2_RESULTS.md; uses: thm:2.9 -->

**Computation C.3 (The six-component field).** ◇ The six-component field shifts the equal-copy zero to $k_y=\pi/288$ and returns NOT-READ.
<!-- {#comp:C.3} run: conformance/unify/RCA_GAUGE_CONE1_RESULTS.md; uses: prop:3.5 -->

**Computation C.4 (The collective probes).** ◇ The collective probes reproduce the labelled reference through six walkers to $3.41\times10^{-13}$ and leave $3.577\times10^{-11}$ of probability outside at $L=24$; excitation rank one fails its $10^{-6}$ gate.
<!-- {#comp:C.4} run: conformance/unify/RCA_COLLECTIVE1_RESULTS.md -->

**Theorem 4.1 (One speed, at most one).** ✓ One cell a frame bounds every direction, which is 2 half-cells a frame, 3 cells a beat and 6 half-cells a beat. With the cross identity on every species and one species' pole coefficients within the causal bound, every pole speed is the one speed $\sqrt{Z_B/Z_E}$, and it is at most one.
<!-- {#thm:4.1} lean: StraightLine.Step1, OffsetWalk.speed_bound, Paid0.signal_bound_units, Paid0.common_speed_le_one; uses: thm:2.9 -->

Proof: formally verified (F.13).

**Identification 4.2 (The physical poles).** ○ The physical run must control the state, branch identity, truncation, volume, long-time and continuum limits together. Compare the limiting speed to the causal front of I in the same units: the physical run supplies the coefficients, and that one cell a frame is light's speed is the identification B13, B14, B15b and B16 test.
<!-- {#id:4.2} uses: thm:4.1, thm:3.1; source: conformance/unify/RCA_KERNEL_BRIDGES.md; test: B13, B14, B15b, B16, campaign 44 and the physical bridges C1 to C6 -->

**Handoff.** Give VI one normalized spectrum, current basis, gauge action, threshold convention and uncertainty ledger. Keep independently testable subsections for poles, flavour and propagation even when one physical gate is outstanding.

**Sources.** The archived papers 4 (interacting walk) and 8 (protected origin), the carrier draft, and the physical measurement requirements; listed with their digests in Appendix C.

## Appendix F. Formal verification

*Appendices F, C, P and D are generated at repository commit `001d459fcadb`, the archived snapshot this paper cites. They are pasted unedited.*

Each row is a result of the body checked in Lean 4. Status is read from the tree: proved means the declaration stands with no `sorry` in its code and its module is in the root import list that CI builds. Axioms are those the audit `lean/Audit/AxiomAudit.lean` pins by name, those a printed table records, or the audit's namespace sweep (CIRISHolon), which fails the build on any axiom outside `propext`, `Classical.choice` and `Quot.sound`.

| | result | statement | Lean declaration | module | status | axioms |
|---|---|---|---|---|---|---|
| F.1 | Theorem 2.1 | Light alone is massless on the reference carrier | `CompoundKeep.Kb_zero_iff` | `CIRISHolon.CompoundKeep` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.2 | Theorem 2.2 | The price's closed form | `KeptLeak.kept_W_one` | `CIRISHolon.KeptLeak` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `EndToEndShort.coefficient` | `CIRISHolon.EndToEndShort` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `EndToEndShort.price_form` | `CIRISHolon.EndToEndShort` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.3 | Theorem 2.3 | The commutator's determinant | `StrongCP.commutator_det` | `CIRISHolon.StrongCP` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StrongCP.triple_rephased` | `CIRISHolon.StrongCP` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.4 | Theorem 2.4 | The gap ratio | `Locks.gapRatio_bounds` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.5 | Theorem 2.6 | The link on the one-walker beat | `LinkRead.spectrum_kept` | `CIRISHolon.LinkRead` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid0.unit_gauge` | `CIRISHolon.Paid0` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.6 | Theorem 2.8 | Cyclic symmetry and reflection force isotropy | `FinalThree.cyclic_reflection_forces_isotropy` | `CIRISHolon.FinalThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `FinalThree.isotropic_cone_iff` | `CIRISHolon.FinalThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.7 | Theorem 2.9 | DISC-14 · The common-cone criterion | `ContactEndToEnd.cone_iff_cross` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.8 | Theorem 3.1 | The cone within residuals | `ConeQuant.cone_within` | `CIRISHolon.ConeQuant` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.9 | Proposition 3.2 | The species set | `SpeciesPlug.species_cone_within` | `CIRISHolon.SpeciesPlug` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ConeQuant.cone_within` | `CIRISHolon.ConeQuant` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
| F.10 | Proposition 3.3 | DISC-14 · Why measure both sectors? | `ContactEndToEnd.independent_stiffness` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.11 | Theorem 3.4 | DISC-15 · Strong CP and a mixing phase | `StrongCP.angle_kept` | `CIRISHolon.StrongCP` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StrongCP.two_sectors` | `CIRISHolon.StrongCP` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `StrongCP.phase_stays` | `CIRISHolon.StrongCP` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.12 | Proposition 3.5 | A displaced zero | `ContactEndToEnd.shifted_zero` | `CIRISHolon.ContactEndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.13 | Theorem 4.1 | One speed, at most one | `StraightLine.Step1` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `OffsetWalk.speed_bound` | `CIRISHolon.OffsetWalk` | proved, no sorry | propext, Classical.choice, Quot.sound (pinned by name in the audit) |
|  |  |  | `Paid0.signal_bound_units` | `CIRISHolon.Paid0` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid0.common_speed_le_one` | `CIRISHolon.Paid0` | proved, no sorry | at most the standard three (the audit's namespace sweep) |

13 results, 24 declarations; 13 proved, 0 owed.

## Appendix C. Computations

Each row is a computation of the body: the registration it was run under (Appendix P), the commit at which the registration was frozen, and the results file with its SHA-256 (first 12 hex digits). Every row is reproduced from the repository at the archived snapshot (commit `001d459fcadb`): the results file names its instrument, its inputs and its logs, and the commands below are the ones the results files name, with their paths as the results file writes them (from its own directory, or from the place it names).

| result | registration | frozen at | results (sha-256) |
|---|---|---|---|
| Computation C.1 (The first-band slowing) | none named | none recorded | `conformance/unify/PRICE_FORM1_RESULTS.md` (`120ee050ff56`) |
| Theorem 3.1 (The cone within residuals) | `conformance/unify/B16A_CONE_THEOREM_STAKE.md` | `530c4e2b` | `conformance/unify/B16A_CONE_WITHIN_RESULTS.md` (`296a5b5e9405`) |
| Proposition 3.2 (The species set) | `conformance/unify/B14A_SPECIES_STAKE.md` | `19c80c22` | `conformance/unify/B14A_SPECIES_RESULTS.md` (`98d0a05f3ad9`) |
| Computation C.2 (The dilute singlet) | `conformance/unify/EFFECTIVE_CONE2_STAKE.md` | `804e5720` | `conformance/unify/EFFECTIVE_CONE2_RESULTS.md` (`2893f2b21e38`) |
| Computation C.3 (The six-component field) | `conformance/unify/RCA_GAUGE_CONE1_STAKE.md` | `f349de5c` | `conformance/unify/RCA_GAUGE_CONE1_RESULTS.md` (`fd412abe0ffc`) |
| Computation C.4 (The collective probes) | none named | none recorded | `conformance/unify/RCA_COLLECTIVE1_RESULTS.md` (`d329c9900f97`) |

Commands the results files name:

- Theorem 3.1, `conformance/unify/B16A_CONE_WITHIN_RESULTS.md`: `conformance/unify/b16a_runs/run2/run2.sh`
- Proposition 3.2, `conformance/unify/B14A_SPECIES_RESULTS.md`: `(from lean/) bash ../conformance/unify/b14a_runs/local_route.sh; (root) node conformance/unify/b14a_runs/blob_check.mjs 825e74db ad140736; node conformance/unify/b14a_runs/member_check.mjs (twice, two checkouts); (from lean/) nice -n 19 lake env lean --root=../conformance/unify ../conformance/unify/b14a_runs/ReadAxioms.lean`

Records the results are read from that are neither a run nor a registration, with their SHA-256 at the snapshot:

| result | record (sha-256) |
|---|---|
| Definition 1.1 (The response) | `archive/2026-12-15f/papers/4/interacting_walk.tex` (`511b63d43d0c`) |
| Theorem 2.1 (Light alone is massless on the reference carrier) | `archive/2026-12-15f/papers/8/origin_costs_nothing.tex` (`ff43e5c2b853`) |
| Theorem 2.2 (The price's closed form) | `archive/2026-12-15f/papers/drafts/8_carrier/carrier.tex` (`40e9280f392f`) |
| Computation C.1 (The first-band slowing) | `conformance/unify/price_form1/runs/l2gpu/P_L6.json` (`09f2730d4d7a`) |
| Identification 4.2 (The physical poles) | `conformance/unify/RCA_KERNEL_BRIDGES.md` (`0bc7938df365`) |

## Appendix P. Preregistration

Each registration the paper cites, with the date and commit at which it was frozen, and whether a results file reads it. A registration is a file written and committed alone, then frozen, before its run or its measurement. A sealed registration is listed by its question only; it is not opened.

| registration | question | frozen | commit | read |
|---|---|---|---|---|
| `conformance/omega/NU_GAPS1_STAKE.md` | What is the ratio of the two neutrino mass gaps, registered before the next measurement? | 2026-12-06 | `fbbae90b` | unread |
| `conformance/unify/B14A_SPECIES_STAKE.md` | What is the species set: its members, how it is extended, and how it enters the cone theorem? | 2026-12-19 | `19c80c22` | read (`B14A_SPECIES_RESULTS.md`) |
| `conformance/unify/B16A_CONE_THEOREM_STAKE.md` | Do bounds on each species' residuals put every species within a stated distance of one cone? | 2026-12-18 | `530c4e2b` | read (`B16A_CONE_WITHIN_RESULTS.md`) |
| `conformance/unify/EFFECTIVE_CONE2_STAKE.md` | EFFECTIVE-CONE-2: Volume Convergence ($L = 6, 9, 12$) & Gapless Branch Stake | 2026-12-15 | `804e5720` | read (`EFFECTIVE_CONE2_RESULTS.md`) |
| `conformance/unify/PRICE_FORM2_STAKE.md` | Does the frame's own cut pay the coefficient 32/9 to one part in a million, with every setting of the computation taken to its limit? | 2026-12-07 | `78fc675b` | unread |
| `conformance/unify/RCA_GAUGE_CONE1_STAKE.md` | RCA-GAUGE-CONE-1: Joint Gauge-Stiffness ($Z_E, Z_B$) and Universal Speed ($c_\gamma$ vs $c_e$) Stake | 2026-12-15 | `f349de5c` | read (`RCA_GAUGE_CONE1_RESULTS.md`) |

6 registrations: 6 frozen, 4 read, 2 frozen and unread, 0 sealed.

## Appendix D. Dependencies

For each result, the results of this paper it uses: stated in its marker, named in the code of its Lean declarations (Lean), named on its registration's witness line (witness), or reached through the evidence graph, a record grounding on it resting on a record grounding on the other (graph).

| result | uses |
|---|---|
| Definition 1.1 (The response) | none |
| Theorem 2.1 (Light alone is massless on the reference carrier) | none |
| Theorem 2.2 (The price's closed form) | none |
| Computation C.1 (The first-band slowing) | Theorem 2.2 (stated) |
| Theorem 2.3 (The commutator's determinant) | none |
| Theorem 2.4 (The gap ratio) | none |
| Prediction 2.5 (The neutrino gap ratio) | Theorem 2.4 (stated) |
| Theorem 2.6 (The link on the one-walker beat) | none |
| Definition 2.7 (The half-Hessian) | Definition 1.1 (stated) |
| Theorem 2.8 (Cyclic symmetry and reflection force isotropy) | Definition 2.7 (stated) |
| Theorem 2.9 (DISC-14 · The common-cone criterion) | Theorem 2.8 (stated, Lean) |
| Theorem 3.1 (The cone within residuals) | Theorem 2.9 (stated, witness); Theorem 2.8 (witness); Proposition 3.3 (witness) |
| Proposition 3.2 (The species set) | Theorem 3.1 (stated); Theorem 2.9 (witness); Proposition 3.3 (witness) |
| Proposition 3.3 (DISC-14 · Why measure both sectors?) | Theorem 2.9 (stated) |
| Theorem 3.4 (DISC-15 · Strong CP and a mixing phase) | Theorem 2.3 (stated) |
| Proposition 3.5 (A displaced zero) | none |
| Computation C.2 (The dilute singlet) | Theorem 2.9 (stated) |
| Computation C.3 (The six-component field) | Proposition 3.5 (stated) |
| Computation C.4 (The collective probes) | none |
| Theorem 4.1 (One speed, at most one) | Theorem 2.9 (stated) |
| Identification 4.2 (The physical poles) | Theorem 4.1 (stated); Theorem 3.1 (stated) |

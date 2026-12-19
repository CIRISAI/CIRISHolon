# V. Persistent excitations, flavour and the common propagation cone

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: local encounters](IV.md) · [Next: the whole](VI.md)

**Question.** Which returns persist as excitations, what charges do they carry, and do their dispersions share one propagation geometry?

## One spectral object

For a physical source embedding $B_w$, total momentum $K$ and evolution $T(K)$, examine

$$G_w(z,K)=B_w^\dagger(zI-T(K))^{-1}B_w.$$

An eigenphase that the source cannot excite carries no weight in this response. Follow a candidate pole by its residue and projector overlap as momentum and volume change. Specify the stationary state, charge normalization, spin, statistics, chirality, mirror content, cuts and common units. A finite-density correlator needs its own derivation from the joint dynamics of IV.

## Three analyses that meet on the same state

**1. Poles and masses.** Establish isolation or a controlled resonance, gap, residue, lifetime and the size of the retained space. Track charged, neutral and transverse channels independently. On the reference carrier a fresh reader reads after every hop, fifteen a beat, so the hops' keeps multiply; the compounded leak is zero at the origin and nowhere else, so light is the only massless thing at every strength up to the walk's (`CompoundKeep.Kb_zero_iff`). On one reader kept across the beat and turned once a frame, the seven other corners stay massless and weigh exactly $-32/9$ in light's loop (`KeptLeak.kept_W_one`); turned at every hop, it lifts them. The difference of the two prices on the kept carrier is owed to HAND-9. The first-band slowing is 0.0205139 per unit coupling, alike on three axes to seven figures over six resolutions. A fixed lattice with interactions slows the electron against light by an amount that does not shrink with the cell (Collins, Perez, Sudarsky, Urrutia and Vucetich 2004; Polchinski 2011), and the one-loop speed-of-light coefficient of a lattice action is Groote and Shigemitsu's (2000); the value on this walk is a new evaluation. The closed form's arithmetic is proved: the seven corners weigh $-32/9$; with the partners' $3/2$ the coefficient is $2/(9\pi^2)$; and the coefficient times $\ln 3$, less $1/(24\pi^2)$, is $(16\ln3-3)/(72\pi^2)=0.0205144$ (`KeptLeak.kept_W_one`, `EndToEndShort.coefficient`, `EndToEndShort.price_form`). PRICE-FORM-1 reads NOT-PINNED; that this form is the price's coefficient is the identification PRICE-FORM-2 tests at $10^{-6}$. Keep the 2,048 cuts as the reference-family comparison.

**2. Flavour.** Measure each word's three-source return matrix on the joint dynamics of IV, the walkers' encounters, in the same weak-current basis: on the external one-body read every frame-boundary schedule stays in one class, stationary mixing needs distinct word reductions, and a rank-one form gives zero three-family CP (`frame_boundary_schedule_one_class`, `stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`). Form the projected self-energies, normalize the kinetic terms, resolve nondegenerate masses and compare the up/down eigenbases. Compute the scale-independent Jarlskog invariant (Jarlskog 1985) both from the commutator with the mass differences divided out and from a mixing quartet. In a basis where one form is diagonal, the commutator's determinant is the product of the three mass differences times the difference of the two cyclic triple products of the other form's entries (`StrongCP.commutator_det`), and that triple product is unchanged when the states' phases are turned (`StrongCP.triple_rephased`); the quartet route has no theorem yet. Repeat for charged leptons and neutrinos. Test the three beat rows, the rest edge and the neutrino gap ratio 33.361, frozen ahead of its measurement: the rule gives $33.36<((12+6\sqrt3)^2-1)/15<33.362$ (`Locks.gapRatio_bounds`), and the rows on the beat test the identification that the rule's masses are the neutrinos' (campaign 118). Pass the absolute scale relation to VI for the horizon check.

**3. Propagation and gauge dynamics.** On the one-walker beat, where the link is a fixed site function, the link's transformation on every hop, the dressed beat and the spectrum it keeps are proved (`LinkRead.spectrum_kept`, `Paid0.unit_gauge`); derive from the encounter rule the same transformation, the Gauss constraint, the effective action, the Ward identities and positive kinetic coefficients (B7a, B7b, B11, B10). Locate the gapless transverse pole independently of the stiffness ratio. In common units write the physical half-Hessian as $D_s$ in

$$E_s(p)^2=E_s(0)^2+p^T D_s p+O(|p|^4).$$

Cyclic symmetry makes the three diagonal entries agree. For a symmetric cyclic tensor, a reflection removes the common off-diagonal entry. Compare axes and diagonals. With positive coefficients and the axis normalization $D_{s,00}=Z_{x,s}/Z_{t,s}$, the common-cone criterion reduces to

$$D_s=c^2 I,\qquad c^2=Z_B/Z_E,\qquad Z_{x,s} Z_E-Z_B Z_{t,s}=0\quad\text{for every identified }s.$$

## What the algebra establishes

**DISC-14 · Why measure both sectors?** The [cone theorem](../lean/CIRISHolon/ContactEndToEnd.lean)
uses symmetry, cyclicity, reflection, axis normalization and positive $Z_E,Z_B,Z_{t,s}$.
Taking one diagonal entry gives the cross identity. Conversely it fixes all three entries
and reflection removes the mixed terms. With residuals it is proved as staked (`ConeQuant.cone_within`, B16a): bounds on each species' cross residual and on its matrix's axis, symmetry, cyclic and reflection residuals, against one shared pair $Z_E,Z_B$, put every species' matrix within $f_s$ of one $c^2I$ with $c^2=Z_B/Z_E$; each of the five bounds is needed, four are tight, and the reflection term's largest checked ratio is $7/10$. It is a theorem on real matrices and scalars; the walk's joint run supplies its bounds when B16 reads them. The species set is declared (B14a, `Species.lean`): the charged pole (B5) and the transverse pole (B8), with later poles added as a sum and the set unedited; it plugs into the cone theorem as it stands (`SpeciesPlug.species_cone_within`); identifying the two poles on the walk is owed (B5, B8), and their $x$, $t$ and matrices (B9, B10). The equivalence does not select the ratio.
For any matter contributions $E_0,B_0$ and desired squared speed $v>0$, take
$t>\max(0,E_0,B_0/v)$. Independent positive additions $t-E_0,vt-B_0$ give total ratio
$vt/t=v$. So the cone equivalence leaves the ratio $Z_B/Z_E$ free when the gauge action has its own positive electric and magnetic terms (`ContactEndToEnd.independent_stiffness`); whether the walk's link carries such terms or only what matter induces is B7b's question, so M4 measures the independent transverse pole unless B7b shows the action is induced.

**DISC-15 · Strong CP and a mixing phase.** For unitary $W$ and record channels with
$R^\dagger R+S^\dagger S=I$, set $K=WR$. The taken form $I-(K^t)^\dagger K^t$ is positive
semidefinite. Restricting it to any source columns preserves positivity. The two determinants
are nonnegative, so the product has zero phase when nonsingular. At zero determinant no
physical determinant phase is defined; Lean takes the argument of zero to be zero.
The [positive-form witness](../lean/CIRISHolon/StrongCP.lean) has a nonreal cyclic product
of entries. Positivity alone therefore does not erase every mixing phase. The physical
test identifies the two mass operators and the weak current in one basis. A mirror that makes the quark mass forms Hermitian, so that their determinant is real and the angle zero while the mixing keeps a phase, is the result of Beg and Tsao, Mohapatra and Senjanovic, Babu and Mohapatra, Barr, Chang and Senjanovic, Nelson and Barr; what the walk adds is the origin: a mass is what a read takes, and what a read takes is a sum of squares.

**Two publication tests.** M3 requires a charged pole with a stable projector and nonzero
source weight under controlled limits. M4 adds the transverse pole, stiffnesses, Ward
identities, all directions and species, and the microscopic signal bound. A displaced zero
can mimic a rest gap: the equal-copy control has a zero at $k_y=\pi/288$. Search momentum
space before assigning a mass at the origin.

## Decisive controls

The [dilute singlet calculation](../conformance/unify/EFFECTIVE_CONE2_RESULTS.md) reads FINITE-VOLUME-DRIFT: on even volumes the neutral diagonal deviation goes from 0.107% at $L=6$ to 0.056% at $L=12$ while the speed moves from 0.7546 to 0.8285, on a two-walker pair whose contact dilutes as $1/L^3$; $L=9$ reads 3.749%, and the charged channel is not read at $L=9$ and 12. The [six-component field](../conformance/unify/RCA_GAUGE_CONE1_RESULTS.md) shifts the equal-copy zero to $k_y=\pi/288$ and returns NOT-READ. The [collective probes](../conformance/unify/RCA_COLLECTIVE1_RESULTS.md) reproduce the labelled reference through six walkers to $3.41\times10^{-13}$ and leave $3.577\times10^{-11}$ of probability outside at $L=24$; excitation rank one fails its $10^{-6}$ gate. The physical run must control the state, branch identity, truncation, volume, long-time and continuum limits together. One cell a frame bounds every direction (`StraightLine.Step1`, `OffsetWalk.speed_bound`), which is 2 half-cells a frame, 3 cells a beat and 6 half-cells a beat (`Paid0.signal_bound_units`). With the cross identity on every species and one species' pole coefficients within the causal bound, every pole speed is the one speed $\sqrt{Z_B/Z_E}$, and it is at most one (`Paid0.common_speed_le_one`). Compare the limiting speed to the causal front of I in the same units: the physical run supplies the coefficients, and that one cell a frame is light's speed is the identification B13, B14, B15b and B16 test.

**Handoff.** Give VI one normalized spectrum, current basis, gauge action, threshold convention and uncertainty ledger. Keep independently testable subsections for poles, flavour and propagation even when one physical gate is outstanding.

**Sources.** [4: interacting walk](../archive/2026-12-15f/papers/4/interacting_walk.tex), [8: protected origin](../archive/2026-12-15f/papers/8/origin_costs_nothing.tex), [carrier draft](../archive/2026-12-15f/papers/drafts/8_carrier/carrier.tex). [Cone criterion](../lean/CIRISHolon/ContactEndToEnd.lean) · [cone with residuals](../lean/CIRISHolon/ConeQuant.lean) · [species](../lean/CIRISHolon/Species.lean) · [isotropy and CP controls](../lean/CIRISHolon/FinalThree.lean) · [physical measurement requirements](../conformance/unify/RCA_KERNEL_BRIDGES.md).

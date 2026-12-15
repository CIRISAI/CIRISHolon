# V. Persistent excitations, flavour and the common propagation cone

[Part II · Relational closure and interacting dynamics](README.md) · [Previous: local encounters](IV.md) · [Next: the whole](VI.md)

**Question.** Which returns persist as excitations, what charges do they carry, and do their dispersions share one propagation geometry?

## One spectral object

For a physical source embedding $B_w$, total momentum $K$ and evolution $T(K)$, examine

$$G_w(z,K)=B_w^\dagger(zI-T(K))^{-1}B_w.$$

An eigenphase that the source cannot excite carries no weight in this response. Follow a candidate pole by its residue and projector overlap as momentum and volume change. Specify the stationary state, charge normalization, spin, statistics, chirality, mirror content, cuts and common units. A finite-density correlator needs its own derivation from the joint dynamics of IV.

## Three analyses that meet on the same state

**1. Poles and masses.** Establish isolation or a controlled resonance, gap, residue, lifetime and the size of the retained space. Track charged, neutral and transverse channels independently. The reference carrier supplies the origin test, compounded leak, lifted corners and price controls. The first-band slowing is 0.0205139 per unit coupling, alike on three axes to seven figures over six resolutions. PRICE-FORM-2 tests the proposed closed form separately. Keep the 2,048 cuts as the reference-family comparison.

**2. Flavour.** Measure each word's three-source return matrix in the same weak-current basis. Form the projected self-energies, normalize the kinetic terms, resolve nondegenerate masses and compare the up/down eigenbases. Compute the scale-independent Jarlskog invariant both from the commutator with the mass differences divided out and from a mixing quartet. Repeat for charged leptons and neutrinos. Test the three beat rows, the rest edge and the neutral gap ratio 33.361. Pass the absolute scale relation to VI for the horizon check.

**3. Propagation and gauge dynamics.** Derive the gauge constraint, effective action, Ward identities and positive kinetic coefficients. Locate the gapless transverse pole independently of the stiffness ratio. In common units write the physical half-Hessian as $D_s$ in

$$E_s(p)^2=E_s(0)^2+p^T D_s p+O(|p|^4).$$

Cyclic symmetry makes the three diagonal entries agree. For a symmetric cyclic tensor, a reflection removes the common off-diagonal entry. Compare axes and diagonals. With positive coefficients and the axis normalization $D_{s,00}=Z_{x,s}/Z_{t,s}$, the common-cone criterion reduces to

$$D_s=c^2 I,\qquad c^2=Z_B/Z_E,\qquad Z_{x,s} Z_E-Z_B Z_{t,s}=0\quad\text{for every identified }s.$$

## What the algebra establishes

**DISC-14 · Why measure both sectors?** The [cone theorem](../lean/CIRISHolon/ContactEndToEnd.lean)
uses symmetry, cyclicity, reflection, axis normalization and positive $Z_E,Z_B,Z_{t,s}$.
Taking one diagonal entry gives the cross identity. Conversely it fixes all three entries
and reflection removes the mixed terms. The equivalence does not select the ratio.
For any matter contributions $E_0,B_0$ and desired squared speed $v>0$, take
$t>\max(0,E_0,B_0/v)$. Independent positive additions $t-E_0,vt-B_0$ give total ratio
$vt/t=v$. This is why M4 requires dynamical gauge evolution and an independent transverse pole.

**DISC-15 · Strong CP and a mixing phase.** For unitary $W$ and record channels with
$R^\dagger R+S^\dagger S=I$, set $K=WR$. The taken form $I-(K^t)^\dagger K^t$ is positive
semidefinite. Restricting it to any source columns preserves positivity. The two determinants
are nonnegative, so the product has zero phase when nonsingular. At zero determinant no
physical determinant phase is defined; Lean takes the argument of zero to be zero.
The [positive-form witness](../lean/CIRISHolon/StrongCP.lean) has a nonreal cyclic product
of entries. Positivity alone therefore does not erase every mixing phase. The physical
test identifies the two mass operators and the weak current in one basis.

**Two publication tests.** M3 requires a charged pole with a stable projector and nonzero
source weight under controlled limits. M4 adds the transverse pole, stiffnesses, Ward
identities, all directions and species, and the microscopic signal bound. A displaced zero
can mimic a rest gap: the equal-copy control has a zero at $k_y=\pi/288$. Search momentum
space before assigning a mass at the origin.

## Decisive controls

The [dilute singlet calculation](../conformance/unify/EFFECTIVE_CONE2_RESULTS.md) gives 0.056% neutral diagonal deviation at $L=12$ while the speed changes with volume. The [six-component field](../conformance/unify/RCA_GAUGE_CONE1_RESULTS.md) shifts the equal-copy zero to $k_y=\pi/288$ and returns NOT-READ. The [collective probes](../conformance/unify/RCA_COLLECTIVE1_RESULTS.md) test the measurement channels. The physical run must control the state, branch identity, truncation, volume, long-time and continuum limits together. Compare the limiting speed to the causal front of I in the same units.

**Handoff.** Give VI one normalized spectrum, current basis, gauge action, threshold convention and uncertainty ledger. Keep independently testable subsections for poles, flavour and propagation even when one physical gate is outstanding.

**Sources.** [4: interacting walk](../archive/2026-12-15f/papers/4/interacting_walk.tex), [8: protected origin](../archive/2026-12-15f/papers/8/origin_costs_nothing.tex), [carrier draft](../archive/2026-12-15f/papers/drafts/8_carrier/carrier.tex). [Cone criterion](../lean/CIRISHolon/ContactEndToEnd.lean) · [isotropy and CP controls](../lean/CIRISHolon/FinalThree.lean) · [physical measurement requirements](../conformance/unify/RCA_KERNEL_BRIDGES.md).

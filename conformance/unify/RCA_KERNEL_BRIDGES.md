# What the next kernel must measure

**The [new contact tier](RCA_CONTACT_TIER_RESULTS.md) passes the two-particle
restriction and local gauge covariance checks.** The joint speed test requires
extending that interaction to a finite-density state. The [N-walker tier](RCA_N_WALKER_RESULTS.md)
now evolves up to six labelled same-charge walkers under an explicit
pair-additive extension. The [cluster response tier](RCA_CLUSTER_RESULTS.md)
computes analytic tagged-spin derivatives at fixed population density and
rejects truncations outside the error budget. The [causal tier](RCA_CAUSAL_RESULTS.md)
reduces the tagged box, measures added-label returns and differentiates
collective transverse links on the aligned state. The [occupation kernel](RCA_COLLECTIVE1_RESULTS.md)
keeps the tag distinct, represents the uniform population by spin counts
and resolves nonuniform spectators by momentum. The original
10,870-byte WASM at `0fd14532` verifies transport of a spinor with three
copies. It does not evolve the interacting state needed by the five bridges.
The score is **15/18**. The [first joint run](RCA_GAUGE_CONE1_RESULTS.md)
returned `NOT-READ`, not evidence of either equal or unequal speeds.

## What C1 supplies

In `engine/kernel/src_relational_simd/20_encounter_simd.wat`, `fd_beat`
shifts amplitudes and `enc_layer` makes the same linear rotation at every
site. Adding a second wave leaves the first wave's evolution unchanged by
superposition. The separate `rs_*` trajectory contacts do not enter that
loop. The dilute singlet results belong to a different operator.

`fd_set_twist` changes the boundary conditions. `fd_charge_current` sums
on-site Pauli expectations. Neither computes the local current obtained by
differentiating all the charged travels in the beat. The first host built
its response in the referee. Its plane-wave comparison verified the
unperturbed propagation to `1.414e-14`.

The [six-component bound](RCA_GAUGE_CONE1_OBSTRUCTION.md) rules out a
specific repair: rotating the pulses within the quarter-turn budget cannot
gap all three same-handed copies. It does not force a unique replacement.
Doubling the field by hand would introduce an unproved physical choice.

**First candidate to check:** the existing `MirrorCarrier.lean` construction
`E diag(U,U†) E` pairs opposite windings. With three copies that gives 12
components. `node_carrier` gives a split at a scalar node. More generally,
on each eigenvector of U with phase `phi`, the paired block has determinant
one and trace `2 cos(m) cos(phi)` for mixing angle `m/2`. A constant
`0 < m < pi/2` thus opens both cuts, but near `phi = 0` it gives
`Phi² = m² + m cot(m) phi² + O(phi⁴)`. It changes curvature and preserves
the shifted minimum. The relational contact must supply the partner and
mixing law; a constant mirror gap alone cannot establish equal speeds.

## Build and test in this order

1. **Recover the contact.** Derive the local occupied states and reversible
   collision from the relational rule. Show that a lone walker travels as
   specified and a coincident pair reproduces the two-body contact, including
   its charge dependence. Compare the two-particle restriction with the
   dilute referee; an off-site pair must not scatter. Require a nonzero
   connected response. Specify the finite-density state and its evolution;
   a lattice full of single-particle amplitudes does not define it.
2. **Identify the branches.** Derive the physical charged operator and its
   charge normalization. The previous `q_word = -1/3` alone does not identify
   an electron. Track a massive pole by residue and projector overlap. If the
   state is nodal, derive occupations and the order of limits at the zero and
   pi cuts. If fully gapped, exhibit how the winding obstruction is avoided.
3. **Measure local response.** Couple spatial links and a temporal source to
   the same beat. Differentiate the ordered product twice, including the
   contact term. Test pure gauges using periodic site phases, not a uniform
   torus twist. Use allowed nonzero momenta or derive a continuous probe;
   `q = 0.001` is not a periodic Fourier mode on any of the four boxes.
4. **Identify light independently.** Derive the physical gauge constraint and
   self-consistent transverse propagator. Verify a gapless transverse pole,
   positive residue and controlled damping. Compare its dispersion with the
   Hessian prediction and the charged pole. Do not define the pole by the
   ratio being tested. A common limiting speed needs a symmetry or a
   controlled limit beyond a finite-volume 1% match.

## Five bridges and their decisions

| Bridge | What the shared kernel must expose | What decides it |
|---|---|---|
| C2–C3 | State, correlators, projectors and continuous twists | Track the same branches on `L = 6, 12, 18, 24`; bound volume and momentum errors separately. |
| C4–C6 · Rows 1, 8 | Charged and transverse correlators, local current and contact response | Test all axes and diagonals, `c_gamma² = Z_B/Z_E = c_e²`, and the causal scale in common units. For Row 8 separately fix generator normalization, `Z_kin` and running. |
| C7 · Rows 10, 13 | Word-resolved subspaces and shared weak current | Extract both projected resolvents, mass splittings, mixing and CP invariant; verify the neutrino rows separately. Copy transfer alone is insufficient. |
| C8–C9 · Row 14 | Physical baryon observable and charge-changing collision channels | Establish `[U,B] != 0`, then CP-paired rates, washout and freeze-out before comparing with `6.1e-10`. |
| C10–C12 · Row 18 | Coarse-grained stress and its response | Derive gravitational evolution, background, perturbations and transfer to observables. The matter kernel alone supplies no metric evolution. |

The first acceptance test is the two-particle restriction, before a volume
sweep. The full physical criteria are in [the finite-density assessment,
sections 2.5–2.8](ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md).

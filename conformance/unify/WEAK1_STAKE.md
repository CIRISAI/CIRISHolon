# WEAK-1 stake: the reversal amplitude carries SU(2) x U(1) charge

Frozen before any run of `engine/crates/holon-unify/src/weak.rs`. Question: on the chain, make the reversal (mass) term a charged field, a Higgs doublet that takes an expectation value, with SU(2)_L x U(1)_Y gauged. Does the walk give the weak force's signature: a vector boson that gets its mass from the expectation value, the mass ratio the electroweak structure fixes (rho = 1), a photon combination that stays unscreened, and a fermion whose gap is its Yukawa coupling times the amplitude?

Choice of formulation, and why. The gauge fields are eliminated on the open chain (Gauss's law, no external flux at either end), as in `links.rs`, not kept as link variables with a truncated electric basis. In 1+1 the gauge field has no dynamics of its own, so eliminating it loses nothing and leaves the Higgs rotors as the only degrees of freedom: one SU(2) group manifold per site, truncated in the Peter-Weyl angular momentum `j <= jmax`. Keeping SU(2) and U(1) link variables as well would multiply the dimension by the link basis for no added content.

## 1. The Hamiltonian, exactly

Open chain of `L` sites `n = 0..L-1`. The doublet is held at fixed length (the London limit of the lattice Higgs model of Fradkin and Shenker, Osterwalder and Seiler): site `n` carries `Phi_n` in SU(2), a 2x2 matrix whose left index transforms under SU(2)_L and right index under the U(1)_Y inside SU(2)_R, `Phi -> U Phi V^dagger`. Basis per site `|j, m, m'>` (`j = 0, 1/2, .., jmax`, `m, m' = -j..j`), `|j m m'> = sqrt(2j+1) D^j_{m m'}`; left generators `L^a` act on `m`, right generators `R^a` on `m'`, both the spin-`j` matrices; the Casimirs agree, `L^2 = R^2 = j(j+1)`. The matrix elements of `Phi_{ab}` (`a, b = +-1/2`) are `<j' mu mu'| Phi_ab |j m m'> = sqrt((2j+1)/(2j'+1)) <j m; 1/2 a | j' mu> <j m'; 1/2 b | j' mu'>`, `j' = j +- 1/2`, truncated at `jmax`.

```
H = (2/v^2) Sum_n j_n(j_n+1)                                   rotor kinetic energy, 1/(2I), I = v^2/4
  - (v^2/4) Sum_{n=0}^{L-2} Sum_{ab} [ Phi_{n,ab}^dag Phi_{n+1,ab} + h.c. ]     hopping, - kappa Re tr(Phi_n^dag Phi_{n+1}), kappa = v^2/2
  + (g^2/2)  Sum_{n=0}^{L-2} Sum_a ( E^a_n + q^a_n )^2           SU(2)_L electric term
  + (g'^2/2) Sum_{n=0}^{L-2}       ( Y_n + q^Y_n )^2              U(1)_Y electric term
  + lambda_J ( Sum_m G^a_m )^2                                     total SU(2)_L singlet, lambda_J = 10
E^a_n = Sum_{m<=n} G^a_m,  Y_n = Sum_{m<=n} Y_m,  G^a_m = L^a_m (+ S^a_m, the fermion's SU(2)_L spin),  Y_m = R^3_m (+ T_m, the fermion's hypercharge)
```

`v` is the doublet's expectation value, defined by the stiffness: the small-oscillation form of the hopping is `(K/2)(delta eps)^2` with `K = kappa/2 = v^2/4`, and the continuum sigma model `(v^2/4) tr(D Phi^dag D Phi)` with `D = d - i g W^a sigma^a/2 - i g' B R^3` has exactly this `K`. The rotor inertia `I = K` is tuned so the Goldstone speed `sqrt(K/I)` is the chain's one cell per frame. The model has three parameters: `v, g, g'`. `tan(theta) = g'/g`, `e = g sin(theta)`.

Sectors. Total `L^3 + S^3 = 0` and total `Y = Sum (R^3 + T) = q` are imposed exactly (the basis is restricted to them); total SU(2)_L singlet by the penalty. `q = 0` is the neutral sector, `q = +-1` the custodial charged members at `g' = 0`. Truncation `jmax = 1` (14 states per site), `jmax = 3/2` (30) for the check. Sizes: `L = 4` (`jmax = 3/2` and `1`), `L = 6` (`jmax = 1`), `~ 0.5 M` states in the `L = 6` sector. Lanczos with the three-vector, matrix-free pattern of `links.rs`; tolerance `1e-9`.

Probes (static classical sources, W1b): charges `(t, y)` at `s1` and `(-t, -y)` at `s2` add `q^3_n = t`, `q^Y_n = y` on links `s1 <= n < s2`, zero elsewhere; `q^1 = q^2 = 0`.

Fermion (W3): one staggered-free "reversal site" at chain site `s_f` with four orbitals `psi_{L,a}` (SU(2)_L doublet) and `psi_{R,b}` (hypercharge `T = -Sum_b b n_{R,b}`), no hopping (the reversal term acts alone), `S^a = psi_L^dag (sigma^a/2) psi_L`,
```
H_Y = y0 Sum_ab ( psi_{L,a}^dag Phi_{n,ab}^dag psi_{R,b} + h.c. ),   y0 = y v / sqrt(2)
```
the Yukawa form invariant under both gauge groups (checked by commutator before any arm). Two fermions fill the four orbitals half way: `N_f = 2` is the filled sea.

## 2. Referees and what the harmonic limit predicts (written before any run)

Credit, as convergent findings: Fradkin and Shenker (Phys. Rev. D 19, 3682, 1979) and Osterwalder and Seiler (Ann. Phys. 110, 440, 1978) for the Higgs and confinement regions being one phase, and for the vector boson as the gauge-invariant composite `Phi^dag D Phi`; Kajantie, Laine, Rummukainen and Shaposhnikov (Nucl. Phys. B 466, 189, 1996 and later) for the lattice SU(2) x U(1) Higgs theory and its `m_W = g v/2`, `rho = 1` structure; Schwinger (1962) for a gauge boson mass from charge screening in 1+1. The prediction is our own arithmetic on this Hamiltonian.

Harmonic limit (`v` large; `Phi = exp(i eps . sigma / 2)`): `L^a ~ p^a`, `R^a ~ -p^a`, so in the neutral sector the three components of `eps` are three oscillators with `H = (1/2) p^T M^{-1} p + (1/2) eps^T K_lat eps` where `K_lat` is the path-graph Laplacian times `K` and `M^{-1}_{mm'} = delta_{mm'}/I + g_eff^2 (L-1-max(m,m')) [max(m,m') <= L-2] + 2 lambda_J` (the penalty `lambda_J (Sum p)^2`). For the `eps^{1,2}` oscillators `g_eff = g` (the charged members, `W^+-`); for `eps^3` `g_eff^2 = g^2 + g'^2` (the neutral member, `Z`). Continuum limit: `m^2 = g_eff^2 K`, so `m_W = g v/2`, `m_Z = sqrt(g^2+g'^2) v/2 = m_W / cos(theta)`. `harmonic_gap(L, v, g_eff)` in `weak.rs` is the lowest normal-mode frequency of this finite open chain (Cholesky and Jacobi on an `L x L` matrix); it carries the box and lattice shift exactly, and the readings below are compared with it as well as with `g_eff v/2`. For a probe the harmonic ground-state shift is exact, `dE = (1/2) Sum_n (g^2 (q^3_n)^2 + g'^2 (q^Y_n)^2) - (1/2) j^T M j`, `M` the inverse of the matrix above, `j_m = Sum_{n>=m} (g^2 q^3_n - g'^2 q^Y_n)`. A probe whose Z-source `g^2 t - g'^2 y` vanishes (`t = sin^2(theta) Q`, `y = cos^2(theta) Q`, the pure-photon charge `Q`) does not couple to `eps` at this order: its energy is exactly `(e^2 Q^2 / 2) r`, linear, unscreened.

## 3. Stakes (one verdict each, cell edges)

Validity first. **V1 (truncation).** `L = 4`, `v = 4`, `g = 1`, `g' = 0`, `q = 0`: the first gap at `jmax = 3/2` against `jmax = 1` agrees to `2 %` (`|ratio - 1| <= 0.02`). **V2 (box).** The ratio `Delta / harmonic_gap` at `L = 4` and `L = 6` (`jmax = 1`, same cell) differ by at most `0.04`. A stake whose arm fails V1 or V2 is UNRESOLVED (reported, not graded).

**W1 (the vector boson mass is `g v / 2`).** `g' = 0`, `q = 0`, `L = 6`, `jmax = 1`: cells `(v, g) in {(3,1), (4,1), (6,1), (4,0.5), (4,1.5)}`. `Delta_V` = lowest eigenvalue above the ground state (distinct). Two readings per cell: `a = Delta_V / harmonic_gap`, `b = Delta_V / (g v/2)`. MET iff in all five cells `|a - 1| <= 0.08` (the harmonic limit carries the box and lattice shift; the budget for the rest is the anharmonic correction `~ <eps^2>` and truncation) and the scaling is the right one: the five `Delta_V` follow `g v/2` as `Delta_V/(g v/2)` varying by at most `0.10` across the cells; `b` is reported in every cell. Else MISS (named cell). Sub-stake **W1a (custodial triplet)**: at `g' = 0` the lowest gap in `q = 0` and in `q = +-1` agree to `1e-6` relative (SU(2)_R exact) and the multiplet has `R^2 = 2`; MET iff both; MISS otherwise.

**W1b (the photon combination is unscreened, the orthogonal one is).** `g = g' = 1`, `v = 4`, `L = 6`, `q = 0`, probes on `s1 = 1`, `s2 = 1 + r`, `r = 1..4`. (i) pure photon charge `Q = 1` (`t = y = 1/2`): the energy step `E(r+1) - E(r)` equals `e^2 Q^2/2 = 1/4` within `10 %` for `r = 1, 2, 3`, no step below `0.9` of the first; (ii) pure Z charge (`t = 1, y = -1`, `Q = 0`): the harmonic probe energy saturates, and the staked statement is that the last step `E(4) - E(3)` is at most `0.25` of the first step `E(2) - E(1)` and that each `E(r)` agrees with the harmonic probe energy to `10 %` of `E(4)`. MET iff both (i) and (ii); one outside is MISS for that combination. In 1+1 a massless photon has no propagating mode; this is its analogue: a linear potential of slope `e^2 Q^2/2`, against a Yukawa-screened one for the massive combination.

**W2 (rho = 1: the neutral gap is the charged gap over cos theta).** `g = 1`, `v = 4`, `L = 6`, `jmax = 1`; `Delta_V(g, 0)` from W1 and `Delta_Z(g, g')` the lowest gap in `q = 0` at `g' in {0.5, 1, 1.5}`. Reading `rho_meas = Delta_Z / Delta_V`; prediction `1/cos(theta) = sqrt(1 + (g'/g)^2) = 1.1180, 1.4142, 1.8028` (at `g' = 1.5` the `Z` sits near the `2 m_W` pair threshold: reported, graded only if V2 holds there). MET iff `|rho_meas / sqrt(1+(g'/g)^2) - 1| <= 0.06` at `g' = 0.5` and `1`; MISS otherwise. The charged-member reading at `g' != 0`: `Delta(q = +-1) - Delta_0` is reported with the `U(1)_em` flux energy it carries (a charged boson in 1+1 is joined to the wall by a unit electric field); not staked.

**W3 (the chiral coupling: the fermion gap is the Yukawa coupling times the amplitude).** `L = 4`, `jmax = 1`, `s_f = 1`, `g = g' = 1`, `v = 4`, `y0 = y v/sqrt(2)` at `y0 in {0.25, 0.5, 1.0}`. `Delta_f = E_0(N_f = 3) - E_0(N_f = 2)` (and `E_0(N_f = 1) - E_0(N_f = 2)`, equal by particle-hole at `Phi` unitary). Prediction `Delta_f = y0` (for a unitary `Phi` the one-site fermion block `[[0, y0 Phi],[y0 Phi^dag, 0]]` has eigenvalues `+-y0` for every `Phi`; the rotor's non-adiabatic mixing is the correction). MET iff `|Delta_f / y0 - 1| <= 0.10` at all three, `Delta_f / y0` varying by at most `0.05` across them, and `Delta_f = 0` to `1e-9` at `y0 = 0`. MISS otherwise. The ratio of the fermion gap to the vector gap at the same `v`: `Delta_f / Delta_V = sqrt(2) y / g` is reported (`y = y0 sqrt(2)/v`).

## 4. Plants

- **P1 symmetric phase (hopping off):** `kappa = 0` (the rotors decouple; the doublet takes no expectation value) with the kinetic coefficient and `g, g'` of the W1/W2 cell `v = 4`. Must show no weak signature: `|Delta_V / (g v/2) - 1| >= 0.20` at `g' = 0`, and `|rho_meas / sqrt(1+(g'/g)^2) - 1| >= 0.10` at `g' = 1`. FIRES iff both.
- **P2 custodial limit (`g' = 0`):** the charged-member and neutral-member gaps are one number: `|Delta(q=+-1) - Delta(q=0)| / Delta(q=0) <= 1e-6`, i.e. `rho = 1` exactly with no boson mass difference. Must hold; and at `g' = 1` the same two must differ by `>= 0.05` relative (the `U(1)` flux), FIRES iff both.
- **P3 gauge-invariance of the reversal term:** the Yukawa coupling commutes with the total `G^a` and `Y` (`||[G^3_tot + ..., H_Y] psi|| / ||psi|| <= 1e-12`, same for `G^1`, `G^2`, `Y`) while a bare mass `y0 Sum_a psi_{L,a}^dag psi_{R,a}` (no `Phi`) does not (`>= 1e-2`). FIRES iff both.
- **P4 doublet frozen:** the W1 cell `v = 4`, `g = 1`, `g' = 0` with the rotor kinetic coefficient raised from `2/v^2` to `20` (every rotor held at `j = 0`, no doublet fluctuation to carry the boson). FIRES iff `Delta_V >= 5` (the gap is then the rotor level, not `g v/2 = 2`).

Each plant must fire for the instrument to be trusted; a silent plant voids the stake it guards.

## 5. Expectations typed before the data (not stakes)

`b = Delta_V/(g v/2)` a few percent above 1 at `L = 6` (the lowest open-chain mode carries `c^2 k^2 / 2 m^2`, `~ 3 %`); `a` within `3 %` at `v = 6`, the widest at `v = 3`. The photon step flat at `0.25` to a few percent, the Z-probe energy saturating by `r = 3`. `Delta_f / y0` in `0.97 - 1.00`. The `R^3 = +-1` charged readings at `g' = 1` above `Delta_V` by the flux energy `e^2/2 ~ 0.25` per link of wall distance.

## Amendment, before any run (2026-11-30)

Sign convention of the right generator, fixed before any arm ran. In the basis `|j m m'>` the state concentrated at `Phi = 1` carries `L^3 = m` and the same `m' = m`, so the generator of right multiplication `Phi -> Phi V^dagger` is `-m'`, not `+m'`. In section 1, `R^3_m` therefore means `-m'/2`: the hypercharge of the doublet's component `Phi_{ab}` is `-b`, so the vacuum components `Phi_{aa}` are neutral under `Q = T^3 + Y` (the unbroken U(1)_em), `L^3 ~ p`, `R^3 ~ -p` in the harmonic limit, as section 2 states. The fermion's hypercharge follows from invariance of `H_Y`: `T = +Sum_b b n_{R,b}` (the stake's `T = -Sum_b b n_{R,b}` was written for `R^3 = +m'`). Nothing else changes: the Hamiltonian, sectors (`q = +-1` is the same pair), probes, stakes, bars and plants are as written above; `Phi` is unchanged.

## Amendment 2, before any run (2026-11-30): sizes, cells and bars, after the truncation instrument test

What was learned from the instrument test (not an arm: `exact_gap_tracks_harmonic_at_large_v`, a three-site chain at `v = 10`, `jmax = 1`, returned a first gap of 22.9 against a harmonic 5.1). A rotor truncated at `j <= 1` cannot hold a localised doublet: the zero-point width of `eps` is `<eps^2> = 1/(2 I omega) = 4/(g v^3)` per component (`omega ~ g v/2`, `I = v^2/4`), and a wavepacket of angular width `w` needs `j ~ 1/w`. So `v = 4, 6` with `jmax = 1` and `L = 6` (section 3) are not cells this instrument can resolve; the harmonic regime is reached by raising `jmax`, not `v`. The stake's own budget ("anharmonic correction `~ <eps^2>`") then sets the bars at the cells that can be resolved. Nothing here was read off an arm.

Replacement of sizes, cells and bars (everything else in sections 1, 2, 4 and the amendment above stands):

- Sizes: `L = 4` with `jmax = 3/2, 2, 5/2` (30, 55, 91 states per site; at most `1.4 M` states in the sector) and `L = 5` with `jmax = 3/2` (`~ 1.1 M`). The sparse pieces store their values through a table, so a sector of `~ 1 M` states costs under 0.5 GB.
- `eps2(g, v) = 4/(g v^3)`, the harmonic zero-point `<eps^2>`. Every bar below is `max(base, eps2)`.
- **V1** (truncation): `L = 4`, `v = 3`, `g = 1`, `g' = 0`, `q = 0`: `jmax = 5/2` against `2` first gap within `2 %` (and `2` against `3/2` reported). **V2** (box): `Delta/harmonic_gap` at `(L, jmax) = (4, 3/2)` and `(5, 3/2)` same cell differ by at most `0.04`. Failing V1 or V2: UNRESOLVED (reported, not graded).
- **W1**: `g' = 0`, `q = 0`, `L = 4`, `jmax = 2`, cells `(v, g) in {(2.5,1), (3,1), (3.5,1), (3,0.75), (3,1.5)}`. MET iff `|Delta_V/harmonic_gap - 1| <= max(0.08, eps2)` in all five cells and the scaling holds: at `v = 3`, `Delta_V/(g v/2)` varies by at most `0.15` over `g in {0.75, 1, 1.5}`, and at `g = 1` over `v in {2.5, 3, 3.5}` by at most `0.15`. **W1a**: as written, with sectors `q = 0, +-1, +-2` at `(v, g) = (3, 1)`: the first excitation is found at the same energy in `q = 0` and `q = +-1` (`1e-6` relative) and the lowest level of `q = +-2` is higher (the multiplet is `R = 1`).
- **W1b**: `g = g' = 1`, `v = 3`, `L = 5`, `jmax = 3/2`, probes `s1 = 1`, `s2 = 1 + r`, `r = 1..3`, with `E(0) = 0`. (i) photon charge `(t, y) = (1/2, 1/2)`: the three steps `E(r) - E(r-1)` within `max(0.10, eps2)` of `e^2 Q^2/2 = 1/4`; (ii) Z charge `(1, -1)`: the steps for `r = 2, 3` each at most `0.2` of `1/4`, and each `E(r)` within `max(0.10, eps2)` of the harmonic probe energy. (The earlier "last step at most `0.25` of the first" is replaced: the Z-probe is saturated by `r = 1` at these masses, so its first step is no yardstick.)
- **W2**: `g = 1`, `v = 3`, `L = 4`, `jmax = 2`, `g' in {0.5, 1}` (`1.5` reported), the ratio's bar `0.10` (the anharmonic shifts of the two gaps are the same sign and partly cancel).
- **W3**: `L = 4`, `jmax = 3/2`, `s_f = 1`, `v = 3`, `g = g' = 1`, `y0 in {0.25, 0.5, 1}`, bars as written.
- **Plants** at the W1/W2 cell `(v, g) = (3, 1)`, `L = 4`, `jmax = 2`; thresholds as written.

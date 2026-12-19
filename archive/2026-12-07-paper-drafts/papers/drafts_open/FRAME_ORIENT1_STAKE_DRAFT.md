# FRAME-ORIENT-1 — the lattice's orientation and rest frame, read from the walk's own dispersion

Status: FROZEN 2026-12-06, after the adversarial review (`open2/orient_review/FRAME_ORIENT1_REVIEW.md`,
verdict "freeze after fixes"); findings F1 to F14 are applied as written. Committed alone, before
any GPU run. Nothing below has been run on the GPU. The series in section 1 was derived and checked
in exact and 60-digit arithmetic while drafting and re-derived independently by the review (scratch
scripts, not the instrument); the instrument that the gates read is Rust, in the engine.

## 0. The question in one paragraph

If the walk's cubic lattice is a physical frame, light (and anything else that moves on it) goes a
little slower at high energy, by an amount that depends on direction relative to the lattice's
three axes. So the lattice has an orientation (three angles, a point of SO(3)) and a rest frame,
and both leave fingerprints: arrival-time spreads of high-energy gamma rays that depend on where
the source sits in the lattice's axes, and, in an Earth-fixed lab, a signal that repeats at up to
four times per sidereal day as the Earth turns the lab through the lattice. This stake computes
the walk's numbers for those fingerprints exactly, checks them on the GPU, and lays them against
the published bounds, with one branch per line.

## 1. The walk's dispersion beyond the light cone (the carrier)

**The walk.** `U(k) = A B C B A`, the palindrome of one-direction half-steps; `cos ω = c1 c2 c3`,
`cj = cos kj` (paper 1, `offset_walk.tex`; `lean/CIRISHolon/OffsetWalk.lean`;
`engine/crates/holon-closure/src/walk3.rs`, `frame_matrix`). Units: k in radians per cell, ω in
radians per frame, speed of light 1 cell per frame. Write `k = r n`, `|n| = 1`, and

    S = n1² n2² + n1² n3² + n2² n3²   (0 on an axis, 1/4 on a face diagonal, 1/3 on the body diagonal)
    T = n1² n2² n3²                   (0 on an axis and a face diagonal, 1/27 on the body diagonal)

**Result (exact series).**

    ω(r n) = r − (S/6) r³ + (−S²/72 − S/90 + T/15) r⁵
               + (−S³/432 + S²/420 + S·T/90 − S/945 + T/210) r⁷ + O(r⁹)

The r³ term is paper 1's eq. (omega) at d = 0 (already on the record); r⁵ and r⁷ are new here.
Checked while drafting: at 200 random directions, r = 0.05, 60 digits, `|ω − series| / r⁹ ≤ 4.0e-5`;
at the body diagonal of the 32-grid's first mode (`k = (2π/32)(1,1,1)`) the group speed from the
series to r⁷ is 0.98053915 against the closed form 0.98053921 (the record's 0.9805). The review
re-derived a3, a5, a7 from `log cos ω = Σ log cos(r nj)` with zero residual.

**No linear-in-E term, and no odd order at all.** `cos ω` depends on each kj only through cos kj,
so it is even in each kj, a function of r² along every ray, and `ω = r · h(r²)` with h analytic: the
relative corrections come in E², E⁴, E⁶, ... only. So n = 1 (the linear, CPT-odd LIV class) is absent
identically, at every order. The reason is that evenness; for the offset family d ≠ 0 the first
correction is `2d k1k2k3/|k|`, relative order E, odd (record). **The leading order is quadratic,
n = 2.**

**Exactly light-like on the axes.** On an axis `c2 = c3 = 1`, `cos ω = cos k1`, `ω = |k|` to all
orders: no dispersion at all along the lattice axes. The slowest light is on the body diagonal.
Luminal on the axes, subluminal elsewhere (the CJWW bound, `OffsetWalk.speed_bound`).

**Phase and group deficits.** Phase deficit `1 − ω/r = (S/6) r²`. Group velocity `v = ∇ω`, of
length `|v| = 1 + 3 a3 r² + O(r⁴)` (the transverse part enters only at r⁴), so the group deficit is
three times the phase deficit at this order:

    1 − |v| = (S(n)/2) (E/E_cell)²,   E_cell = ħc/ℓ_cell.

Equivalently `ω² = r² − (S/3) r⁴ + O(r⁶)`.

**Cubic harmonics (exact).** With the orthogonal cubic invariants on the sphere
(mean over the sphere written ⟨·⟩; ⟨S⟩ = 1/5, ⟨T⟩ = 1/105):

    u0 = 1                                   (ℓ = 0)
    u4 = S − 1/5                             (ℓ = 4;  ⟨u4²⟩ = 4/525;  u4 = −(1/2)(n1⁴ + n2⁴ + n3⁴ − 3/5))
    u6 = (231 T − 21 S + 2)/231              (ℓ = 6;  ⟨u6²⟩ = 32/693693)
    u8 = (65 S² − 52 T − 18 S + 1)/65        (ℓ = 8;  ⟨u8²⟩ = 64/2370225)

(Gram–Schmidt of the cubic invariants S^a T^b in order of degree, with exact sphere moments; the
review checked each uℓ is harmonic of degree ℓ.)

    a3 = −S/6 = −1/30 · u0 − 1/6 · u4                                   ℓ = 0, 4 only
    a5 = −17/7560 u0 − 17/1716 u4 + 1/18 u6 − 1/72 u8                   ℓ = 0, 4, 6, 8
    a7 = −113/2162160 u0 + 283/1050192 u4 + 2659/290700 u6 + 179/95760 u8 + (ℓ = 10, 12 parts)

So **the E² correction is an isotropic part plus a pure ℓ = 4 cubic harmonic, nothing else**; ℓ = 6
and ℓ = 8 first appear at E⁴. No ℓ = 2 at any order (the cubic group has no ℓ = 2 invariant).
Rotation-invariant powers (mean square over the sphere per ℓ): a3: ℓ0 1/900, ℓ4 1/4725;
a5: ℓ0 289/57153600, ℓ4 289/386486100, ℓ6 8/56189133, ℓ8 1/191988225.

**In the SME's photon notation** (Kostelecký–Mewes nonbirefringent vacuum coefficients, as quoted
in Kislat–Krawczynski arXiv:1505.02669 eqs. 2–3): `E ≃ (1 − ς⁰) p`, phase deficit
`1 − ω/p = ς⁰ = Σ_jm p^(d−4) Y_jm(n̂) c^(d)_(I)jm`, n̂ toward the source; the group deficit is
(d − 3) times this. Even j, so the sign of n̂ is moot in the lattice frame. With the lattice axes as
the coordinate axes, from the phase deficit (S/6)(pℓ_cell)²:

    c^(6)_(I)00 = (√π/15) ℓ_cell²
    c^(6)_(I)40 = −(√π/45) ℓ_cell²,   c^(6)_(I)4,±4 = −(√70 √π/630) ℓ_cell² = √(5/14) c^(6)_(I)40,
    all other j, m zero (exact projection)
    Σ_m |c^(6)_(I)4m|² = (4π/4725) ℓ_cell⁴    (orientation-independent)

At ℓ_cell = ℓ_P: c00 = 7.93e-40 GeV⁻², |c4| = 3.46e-40 GeV⁻². A rotation R of the lattice mixes the
nine c4m by the Wigner matrix D⁴(R) and leaves c00 and |c4| fixed. The Kislat–Krawczynski delay
formula as fetched shows no (d − 3) factor; their convention is to be reconciled from the paper
body before any of their bounds is converted to the walk.

**Mass.** This stake uses the massless three-axis walk only. The record's massive walk is the
one-dimensional coin walk (`walk.rs`, `COIN_A = 0.9`); a massive three-axis walk is not on the
record and is not used here. A four-component candidate examined while drafting is moved to a
separate note, to be its own campaign (with a credit check against the four-component Dirac walks
in the literature).

## 2. What is assumed or identified (said plainly)

- **I1 (identification).** The cell is the Planck length, `ℓ_cell = ℓ_P = 1.616e-35 m`,
  `E_cell = E_Pl = 1.221e19 GeV` (the ladder starts at the Planck cell). Every observable is also
  given as a function of ℓ_cell, so the stake does not stand or fall on I1.
- **I2 (identification).** Photons propagate with the walk's dispersion. The walk is a
  two-component Weyl walk; the photon is spin 1. The record's "photon is the walk at a = 1" is the
  one-dimensional walk. The photon's coefficient may differ from the walk's by an O(1) factor
  (e.g. a photon built from pairs of Weyl walks at k/2, as in the quantum-cellular-automaton photon
  of Bisio, D'Ariano and Perinotti, arXiv:1601.04832, would give a quarter of the walk's r³
  coefficient if `ω_γ(k) = 2ω_W(k/2)`); every photon number scales as that factor. The record needs
  its own three-axis photon before any photon line is read as more than a scale estimate. The
  5e7 margin of line (a) is unaffected by an O(1) factor.
- **I3 (assumption).** Universality: every species carries the same lattice dispersion, so the
  same S(n) for all. Under I3, flavour oscillations are blind to the leading term (section 3b).
- **I4 (identification).** The lattice's rest frame is the CMB frame
  (β = 1.23e-3 toward galactic (l, b) = (264°, 48°)).
- **I5 (assumption).** Labs moving relative to the lattice relate their (ω, k) to the lattice's
  by a Lorentz transformation (the SME's concordant-frame assumption).
- **I6 (assumption).** The cell is a fixed physical length over the source's light-travel time (the
  Jacob–Piran delay integral assumes a fixed physical E_QG; a comoving cell would change the
  integrand by an O(z) factor, z = 0.151 for GRB 221009A, and no verdict).
- The lattice orientation R is a free point of SO(3); nothing in the record fixes it. Every
  excluded fraction F is with respect to Haar measure on SO(3).

Tags per line: L2 (a): I1, I2, I6. L3 (b, photons and matter): I1, I2, I3, I5. L4 (b, neutrino
oscillations): I3. L5 (c): I1, I2, I4, I5. L6 (d): I1, I2, I3, I4, I5, I6. L7 (e): I1, I3.

## 3. The observables, each with the walk's number before any comparison

### (a) Time of flight, gamma rays (n = 2)

Convention (Jacob–Piran, used by Fermi-LAT, MAGIC, H.E.S.S., LHAASO): `1 − v = s (n+1)/2 (E/E_QG,n)^n`,
s = +1 subluminal; equivalently `E² = p² (1 − s (E/E_QG)²)`. The walk's `ω² = r² − (S/3) r⁴` gives,
for a source seen along lattice direction n,

    E_QG,2(n) = E_cell · √(3 / S(n))

- Body diagonal (worst orientation for a given source): `E_QG,2 = 3 E_cell = 3.66e19 GeV` (I1).
- Face diagonal: `2√3 E_cell = 4.23e19 GeV`. Axis: infinite (no dispersion).
- Sign: subluminal (s = +1) off the axes.

Published n = 2 bounds (95 % CL; all are bounds on an isotropic E_QG,2, read here as bounds on the
walk's direction value at the source's direction):

| source | instrument | E_QG,2 bound | reference |
|---|---|---|---|
| GRB 221009A | LHAASO | > 6e-8 E_Pl (≈ 7.3e11 GeV); sign split not in the abstract | LHAASO Collab., arXiv:2402.06009 (PRL 133, 071501, 2024) |
| GRB 221009A (reanalysis of the LHAASO data) | — | > 5.8e-8 E_Pl subluminal, 4.6e-8 superluminal (**adopted subluminal bound**) | Piran & Ofengeim, arXiv:2308.03031 (PRD 109, L081501, 2024; journal reference to confirm) |
| GRB 090510 alone | Fermi-LAT | > 1.3e11 GeV subluminal, no intrinsic-lag correction | Vasileiou et al., PRD 87, 122001 (2013), arXiv:1305.3463 |
| Mrk 501 flare (2014) | H.E.S.S. | > 8.5e10 GeV subluminal, 7.3e10 superluminal | H.E.S.S. Collab., ApJ 870, 93 (2019) |
| GRB 190114C | MAGIC | > 6.3e10 GeV subluminal, 5.6e10 superluminal | MAGIC Collab., PRL 125, 021301 (2020), arXiv:2001.09728 |
| 25 AGN plus 9 earlier constraints, all 25 d = 6 anisotropic c^(6)_(I)jm | Fermi-LAT | per-coefficient bounds, Table 4 (to be read verbatim; convention per section 1) | Kislat & Krawczynski, PRD 92, 045016 (2015), arXiv:1505.02669 |

The walk against the adopted subluminal bound: the walk's worst-direction E_QG,2 is 3 E_Pl, the
bound is 5.8e-8 E_Pl. The walk is **5.2e7 times above** the bound in energy scale, 2.7e15 in the
coefficient (with LHAASO's unsplit 6e-8: 5.0e7). Equivalently, time of flight bounds the cell
length: `ℓ_cell < √(3/S) ℓ_P (E_Pl/E_bound)`, which at the body diagonal and the adopted bound is
`ℓ_cell < 5.2e7 ℓ_P = 8.4e-28 m` (8.1e-28 m with 6e-8).

Orientation dependence: for one source at sky direction m, the excluded orientations are those R
with `S(Rᵀm) > s* = 3 (E_cell / E_bound)²`. Under Haar measure on SO(3), Rᵀm is uniform on the
sphere, and the excluded fraction is `P(S > s*)` over a uniform direction, the same for every m.
Under I1, s* = 3 (1/5.8e-8)² = 8.9e14, far above S's maximum 1/3: fraction 0. The Kislat–Krawczynski
coefficients are the right handle for the joint, orientation-resolved reading, because they are
already per (j, m).

### (b) Sidereal harmonics in an Earth-fixed experiment

Signal shape. Let the effect along direction n in the lattice be `f(n) = Σ_ℓm f_ℓm Y_ℓm(n)` (for the
walk at E²: ℓ = 0 and the cubic ℓ = 4 above; at E⁴ also ℓ = 6, 8). In the Sun-centred celestial
frame (Z the Earth's spin axis) the lattice is rotated by R, so the coefficients are
`g_ℓ = D^ℓ(R) f_ℓ`. An Earth-fixed beam (or cavity axis, or spin axis) b̂ has fixed declination δ_b
and right ascension `α_0 + ω_sid T`, so

    f(Rᵀ b̂(T)) = Σ_ℓ Σ_m g_ℓm N_ℓm P_ℓ^m(sin δ_b) e^(i m (α_0 + ω_sid T))

The harmonic m ω_sid draws only on the m-th celestial component of each ℓ. For ℓ = 4:
`0ω ∝ (35u⁴ − 30u² + 3)`, `1ω ∝ u(7u² − 3) c`, `2ω ∝ (7u² − 1) c²`, `3ω ∝ u c³`, `4ω ∝ c⁴`, with
`u = sin δ_b`, `c = cos δ_b`, and for a lab at latitude χ, beam zenith θ and azimuth A (from north),
`sin δ_b = cos θ sin χ + sin θ cos χ cos A`. In words: a beam along the Earth's axis sees no sidereal
modulation (only the m = 0 constant); a beam in the equatorial plane sees no 1ω or 3ω; the 4ω line
goes as cos⁴ δ_b. An ℓ = 2 term (the plant) stops at 2ω; a pure cube has no ℓ = 2, so any 2ω the
cube makes comes from its ℓ = 4 part alone, with the fixed ratio to the 4ω line set by D⁴(R). 4ω
is the cube's own signature: no ℓ ≤ 3 term can produce it.

The walk's size, as the group deficit `(S/2)(E/E_Pl)²` at S = 1/3 (the largest value):

- Optical cavities, E ≈ 1 eV: 1.1e-57.
- Neutrino beams, E ≈ 1–10 GeV: 1.1e-39 to 1.1e-37.
- Atomic clocks / comagnetometers, nucleon Fermi momentum ≈ 0.25 GeV: ≈ 7e-41.

These are the walk's numbers; they are not compared with the bounds below, because those bounds
are on other coefficients (next paragraph).

What the listed lab searches can see. The walk has, in the lattice frame, only j = 0 and j = 4
nonbirefringent vacuum d = 6 coefficients, no j = 2 and no odd j; in matter, only rank 0 and rank 4.
The cavity searches bound j = 2 "camouflage" d = 6 coefficients (Parker et al.) or parity-odd d = 6,
8 combinations (arXiv:1310.1952, 1508.02490); the clock searches bound rank-2 coefficients. They are
structurally blind to the walk's terms. No lab bound on even-j nonbirefringent vacuum c^(6) with
j = 4, or on rank-4 nonrelativistic matter coefficients, is in hand. So L3 reads NOT READ.

Under I3 the oscillation experiments are blind to the leading term for a reason stronger than size:
the term is the same for every flavour and cancels in every phase difference.

Published sidereal searches, the harmonics they fitted, and the j or rank they fitted (a first
list; to be extended from the SME Data Tables, Kostelecký & Russell, arXiv:0801.0287, current
edition; rows marked "to confirm" are not load-bearing, since L4 is NOT READ by I3 regardless):

| search | sector | harmonics fitted | j or rank fitted |
|---|---|---|---|
| LSND (PRD 72, 076004, 2005) | ν oscillation | ≤ 2ω (minimal SME form) | minimal SME (a, c), flavour-dependent |
| MINOS ND (PRL 101, 151601, 2008, arXiv:0802.3785); FD (PRL 105, 151601, 2010) | ν oscillation | 1ω, 2ω | minimal SME, flavour-dependent |
| MiniBooNE (PLB 718, 1303, 2013, arXiv:1109.3480) | ν oscillation | ≤ 2ω | minimal SME, flavour-dependent |
| Double Chooz (PRD 86, 112009, 2012) | ν̄ disappearance | ≤ 2ω (to confirm) | minimal SME, flavour-dependent |
| T2K ND (PRD 95, 111101, 2017, arXiv:1703.01361) | ν_μ disappearance | ≤ 2ω | minimal SME, flavour-dependent |
| Daya Bay (PRD 98, 092013, 2018) | ν̄ disappearance | ≤ 2ω (to confirm) | minimal SME, flavour-dependent |
| IceCube (PRD 82, 112003, 2010) | atmospheric ν | ≤ 2ω (to confirm) | minimal SME, flavour-dependent |
| Super-Kamiokande (PRD 91, 052003, 2015) | atmospheric ν | mostly isotropic (to confirm) | flavour-dependent |
| Parker, Mewes, Stanwix, Tobar (PRL 106, 180401, 2011, arXiv:1102.0081) | photon, microwave cavity | rotation at 2× turntable, sidereal sidebands | j = 2 camouflage d = 6 (c_220, c_221, c_222), d = 8 |
| Michimura et al. (arXiv:1310.1952) | photon, optical ring | 0 ≤ m′ ≤ 3 | parity-odd d = 6, 8 |
| Parker et al. (arXiv:1508.02490) | photon, asymmetric ring | 1ω, 2ω, 3ω | parity-odd d = 6, 8 |
| Clock / Hughes–Drever (Pruttivarasin et al., Nature 517, 592, 2015; Sanner et al., Nature 567, 204, 2019; Dreissen et al., Nat. Commun. 13, 7314, 2022) | electron | ≤ 2ω | rank 2 |
| Long & Kostelecký (PRD 91, 092003, 2015) | short-range gravity | up to 4ω | gravity sector, not the walk's |

Found so far: no search fitted 4ω outside short-range gravity. Atomic-spectroscopy proposals (e.g.
arXiv:2503.06306, H₂⁺) predict up to 4ω for nonminimal coefficients, unconstrained.

### (c) Rest-frame terms

If the lattice rest frame is the CMB frame (I4, an identification), a lab moving at β relative to
the lattice sees the lattice dispersion Doppler-shifted and aberrated. At first order in β, for a
photon of lab energy E travelling along n̂:

    1 − v_lab = (S(n_L)/2) (E ℓ_cell)² (1 + 4 β·n̂) + O(β²),   n_L = n̂ + β − (β·n̂) n̂

(one factor (1 + 2β·n̂) from boosting a speed deficit, one from E_L² with E_L = E(1 + β·n̂); checked
by the review two ways, and gated by plant P3 against an exact transformation of (ω, k)). So the CMB
dipole multiplies an already-unobservable term by a dipole of relative size 4β = 4.9e-3, adding odd
ℓ (ℓ = 1, 3, 5) at relative order β. Once odd ℓ enter, the sign of n̂ matters: when (c) is expressed
in c_jm, n̂ is the SME's direction toward the source. Earth's orbit (30 km/s, no identification
needed, β = 1.0e-4) gives an annual modulation of relative size 4e-4; Earth's spin (0.46 cos χ km/s)
a 1ω_sid term of relative size ≤ 6e-6. All carry the overall factor `(E/E_Pl)²`.

### (d) The joint claim: one orientation for every sector

The walk says all sectors see one R. A sector constrains R only if, at the cell size used, some
orientations are excluded and some are not. Per sector, the instrument computes the excluded SO(3)
fraction F_sector(ℓ_cell) (Haar measure), and the joint fraction F_joint(ℓ_cell) of orientations
excluded by at least one of (a), (b), (c), on a grid of ℓ_cell from ℓ_P to 1e10 ℓ_P. Line (e) is not
included. Under I1 (ℓ_cell = ℓ_P):

| sector | walk's number vs bound | F at ℓ_P |
|---|---|---|
| (a) gamma TOF | 3 E_Pl vs 5.8e-8 E_Pl | 0 |
| (b) lab sidereal, photons and matter | no bound on the walk's j = 0, 4 in hand | not read |
| (b) ν oscillation | cancels under I3 | not read, by construction |
| (c) rest frame | (a) times ≤ 5e-3 | 0 |
| joint over (a), (b), (c) | | 0 |

The ℓ_cell at which each sector starts to read the orientation (F rises above 0) is the useful
number: for (a), `ℓ* = 3 E_Pl/E_bound · ℓ_P = 5.2e7 ℓ_P` (adopted bound). Above ℓ* the single-source
fraction is P(S > s*) and the Kislat–Krawczynski table resolves orientations.

### (e) Kinematic thresholds at ultra-high energy — not read here; the next campaign

Kinematic thresholds compare the quadratic term with mass terms, not with 1: at E = 1e11 GeV,
`E⁴/E_Pl² ≈ 7e5 GeV²` against `m_p² ≈ 1 GeV²`. In the convention `E² = p² + m² + η p⁴/M_Pl²`
(M_Pl = 1.22e19 GeV, not reduced), the massless walk's `ω² = r² − (S/3) r⁴` gives, under I1 and I3,

    η(n) = −S(n)/3,   0 ≤ |η| ≤ 1/9   (1/9 on the body diagonal).

Maccione, Taylor, Mattingly and Liberati (arXiv:0902.1756, JCAP 2009) bound the dimension-6 proton
coefficient at `|η_p| ≲ 1e-6` from the Auger spectrum in general, and even inside the narrow excepted
region where η_p and η_π are both negative and nearly equal, `|η_p| < 1e-3`. The walk's |η| is below
1e-3 only where S < 3e-3, that is within about 0.055 rad of an axis: six caps, about 0.45 % of
directions. If the proton's η is built from its partons (η_p ≈ η Σ xᵢ⁴, about 1/27 of η for three
valence quarks against about 1/8 for the pion's two), η_p and η_π are no longer nearly equal and the
1e-6 bound applies. Either way, at ℓ_P this sector is expected to exclude most of the walk's
direction values: **expected EXCLUDED or CONSTRAINED**. It is not read in this stake because the
composite proton and the signed allowed (η_p, η_π) region (to be read from the paper's figure, not
its abstract) are not in hand. It is the only line that can turn red at ℓ_P, and it is named as the
next campaign, with its own stake to come.

## 4. Branches — exactly one per line

| line | identifications | branches | expected (written before the run) | settled by |
|---|---|---|---|---|
| L1 series vs GPU (G1) | — | MATCH / MISMATCH | MATCH | the run |
| L2 (a) gamma TOF, orientation | I1, I2, I6 | EXCLUDED-ALL / CONSTRAINED (F) / UNCONSTRAINED / NOT READ | UNCONSTRAINED (F = 0 at ℓ_P; ℓ* = 5.2e7 ℓ_P) | arithmetic; the run supplies ℓ* and F(ℓ_cell) |
| L3 (b) lab sidereal, photons and matter | I1, I2, I3, I5 | EXCLUDED-ALL / CONSTRAINED (F) / UNCONSTRAINED / NOT READ | NOT READ (listed searches blind to j = 0, 4 and rank 4) | the table of searches |
| L4 (b) neutrino oscillation sidereal | I3 | EXCLUDED-ALL / CONSTRAINED (F) / UNCONSTRAINED / NOT READ | NOT READ, stated by construction (cancels under I3) | construction |
| L5 (c) rest frame | I1, I2, I4, I5 | EXCLUDED-ALL / CONSTRAINED (F) / UNCONSTRAINED / NOT READ | UNCONSTRAINED | arithmetic |
| L6 (d) joint over (a), (b), (c); (e) not included | I1–I6 | EXCLUDED-ALL / CONSTRAINED (F) / UNCONSTRAINED / NOT READ | UNCONSTRAINED (F_joint = 0) | arithmetic; the run supplies F_joint(ℓ_cell) |
| L7 (e) UHECR thresholds | I1, I3 | NOT READ in this stake | NOT READ here; expected outcome when read: EXCLUDED or CONSTRAINED | the next campaign |

Definitions: EXCLUDED-ALL, every orientation excluded at ℓ_cell = ℓ_P; CONSTRAINED (F), a fraction
0 < F < 1 excluded at ℓ_P; UNCONSTRAINED, F = 0 at ℓ_P with the bound and walk number both
computed; NOT READ, the sector cannot see the walk's term under the stated identifications, or
its bound is not in hand. Each line also reports ℓ* where it exists. F is under Haar measure.

Said plainly: L2, L5 and L6 at ℓ_P are settled by the hand numbers with a margin of about 5e7, and
L3, L4 by what the searches and I3 can see; the GPU gates cannot move any of them. The run's content
is G1 to G3, the plants, the ℓ* values and the curves F(ℓ_cell).

## 5. Gates (the instrument must pass these before any line is read)

- **G1, series against numerics.** ω from the eigenphase of the frame matrix (`frame_matrix`, not
  the closed form), on the GPU in f64, as `ω = atan2(s, c)` with `s` the norm of the traceless part
  (no cancellation near ω = 0). 2^20 directions (spherical Fibonacci) × radii
  r ∈ {1/64, 1/32, 1/16, 1/8}; fit `(ω − r)/r³ = a3 + a5 r² + a7 r⁴`. Bar:
  `max_n |a3_fit − (−S/6)| ≤ 1e-9`, `max_n |a5_fit − a5| ≤ 1e-5`. A Rust CPU referee recomputes
  4096 of the directions and must agree with the GPU to 1e-13 in ω.
- **G2, isotropy limit.** `max_n |ω/r − 1|` scales as r² (ratio between successive radii
  4.00 ± 0.02), with the bound `≤ r²/18 · (1 + 1e-3)` at r = 1/64; on the three axes
  `|ω − r| ≤ 1e-15`.
- **G3, harmonic projection.** On a Gauss–Legendre (64) × uniform (128) product grid, exact to
  degree 127: the a3 field projects to ℓ0 = −1/30, ℓ4 = −1/6 on u4 to 1e-9; ℓ = 2 power
  ≤ 1e-20 (zero up to rounding); ℓ = 6, 8 power from a3 ≤ 1e-18.
- **G4, plants.**
  - P1, synthetic ℓ = 2: add `ε r³ P2(n·ẑ')` with ε = 1e-3 and ẑ' drawn from seed 20261206. The
    pipeline must recover ε to 1e-6 relative and ẑ' to 1e-4 rad; its sidereal synthesis must put
    power only at 0, 1, 2 ω (3ω, 4ω ≤ 1e-12 of the 2ω line), while the pure cube's sidereal
    synthesis at the same R and δ_b shows 3ω and 4ω at the predicted amplitudes to 1e-9 relative.
  - P2, the record's offset walk d = 0.05: fit `(ω − r)/r² = b2 + b3 r + b4 r² + b5 r³` on G1's radii;
    `b2/(n1 n2 n3)` must recover 2d = 0.1 to 1e-6 relative; at d = 0, `|b2| ≤ 1e-11` over all
    directions (10⁹ below the planted signal).
  - P3, rest frame: the instrument's exact (ω, k) transformation at β = 1e-3 must agree with the
    first-order formula of section 3c to O(β²) (residual / β² bounded as β halves).
- Kill: any gate failing stops the reading; the lines read NOT READ and the failure is the result.

## 6. Instrument

Rust, in the engine: a new module beside `walk3` (`holon-closure`) for the CPU referee, the series
and the harmonic projection; the device kernel in `holon-gpu` (cudarc, nvcc → PTX, the existing
lane). No Python analysis. Every GPU job:

    ~/.local/bin/grace-sched run --owner holon --kind "FRAME-ORIENT-1 gpu <step>" --peak <GB> \
      --priority low --wait 86400 --timeout 259200 -- <cmd>

never concurrently with a job whose kind starts with "LOCK-ENTROPY" or "ARRAY-DRIVE" (checked
with `grace-sched status` before submitting). Disk floor 30 GB.

## 7. Credits

The band and speed bound: Cedzich, Joye, Werner and Werner (arXiv:2408.02108). The palindromic
order: Fillion-Gourdeau, MacLean and Laflamme (PRA 95, 042343, 2017). The symmetric splitting:
Strang. The r³ term: paper 1. The SME spherical-coefficient formalism: Kostelecký and Mewes
(PRD 80, 015020, 2009); anisotropic d = 6 photon bounds: Kislat and Krawczynski. The n = 2
convention: Jacob and Piran. UHECR dimension-6 bounds: Maccione, Taylor, Mattingly and Liberati.
A photon from Weyl walks: Bisio, D'Ariano and Perinotti.

## 8. Owed, outside this stake

1. Line (e) as its own campaign: the composite proton, the signed (η_p, η_π) region from the
   figure of arXiv:0902.1756, the walk's η = −S/3 over directions.
2. A three-axis photon on the record (I2), before any photon line is read as more than a scale
   estimate.
3. The massive three-axis walk, as its own campaign (moved out of this stake).
4. Read verbatim: Kislat–Krawczynski Table 4 and their (d − 3) convention; confirm the Piran–Ofengeim
   journal reference; extend the sidereal table from the Data Tables.

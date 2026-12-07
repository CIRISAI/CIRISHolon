# UHECR-1 — the walk's quadratic dispersion against ultra-high-energy cosmic-ray kinematics (STAKE DRAFT, not frozen)

Status: DRAFT 2026-12-06. Line (e) of FRAME-ORIENT-1 (`conformance/omega/FRAME_ORIENT1_STAKE.md`, frozen
20536d4f), opened as its own campaign. Gets an adversarial review, then is frozen alone before any
run. The numbers below are hand arithmetic and a scratch Monte Carlo of direction fractions (4e6
uniform directions); the instrument is Rust, in the engine, after the freeze.

**Disclosed as already seen.** Before any run, while drafting, the walk's photon coefficient was
computed against Auger's photon-sector bound: at the direction mean it exceeds the bound by about
3.4× (line U1). U1's expected branch is therefore written knowing that number; it is a computed
comparison, not a blind stake. The hadron numbers of U2 (×67 against Maccione et al.'s edge) were
likewise computed while drafting.

**The parton correction, with its source.** The review of FRAME-ORIENT-1 (F2) wrote the composite
coefficient as `η Σ x_i⁴`. The sum that enters the hadron's `E²` is `Σ x_i³`: a parton carrying
`x_i p` has `E_i ≈ x_i p + η (x_i p)³/2` (from `E² = p² + η p⁴`, M_Pl = 1), so the sum over partons is
`p + η p³ Σ x_i³ / 2`, i.e. `η_h = η Σ x_i³`. Source: this stake's own derivation (I7b), consistent
with the parton treatment of Gagnon and Moore (hep-ph/0404196) and the review of Mattingly
(gr-qc/0502097), whose notation is to be checked against it at review; gated by K6.

## 0. The question in one paragraph

At the energies of the highest cosmic rays the walk's quadratic correction stops being tiny where it
matters. A reaction threshold compares it with masses, not with 1: at p = 1e20 eV a Planck-cell
correction `p⁴/E_Pl²` is about 7e4 GeV², while the masses that set the thresholds are about 1 GeV²
(photopion) or 1e-6 GeV² (pair production). So if protons, pions, photons and electrons carry the
walk's dispersion, the GZK and pair-production thresholds move by enormous factors, and published
cosmic-ray analyses either exclude that or do not. This stake computes the walk's coefficients per
species, maps them exactly onto the conventions of those analyses, and reads each against them,
with one branch per line. It also says what the frame would need in order to survive.

## 1. The walk's number per species (the carrier)

From FRAME-ORIENT-1 section 1 (massless walk, exact): `ω² = r² − (S(n)/3) r⁴ + O(r⁶)`,
`S = n1²n2² + n1²n3² + n2²n3² ∈ [0, 1/3]`, mean 1/5 over directions. Under I1 (cell = Planck length)
and I3 (every elementary species carries the same lattice dispersion), a particle of momentum p
moving along lattice direction n has

    E² = p² + m² + η(n) p⁴ / M_Pl²,    η(n) = −S(n)/3 ∈ [−1/9, 0]      (M_Pl = 1.2209e19 GeV, not reduced)

In the Auger convention `E² − p² = m² + δ_2 E⁴` (their eq. 2.2):

    δ_2(n) = −(S(n)/3) / E_Pl² = −S(n) · 2.236e-57 eV⁻²;
    body diagonal −7.45e-58 eV⁻², direction mean −4.47e-58 eV⁻², axes 0.

Sign: negative in every direction off the axes (subluminal). The leading mass-dependent term
(`−m²r²/3` in the struck four-component candidate) is not used; nothing below depends on it.

Fractions of directions (uniform on the sphere, scratch Monte Carlo, the instrument recomputes):
`P(S < 3e-3) = 0.46 %`, `P(S < 0.0447) = 7.1 %`, `P(S < 0.081) = 13.5 %`.

**No decays, no vacuum Cherenkov.** Under I3 the dispersion is the same concave function for every
species at high momentum (`ω(p) = p − (S/6)p³ℓ²` along a ray, plus masses). For massless or
ultra-relativistic collinear products a concave, subadditive dispersion forbids spontaneous emission
(`a → a + γ`) and decay of a massless particle into massless ones. So the strong one-sided bounds from
vacuum Cherenkov radiation and photon decay, which need a superluminal species, do not touch the walk.
(To be gated by the instrument; section 5.)

## 2. Identifications and assumptions (said plainly)

- **I1 (identification).** Cell = Planck length; everything is also given as a function of ℓ_cell,
  with `η ∝ (ℓ_cell/ℓ_P)²`.
- **I2 (identification).** Photons carry the walk's dispersion, up to an O(1) factor κ_γ (FRAME-ORIENT-1
  I2; a photon from Weyl-walk pairs at k/2 would give κ_γ = 1/4). The photon line reports κ_γ = 1
  and the κ_γ at which the branch would flip.
- **I3 (assumption).** Universality for elementary species (quarks, gluons, electrons, photons up to
  κ_γ).
- **I7 (two readings, both reported).** How a hadron inherits the dispersion:
  - **I7a, elementary hadrons:** the proton and the pion each carry η(n) itself (the Maccione et al.
    treatment: hadrons as particles with their own dispersion). Then `η_p = η_π = −S/3`, exactly on
    the diagonal of their (η_p, η_π) plane.
  - **I7b, partons:** a hadron's coefficient is the momentum-fraction sum over partons. A parton
    carrying x_i p has `E_i ≈ x_i p + m_i²/(2x_i p) + η x_i³ p³/2`, so the hadron's
    `η_h = η Σ_i ⟨x_i³⟩ ≡ η M3_h` (the parton approach of Gagnon and Moore, hep-ph/0404196, and the
    review of Mattingly, gr-qc/0502097; the stake's own derivation, gated as K6). The third moments
    are owed from a published PDF set at the relevant scale (valence-only: M3_p = 3·(1/3)³ = 1/9,
    M3_π = 2·(1/2)³ = 1/4, upper bounds; sea and gluons lower them). A nucleus of mass number A: `δ_A = δ_p / A²` per nucleus at fixed total energy (the
    Auger relation `δ_p = A^n δ_A` at n = 2).
- **I8 (scenario of the published bound).** Each bound is read only inside the composition and
  source scenario its authors assumed (pure protons for Maccione et al.; "a subdominant proton
  component up to 1e20 eV" for Auger's photon-sector bound). That scenario is named on the line.
- Orientation. UHECR and cosmogenic photons arrive from the whole sky, so these lines read the cell
  size and the coupling, not the orientation. A direction-dependent GZK threshold is itself a new
  observable (line U6).

## 3. The lines, each with the walk's number before any comparison

### U1. Photon sector: cosmogenic photons (Auger, subluminal δ_γ)

Bound: `δ_γ,2 > −1e-58 eV⁻²`, "in the case of a subdominant proton component up to 1e20 eV"
(Pierre Auger Collaboration, JCAP 01 (2022) 023, arXiv:2112.06773, abstract and section 5.3; the
paper treats LIV in photons only). Walk (κ_γ = 1): `δ_γ,2 = −S · 2.236e-57 eV⁻²`; at the direction
mean −4.47e-58, at the body diagonal −7.45e-58. Passes only where S < 0.0447 (7.1 % of directions).

Under I3 the electrons also carry η, which the Auger photon-only analysis did not. For
`γ_UHE + γ_bg → e⁺e⁻` near threshold (each lepton carrying about p/2) the pair's effective mass² carries `Σ_i η (x_i p)⁴ / x_i = η p⁴ Σ x_i³ = η p⁴/4`, so the net shift of
the threshold is `1 − 1/4 = 3/4` of the photon-only shift (at threshold, head-on:
`ε = m_e²/p + (3/16)|δ| p³` against `m_e²/p + (1/4)|δ| p³` photon-only). The instrument computes it
exactly (section 5); the read uses the photon-only bound scaled by that factor.

Read at the direction mean (ruling fixed here: the bound is on the sky-integrated photon flux).
Expected: walk exceeds the bound by about 4.47 × 3/4 ≈ 3.4 at κ_γ = 1. Survives if κ_γ ≲ 0.30 or
ℓ_cell ≲ 0.55 ℓ_P.

### U2. Hadron sector, elementary hadrons (I7a), pure protons (Maccione et al.)

Bound (99 % CL, pure proton composition; Maccione, Taylor, Mattingly and Liberati, JCAP 2009,
arXiv:0902.1756, eq. 22): `−1e-3 ≲ η_p ≲ 1e-6`; for η_p < 0, `η_π ≲ 1e-6`; magnitudes above 1e-6
only in a narrow region with η_p and η_π both negative and nearly equal, where `η_p ≳ −1e-3` ("robust",
their footnote). Walk (I7a): `η_p = η_π = −S/3`, on that diagonal. Passes only where S < 3e-3
(0.46 % of directions; within about 0.055 rad of an axis).

Expected: EXCLUDED at ℓ_P (direction mean |η| = 1/15 = 0.067, 67 × the edge). Survives if
ℓ_cell ≲ 0.12 ℓ_P (direction mean) or 0.095 ℓ_P (body diagonal). Scenario caveat: Auger's own
composition fits put heavier nuclei at the highest energies; the pure-proton scenario is the
authors', and the line is read inside it only.

### U3. Hadron sector, partons (I7b), pure protons

Same bound; walk `η_p = −(S/3) M3_p`, `η_π = −(S/3) M3_π`, M3 the summed third moments (owed; ≤ 1/9
and ≤ 1/4 from valence alone). The walk's point is then off the diagonal; where it lands relative to
the signed allowed region must be read from the paper's figure, not from eq. 22 alone. Expected:
not computable before M3 is in hand; if M3_p ≲ 1.5e-2 at the direction mean the proton coefficient
is inside the 1e-3 edge, and the read turns on the pion's position in the figure.

### U4. Hadron sector, mixed composition (Auger)

The Auger hadron bound (`δ_had,2 < 1e-57 eV⁻²`, 5σ) is for **positive** coefficients only ("We
consider only positive LIV coefficients (δ_had > 0)"; negative ones give "less significant changes").
The walk's δ_had is negative. No published bound on negative δ_had,2 under a fitted mixed composition
is in hand (He and Ma, arXiv:2503.03124, report bilateral proton constraints; to be read). Expected:
NOT READ unless the review finds one; a propagation of a mixed composition with the walk's δ
is a campaign of its own.

### U5. Decays and vacuum Cherenkov

Under I3 forbidden for the walk (section 1). Expected: UNCONSTRAINED (no bound applies).

### U6. A new observable: a cubic pattern in the arrival directions above the cutoff

If any GZK-type threshold applies (photopion with I7b, or pair production), its shift depends on
S(n) of the direction of propagation, so the flux above the suppression would carry an ℓ = 4 cubic
pattern in arrival direction, at the lattice's orientation. Stated as the walk's prediction; no
read in this stake (Auger and Telescope Array publish dipole and quadrupole amplitudes, not ℓ = 4
cubic fits; to be listed).

## 4. Branches — exactly one per line

| line | identifications | branches | expected (written before the run) |
|---|---|---|---|
| U1 photons, Auger, subdominant protons to 1e20 eV | I1, I2 (κ_γ = 1), I3, I8 | EXCLUDED / SURVIVES / NOT READ | EXCLUDED (×3.4 at the direction mean) |
| U2 elementary hadrons, pure protons | I1, I3, I7a, I8 | EXCLUDED / SURVIVES / NOT READ | EXCLUDED (×67 at the direction mean) |
| U3 partons, pure protons | I1, I3, I7b, I8 | EXCLUDED / SURVIVES / NOT READ | NOT READ until M3 is in hand |
| U4 mixed composition | I1, I3 | EXCLUDED / SURVIVES / NOT READ | NOT READ (no negative-δ bound in hand) |
| U5 decays, Cherenkov | I3 | EXCLUDED / UNCONSTRAINED | UNCONSTRAINED |
| U6 cubic arrival pattern | — | stated, not read | stated |

Each line also reports the survival conditions: the largest ℓ_cell/ℓ_P, and (U1) the largest κ_γ,
at which the walk passes at the direction mean and at the body diagonal.

What the frame would need in order to survive U1 and U2 together, as the stake reads them: a cell
below about 0.1 ℓ_P, or hadrons that do not carry the elementary η (I7b with small M3) together with
a photon coefficient κ_γ ≲ 0.30 or a cell below 0.55 ℓ_P, or a composition at the highest energies
outside both published scenarios (which removes the bound, not the effect).

## 5. Gates and plants (the instrument)

Rust, in the engine (a kinematics module beside `frame_orient` in `holon-closure`), no Python.

- **K1, Lorentz-invariant thresholds.** At η = 0 the solver reproduces the textbook thresholds
  `E_th = m_π(2m_p + m_π)/(4ε)` (photopion on a head-on photon of energy ε) and `E_th = m_e²/ε`
  (`γγ → e⁺e⁻`) to 1e-12 relative.
- **K2, photon-only plant.** With LIV in the photon only, the solver reproduces the closed-form
  threshold of Jacobson, Liberati and Mattingly for `γγ → e⁺e⁻` with an n = 2 term, to 1e-9 relative
  (reference and formula to be fixed at freeze).
- **K3, the 3/4 factor.** With universal η, the shift of the pair threshold relative to the
  photon-only shift tends to 3/4 at small shift, with the exact value reported across the range
  `|η| p⁴/M_Pl² ∈ [1e-3, 1e3] m_e²`.
- **K4, no decay.** For universal η < 0, `min over splits [E(p_1) + E(p − p_1)] − E(p) ≥ 0` for
  `p → p + γ` and `γ → e⁺e⁻` over 1e6 sampled configurations up to p = 1e21 eV; a planted η > 0
  makes it negative (vacuum Cherenkov allowed), so the check can fail.
- **K6, the parton sum.** A bound state of partons with fixed momentum fractions x_i, each with
  η, has `E(p) − sqrt(p² + M²)` equal to `η M3 p³/2` to 1e-9 relative at p ≫ M, for three
  sampled fraction sets.
- **K5, direction fractions.** `P(S < s)` on 2^20 Fibonacci directions agrees with the exact
  one-dimensional integral to 1e-4 at s ∈ {3e-3, 0.0447, 0.081}.

Kill: any gate failing stops the reading; the lines read NOT READ.

## 6. Credits

Bounds: Pierre Auger Collaboration (arXiv:2112.06773); Maccione, Taylor, Mattingly and Liberati
(arXiv:0902.1756). Parton approach: Gagnon and Moore (hep-ph/0404196); review, Mattingly
(gr-qc/0502097). Threshold kinematics with LIV: Jacobson, Liberati and Mattingly. The walk's
coefficient: FRAME-ORIENT-1.

## 7. Open questions for the review

1. Is the direction mean the right reading of a sky-integrated bound (U1), or should the instrument
   average the flux effect (nonlinear in δ) over directions?
2. U1's scenario: is a "subdominant proton component up to 1e20 eV" consistent with Auger's own
   composition fits? If not, U1 should read NOT READ.
3. I7b: which PDF set and scale fix M3 (the review's F2 wrote Σx⁴; the sum that enters `E²` is Σx³, derived in I7b); does the parton sum also apply to the pion in the final
   state of photopion production?
4. Read He and Ma (arXiv:2503.03124) and any later negative-δ hadron bound; extend U4.
5. U6: is any published UHECR anisotropy fit sensitive to an ℓ = 4 cubic pattern?

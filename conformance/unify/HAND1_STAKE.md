# HAND-1: light's own price on the beat, on the footing of the electron's

FROZEN 2026-12-09 after one adversarial review by a fresh reader, its fixes applied in one pass. The draft as
reviewed and the review are `hand1_prefreeze/STAKE_DRAFT_as_reviewed.md` and `hand1_prefreeze/REVIEW.md`; the
review found 6 blockers and 9 further faults, each answered in section 8. No code for this stake exists and no
integral of it has been taken on a staked list. Campaigns 44 and 133, the first owed edge of `STEELMAN.md`
("the hand"). Records will be `conformance/unify/hand1_runs/`. `LORENTZ1_STAKE.md`, `LORENTZ3_STAKE.md` and
`LORENTZ3C_STAKE.md` with amendments 1 to 4 and `LORENTZ3C_ROUTE_R.md` are used by reference where named.

## 0. The spine and the record, read first

- `StraightLine.step2_three_frames_one_beat`, `StraightLine.beat_axes_alike`: on the beat the three directions are
  alike.
- `ForcedThree.kick_proportional_is_turn`: a contact turns the walk exactly when its kick is proportional to the
  thing's own mode. The hand is the contact that does this at the size the electron's speed needs.
- `LORENTZ3C_ROUTE_R.md`: on the beat, with light in its first band, the one-loop electron's speed sits below one
  cell a frame by `delta_f = X_F` per unit of `e^2`, the same on the three axes to `6e-9`, with no regulator in it:
  `X_F = 0.0205139`, converged over 6 resolutions. It is read at the equal-invariant readout point `(3, 1.8, 0.8)`
  and holds the origin's constant `1 / (24 pi^2) = 0.0042217`; the band part alone is `X_B = 0.0247356`.
  `LORENTZ3D_PROGRESS.md`: the partners add `0.0103789` at the second resolution, of the same sign.
- `LORENTZ1_RESULTS.md`, theorem T1: on the single frame the static polarisation vanishes identically, because
  `U(k + pi e_3) = -U(k)`. Light's own speed is not changed there.
- `LORENTZ3_STAKE.md`, section 3: T1 "does not carry over, because the beat has no such shift symmetry", with
  light's price on the beat to be reported from a piece R2. **No value of it is on the record**: LORENTZ-3 gave no
  reading on the cycled beat (campaign 108), and the function R2 names, `polarization_l`, was never written.
- What is measured is a difference: `c_e - c_gamma = delta_gamma - delta_f` (`LORENTZ1_STAKE.md`), each a deficit
  from one cell a frame. The supported bounds on it run from `1.2e-11` (colliders) to `3e-20` (astrophysics)
  (`LORENTZ1_RESULTS.md`). The electron's deficit on the beat is read. Light's is not.

**What has been seen before this freeze:** the records above, and the reviewer's coarse checks, all off the staked
lists' staked reads: exact sums over a grid of modes on `triple_list()`, on `control_list()` (8 points a side, `q = 0.785`), on a
list of two frames and on a screw-symmetric list the reviewer built. No value of `Z_E`, `Z_B` or `delta_gamma`
exists on `beat_list()` or `beat_rev_list()`, in any run, scratch or note.

## 1. The question

**On the beat, is light's own one-loop deficit `delta_gamma` free of the regulator, and is it the electron's `X_F`?**
If it is, the electron and light have one one-loop deficit on the beat at the record's readout. If it is zero, as
on the single frame, the band price stands whole and the hand is not in this loop.

## 2. Definitions

- **Lists.** `beat_list()` (the staked list), `beat_rev_list()` (a certificate, G-H6), `triple_list()` (G-H1,
  G-H1b) and `control_list()` (plant P-H1) of `lorentz3.rs`. `N_f = frame_count(list) = 3`.
- **Vacuum.** The lower band of the list's own matrix filled, as `LORENTZ3_STAKE.md` section 1; `LORENTZ3_FILL` is
  unset, the same vacuum `X_F` was read in.
- **The link field.** A static `A_a` of momentum `q e_j` on every sub-step along `a`: first order
  `vertex_spatial_l`, second order `contact_pair_l`, which holds the pairs across frames.
- **The scalar field.** Static, on every frame's time link, as in the electron's loop (`LORENTZ3C_AMEND1.md`). First
  order: `sum_m vertex_phi_frame(list, m, q, k)`. Second order: `sum_m (-U_list(k))` plus, for every pair of frame
  slots `i < i'` and each sign `sg = +-1`, `-1` times the list product with `k + sg q` on the entries between the
  two slots. The referee gains `phi_static_vertex_l` and `phi_static_d2_l`. The one-phase-a-beat vertex
  `vertex_phi_l` is not used: it is a different coupling of light from the one `X_F` was read with.
- **`E2[field, q e_j]`.** The second-order shift of the filled band's quasi-energy over one beat, per unit of `e^2`
  and per cell: `LORENTZ1_STAKE.md`'s `E^(2)` with the list's matrix, band, vertices and second-order terms.
- **`Z_E^(j)(q) = -E2[phi, q e_j] / (N_f q^2)`, `Z_B^(c)(q) = +E2[A_a, q e_j] / (N_f q^2)`**, `{a, j, c}` the three
  axes. The division by `N_f` turns a shift per beat into a shift per frame.
- **`Delta(q; j, a) = Z_E^(a) - Z_B^(c)`**, read at the 6 points `q = 0.4, 0.2, 0.1, 0.05, 0.025, 0.0125` and fitted by
  `D0 + D2 q^2 + D2l q^2 ln q + L ln(1 / q)` on all 6 points and on the smallest 5. **`delta_gamma(j; a) = D0 / 2`**
  from the 6-point fit (`LORENTZ1_STAKE.md` section 4).
- **The two polarisations.** For light along `j`: `delta_plus,j` with `a = j + 1` and `delta_minus,j` with
  `a = j + 2`, axes counted cyclically. `delta_plus` and `delta_minus` are their means over the 3 axes, and
  `delta_gamma` is the mean of the two.
- **The instrument's noise.** `N_gamma = 3 max(|D0(T) - D0(T2)|, |D0(6 points) - D0(5 points)|) / 2`, the largest over
  the 6 pairs `(j, a)`, with cubature tolerances `T = 1e-10` and `T2 = 1e-9`, absolute on `E2`.
- **Light and the first band.** At one loop light's response has no internal photon. The first band constrains
  only the external `q`, which lies inside `F` on the axes (`q <= 0.4 < pi / 3`).
- **The bar.** `b = 2e-5`, `0.1 %` of `X_F`. The readout: light's static read has `Z_E` and `Z_B` at one spacelike
  `q`, the equal-invariant point by construction, which is the point `X_F` is read at.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** Lane L2's hand-written WebAssembly kernel and its native GPU form, given one more integrand, the
list's static response, certified bit for bit against the Rust referee `polarization_l` as `SPEC_L2.md` specifies,
before any staked value is read. Rust is the referee.

- **G-H0, a check, not a gate: symmetries.** At 20 fixed `k` the beat's integrand is compared with itself at
  `k + pi e_a` under the 24 spin rotations and reflections, for each of the 3 axes. If one map makes it odd, STILL is
  a theorem, and the run is its certificate.
- **G-H1, zero by T1.** On `triple_list()`: `|E2| <= 1e-9` for the scalar field and each `A_a` at each of the 6 `q`.
- **G-H1b, the certificate.** At 20 fixed `(k, q)` the second-order shift of the frame's lower-band state on
  `triple_list()` is `3.000000000` times LORENTZ-1's single frame within `1e-9`, for the scalar field and every `A_a`.
- **G-H2, Ward.** On the vertices the kernel exports: `ward_residual_l <= 1e-12` and `ward_residual_frames <= 1e-12`
  at 20 fixed `(k, q)` (seed 1) on `beat_list()`, `beat_rev_list()` and `control_list()`.
- **G-H3, a longitudinal static link is pure gauge up to the mixed hops.** On `beat_list()` and `beat_rev_list()`:
  `|E2[A_a, q e_a]| / (N_f q^2) <= 1e-3 |Z_B^(c)|` at `q = 0.05`, and its ratio between `q = 0.2` and `q = 0.1` lies
  from 3 to 6.
- **C-H4, a check, not a gate: the logarithm.** `L` of the 6-point fit, for each of the 6 pairs `(j, a)`. It decides
  outcome 2.
- **G-H5, resolution.** `N_gamma <= b / 3 = 6.7e-6`.
- **G-H6, the reversed beat.** `delta_gamma(j; a)` on `beat_rev_list()` equals the forward beat's at the same
  `(j, a)` within `2e-6`. For a static field this is an identity, so the reversed beat is a certificate and not a
  second measurement.
- **G-H7, the axes.** Within each polarisation the 3 values over `j` agree within `b / 3`. A cyclic shift of the
  frames is a similarity for a static field, so a failure is a defect of the instrument.

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P-H1:** `control_list()` in place of `triple_list()`. G-H1 must fail (`|E2| > 1e-6`).
- **P-H2:** the second-order terms left out of `E2[A_a]`. G-H3 must fail.
- **P-H3:** 1 vertex insertion dropped in the kernel's integrand. G-H2 must fail (`> 1e-2`).
- **P-H4:** in the forward run only, the field on axis `a` read with the vertices of axis `a + 1`. G-H6 must fail.
- **P-H5:** `delta_plus` on 1 axis moved by `1e-4`. G-H7 must fail.
- **P-H6:** a synthetic `ln(1 / q) / (12 pi^2)` added to `Z_E` only. C-H4 must report outcome 2.
- **P-H7:** the tolerance `T2` set to `1e-4`. G-H5 must fail.
- **P-H8:** the pairs across frames left out of both second-order terms. G-H1b must fail (`> 1e-3` from 3).

## 5. Staked, before the read

- **The logarithms, by amendment 1.** At a node whose speed is not 1 the two responses carry different
  logarithms, so outcome 2 is live. The coefficient of `ln(1 / q)` in `Z_E` and in `Z_B` is derived by hand from the
  36 nodes of `geometry/NODES.md` and committed alone, as amendment 1, before the staked read. The read is not
  taken without it.
- **No value of `D0` is forecast.** The record holds no symmetry that fixes it on the beat; G-H0 looks for one.

## 6. Outcomes: exactly one, taken in this order

1. **NOT READ.** G-H1, G-H1b, G-H2, G-H3, G-H5, G-H6 or G-H7 is red, a plant is not caught, or amendment 1 is not
   on the record.
2. **RUNS.** `|L| / 2 > b / ln(1 / 0.0125) = 4.56e-6` for a pair `(j, a)`: light's deficit depends on the regulator.
   The coefficients are reported against amendment 1.
3. **TWO.** `|delta_plus - delta_minus| > b`: light's two polarisations have two prices. Both are reported.
4. Otherwise the cell `delta_gamma` lies in:

| cell | name | reading |
|---|---|---|
| below `-b` | **AWAY** | light is sped up; the difference grows |
| `-b` to `b` | **STILL** | light is not slowed on the beat; the band price stands whole |
| above `b`, below `X_F - b` | **PART** | light takes a share of the price |
| `X_F - b` to `X_F + b` | **ONE-SPEED** | one one-loop deficit for the electron and light at the record's readout |
| above `X_F + b`, below `X_B - b` | **BETWEEN** | between the price and its band part |
| `X_B - b` to `X_B + b` | **BAND** | light's deficit is the electron's band part, without the origin's constant |
| above `X_B + b` | **OVER** | light is slowed more than the electron's band part |

## 7. What each outcome states, and what none does

- ONE-SPEED is run: the one-loop deficits agree within `b` at the record's readout. The identity behind it, proved
  in Lean, and the two-loop prices are the runs that follow.
- STILL, PART, BETWEEN, BAND, OVER and AWAY each give the size the hand still has to supply, as a number.
- RUNS and TWO say light on the beat does not have one price at one loop.
- The reversed beat gives light the same static response as the forward beat (G-H6), so this read holds no
  separate price for antimatter.
- The comparison is the electron's loop against light's with the electron alone in it. The partners on light's
  side are owed beside `LORENTZ3D`'s `0.0103789`.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

## 8. The review's findings and where each is answered

B1 the scalar coupling (section 2, the scalar field); B2 the factor of 3 (`N_f`); B3 RUNS unreachable (C-H4 is a
check, outcome 1's list); B4 plant P-H1 inert (`control_list()`); B5 the reversed beat's map (G-H6, P-H4); B6 the
bar below the instrument's floor (6 points, the fit, `T`, `T2`, `N_gamma`, G-H5); S1 (G-H1b, P-H8); S2 (G-H3); S3
(G-H2); S4 (G-H7, the cells, P-H5); S5 the readout constant (`X_B`, the cells BETWEEN and BAND, the bar's line);
S6 (P-H6, P-H7); S7 the sentences (sections 0, 1, 3, 7); S8 the two polarisations (outcome 3); S9 (G-H0, amendment
1); N1 to N4 (section 7, section 2, G-H2).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS, M-SPINE-UNREAD, M-LOOP-BLIND,
M-EXTRAPOLATED-HOLE.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is built for this instrument and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: `b` comes from `X_F`, which is on the record, and G-H5 holds the instrument's noise to a
  third of it; no value of `delta_gamma` on the beat exists to set a bar from.
- M-DEVICE-CLASS: every staked value is read on the certified lane, with its kernel and GPU digests in the record.
- M-SPINE-UNREAD: section 0 reads the spine's step 2 and the forced three before the question is put; the run reads
  light's response on the beat, which no theorem of the spine fixes.
- M-LOOP-BLIND: here the word names the order of the expansion. The read is a difference of two responses of one
  vacuum to a field of small momentum, gauge-invariant by G-H2 and G-H3, and it is not one of BRIDGE-1's marginals.
- M-EXTRAPOLATED-HOLE: nothing here is a fitted potential. The one extrapolation is in `q`, a 4-term fit on 6 points
  checked against 5, with its logarithm read by C-H4; where it runs, the outcome is RUNS and no value is taken to
  `q = 0`.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `CIRISHolon.StraightLine.beat_axes_alike`,
`CIRISHolon.ForcedThree.kick_proportional_is_turn`.

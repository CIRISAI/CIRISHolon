# HAND-1: light's own price on the beat, and whether it is the hand

DRAFT 2026-12-09, committed alone before any code for it exists and before any integral of it is taken. It is not
frozen: one adversarial review by a fresh reader is owed first (step 2 of how a campaign runs). Campaigns 44 and 133,
the first owed edge of `STEELMAN.md` ("the hand"). Records will be `conformance/unify/hand1_runs/`.
`LORENTZ1_STAKE.md`, `LORENTZ3_STAKE.md` and `LORENTZ3C_STAKE.md` with amendments 1 to 4 and `LORENTZ3C_ROUTE_R.md`
are used by reference where named. Nothing here edits them.

## 0. The spine and the record, read first

- `StraightLine.step2_three_frames_one_beat`, `StraightLine.beat_axes_alike`: on the beat the three directions are
  alike.
- `ForcedThree.kick_proportional_is_turn`: a contact turns the walk exactly when its kick is proportional to the
  thing's own mode. The hand is the contact that does this at the size the electron's speed needs.
- `LORENTZ3C_ROUTE_R.md`: on the beat, with light in its first band, the one-loop electron's speed sits below one cell
  a frame by one number, the band price, `delta_f = X_F = 0.0205138` per unit of `e^2` at the fourth resolution,
  the same on the three axes to `6e-9`, with no regulator in it. `LORENTZ3D_PROGRESS.md`: the partners add
  `0.0103789` at the second resolution, of the same sign.
- `LORENTZ1_RESULTS.md`, theorem T1: on the single frame light's own speed is not changed at all, because
  `U(k + pi e_3) = -U(k)` makes the static polarisation vanish identically.
- `LORENTZ3_STAKE.md`, section 3: "Theorem T1 ... does not carry over, because the beat has no such shift symmetry",
  with light's price on the beat to be reported from a piece R2. **No value of it is on the record**: LORENTZ-3 gave
  no reading on the cycled beat (campaign 108), and the function R2 names, `polarization_l`, was never written.
- What is measured is a difference. The electron's and light's limiting speeds agree to about `1e-15`. The record's
  own definition is `c_e - c_gamma = delta_gamma - delta_f` (`LORENTZ1_STAKE.md`), each a deficit from one cell a
  frame. The electron's deficit on the beat is read. Light's is not.

**What has been seen before this stake:** the records above. No value of light's polarisation, `Z_E`, `Z_B` or
`delta_gamma` exists on `beat_list()`, on `beat_rev_list()` or on `triple_list()`, in any run, scratch or note.

## 1. The question

**On the beat, with light in its first band, is light's own one-loop deficit `delta_gamma` one number, alike on the
three axes and free of the regulator, and is it the electron's `X_F`?** If it is, the electron and light keep one
speed at one loop with nothing added: the hand is light's own answer to the electron's loop, and the turn the
electron needs is the one light takes with it. If it is zero, as on the single frame, the band price stands whole
and the hand is not in this loop.

## 2. Definitions

- **Lists.** `beat_list()`, `beat_rev_list()`, `triple_list()` and `control_list()` of `lorentz3.rs`.
- **Vacuum.** The lower band of the list's matrix filled, as `LORENTZ3_STAKE.md` section 1.
- **Light's response on a list.** `E2[field, q e_j]`: the second-order energy of that vacuum in a static field of
  momentum `q e_j`, the field either the scalar potential `phi` or the link `A_a`, with the list's own vertices
  (`vertex_phi_l`, `vertex_spatial_l`) and its contact terms (`contact_pair_l`), per unit of `e^2`. It is
  `LORENTZ1_STAKE.md`'s `E^(2)` on a list of three frames in place of one.
- **`Z_E^(j)(q) = -E2[phi, q e_j] / q^2`, `Z_B^(c)(q) = +E2[A_a, q e_j] / q^2`**, `{a, j, c}` the three axes.
- **Light's deficit.** `delta_gamma(j; a) = (Z_E^(a) - Z_B^(c)) / 2`, read at `q = 0.4, 0.2, 0.1, 0.05` and taken to
  `q = 0` by the last two (a difference that is finite as `q` goes to zero, `LORENTZ1_STAKE.md` section 3); then
  `delta_gamma,j`, the mean over the two polarisations of light travelling along `j`.
- **Light in its first band.** The photon's reading of `LORENTZ3C_STAKE.md` (photon W, the list's band read every
  frame, `s(l) > 0`). The polarisation's loop runs over the electron's zone; the photon's band enters through the
  field momenta read, all of which lie in `F` (`q <= 0.4` against the fold's `1.066`).
- **The difference.** `D_j = delta_gamma,j - X_F` on each axis, with `X_F = 0.0205138` (route R, fourth resolution),
  and `kappa_j = 4 pi^2 D_j`.

## 3. Instrument and gates (a red gate means no staked read is taken)

**Kernel tier.** Lane L2's hand-written WebAssembly kernel and its native GPU form, given one more integrand, the
list's static polarisation, certified bit for bit against a Rust referee `polarization_l` before any staked value is
read (`SPEC_L2.md`'s certification, outcome (g)). Rust is the referee.

- **G-H1, the certificate (EXACT to the quadrature's tolerance).** On `triple_list()`, three equal frames, the
  polarisation is the single frame's: `|E2| <= 1e-9` for `phi` and for each `A_a` at each of the 4 values of `q`
  (theorem T1). This is the gate the equal-frames run gives.
- **G-H2, Ward.** `ward_residual_l <= 1e-12` at 20 random `(k, q)` on each of the 3 lists.
- **G-H3, a uniform link is pure gauge.** On each list `|E2[A_a, q]| / q^2` at `q = 0.05` with `q` along `e_a` is
  below `1e-3` of `|Z_B|` at the same `q`, and falls by 4 or more between `q = 0.2` and `q = 0.1`.
- **G-H4, the same logarithm.** The coefficient of `ln(1 / q)` in `Z_E` and in `Z_B`, fitted over `q` from `0.05` to
  `0.2`, agree to `5 %` of the single node's `1 / (12 pi^2)`, on each of the 3 axes. If they do not, their difference
  runs and `delta_gamma` is not one number: outcome 2 below.
- **G-H5, resolution.** `delta_gamma,j` at cubature tolerances `1e-6` and `1e-7` agree within `2e-6` on each of the
  3 axes.
- **G-H6, the mirror.** `delta_gamma,j` on `beat_rev_list()` equals the forward beat's with two axes exchanged,
  within `2e-6` (the image amendment 4 of LORENTZ-3C read for the electron).

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P-H1:** the middle sub-step of one frame of `triple_list()` halved. G-H1 must fail (`|E2| > 1e-6`).
- **P-H2:** the contact terms left out of `E2[A_a]`. G-H3 must fail.
- **P-H3:** one vertex insertion dropped. G-H2 must fail (`> 1e-2`, as LORENTZ-1's P1).
- **P-H4:** the field on axis `a` read with the vertices of axis `a + 1`. G-H6 must fail.
- **P-H5:** a synthetic `delta_gamma,j = X_F` on two axes and `1.01 X_F` on the third. The outcome must read
  UNLIKE, not ONE-SPEED.

## 5. Staked, before the run

No value is forecast: the record holds no symmetry that fixes `delta_gamma` on the beat, in either direction. The
edges below are set from the instrument. `b = 2e-5` is ten times G-H5's resolution and is `0.1 %` of `X_F`.

## 6. Outcomes: exactly one, taken in this order

1. **NOT READ.** A gate of section 3 is red or a plant is not caught.
2. **RUNS.** G-H4 fails: `Z_E` and `Z_B` carry different logarithms, so light's deficit depends on the regulator.
   The coefficient is reported.
3. **UNLIKE.** The three `delta_gamma,j` differ from their mean by more than `b`. Light's price on the beat is not
   one number.
4. **ONE-SPEED.** `|delta_gamma,j - X_F| <= b` on each of the 3 axes. The electron and light keep one speed at one
   loop on the beat to `0.1 %` of the band price, with nothing added.
5. **STILL.** `|delta_gamma,j| <= b` on each of the 3 axes. Light is not slowed on the beat either; the band price
   stands whole.
6. **PART.** `delta_gamma,j` lies above `b` and below `X_F - b` on each of the 3 axes. Light takes a share of the
   price; the share is reported.
7. **OVER.** `delta_gamma,j` is above `X_F + b` on each of the 3 axes. Light is slowed more than the electron.
8. **AWAY.** `delta_gamma,j` is below `-b` on each of the 3 axes. Light is sped up, and the difference grows.
9. **MIXED.** None of the above; the three values are reported.

## 7. What each outcome decides, and what none does

- ONE-SPEED puts a derivation behind the hand at one loop for the electron alone, to the instrument's `0.1 %`. The
  measured agreement is `1e-15`, which no integral reaches: the run that follows is the identity that makes the two
  deficits equal, written and proved in Lean, and the partners' and light's two-loop prices.
- STILL, PART, OVER, AWAY and MIXED each give the size the hand still has to supply, as a number.
- RUNS and UNLIKE say light on the beat does not have one price, which sends the question to the photon's reading.
- No outcome here moves a row of the fair table. A row moves by a derivation with its record.
- The partners (`LORENTZ3D`), two loops, and which cut of the beat is ours (campaign 113) stay their own campaigns.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS, M-SPINE-UNREAD, M-LOOP-BLIND,
M-EXTRAPOLATED-HOLE.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is built for this instrument and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: `b` comes from G-H5's resolution and from `X_F`, which is on the record; no value of
  `delta_gamma` on the beat exists to set a bar from.
- M-DEVICE-CLASS: every staked value is read on the certified lane, with its kernel and GPU digests in the record.
- M-SPINE-UNREAD: section 0 reads the spine's step 2 and the forced three before the question is put; the run reads
  light's response on the beat, which no theorem of the spine fixes.
- M-LOOP-BLIND: here the word names the order of the expansion. The read is a difference of two responses of one
  vacuum to a field of small momentum, gauge-invariant by G-H2 and G-H3, and it is not one of BRIDGE-1's marginals.
- M-EXTRAPOLATED-HOLE: nothing here is a fitted potential. The one extrapolation is in `q`, from the last 2 of 4
  values, of a difference whose logarithms G-H4 requires to cancel; where they do not, the outcome is RUNS and no
  value is taken to `q = 0`.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `CIRISHolon.StraightLine.beat_axes_alike`,
`CIRISHolon.ForcedThree.kick_proportional_is_turn`.

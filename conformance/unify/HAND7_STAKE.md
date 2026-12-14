# HAND-7: the compounded keep. Light's price and the electron's on HAND-5's carrier with the beat's mass read as the leak kept hop by hop

DRAFT, restated 2026-12-14 in one pass on the lead's word after `hand7_prefreeze/COMPOUND_KEEP_CHECK.txt` (949526d2,
control 25a22d87), answering the review of the first draft (`hand7_prefreeze/REVIEW.md`, B4 M8 S5 N4) item by item in
section 9. The first draft's carrier (c6288453, the read straddling every frame) is replaced on the lead's word: its eight
corners `(±π/2)^3` are massless at every strength (review B1). Campaigns 44 and 133, the first owed edge of
`STEELMAN.md` ("the hand"). Records will be `conformance/unify/hand7_runs/`. Used by reference where named:
`HAND5_STAKE.md` with amendments 1, 2 and 3, `HAND6_STAKE.md` (frozen at 5a26dd60) with its amendments,
`HAND5_ELECTRON_RESULTS.md`, `engine/kernel/SPEC_HAND5_ELECTRON.md` with its review, amendments 1 and 2 and addendum 1,
`LORENTZ3C_ROUTE_R.md`, `LAMBDA_STAR_PREDICTIONS.md` (a214afbe, `unify/lambda-star`). The carrier's code exists
(`holon_unify::hand5e::{hop_leaks, kb_gamma, once_w}`); the read's code does not.

## 0. The spine and the record, read first

Quoted from the spine, the object this stake reads:

- `CIRISHolon.ReadLeak.colour_leak`: each hop leaks `hopTurn / 3` along colour; `CIRISHolon.ReadLeak.hop_keep`: "the
  kept weight: `cos² θ + s² sin² θ = 1 - (1 - s²) sin² θ`", one hop's read keeps one minus its leak.
  `CIRISHolon.ReadLeak.beat_leak`: "summed over the beat's fifteen sub-steps, the colour-axis leak is `G k / 3`", the
  first order of the product below.
- `CIRISHolon.StraightLine.step2_three_frames_one_beat` (`StraightLine.lean` step 2): "on the beat every axis gets the
  same hops" (`beat_axes_alike`): the multiset of the beat's hop leaks at `T k` is that at `k` with the axes turned, so
  the product below is the same at `k` and `T k`.
- `CIRISHolon.MirrorCarrier`: `carrier U V θ = mix θ * fromBlocks U 0 0 V * mix θ`.

The record that occasions this stake:

- HAND-5 at `λ = 1`, `m = λ G / 3` once a beat: the electron's axis mean `0.0213699295377` with its axes split by
  `7.119e-4` (`HAND5_AMEND3.md`), HAND-6's ladder `IN THE WINDOW (1)`, `λ* ≈ 0.9465`. HAND-5's `m` exceeds `π` on node
  orbits from `λ = π/8`, so its ladder passes seven closings in `(0, π/3)` (HAND-6 section 2).
- COMPOUND_KEEP_CHECK, on the referee's matrices at `λ = 0.6, 0.8, 0.9457, 1`: the carrier of section 2 keeps the turn
  identity (worst `8.95e-16`) and is massive everywhere off the origin (smallest half-gap `0.530, 0.645, 0.714, 0.738`,
  on an axis at `|k| ~ 1`; nodes off the origin `0.759` at `λ = 1`, at `(π/3) e_a`, as `LAMBDA_STAR_PREDICTIONS`
  gives). The other forms checked fail one property: `Γ = -ln (1 - K_b)` keeps both at the four strengths with dips to
  `0.056`; the own-adjoint mirror and every per-hop product fail.
- The control in the same check: HAND-5's own carrier keeps the same turn identity (`1.7e-15`) while its electron's
  axes split by `7.12e-4`. The identity on the matrices does not make the electron's readout alike on three axes;
  G-V7 is a gate of this read, not a check of the instrument (section 3).
- Seen before this text: no value of `delta_f` or `delta_gamma` on this carrier at any `λ > 0`.

## 1. The question

**With the beat's mass read as the leak kept hop by hop, `m = 1 - Π_i (1 - λ p_i)`, at the walk's strength `λ = 1`,
do light's and the electron's one-loop prices agree?**

## 2. Definitions

- **The beat and the mirror.** HAND-5 section 2, unchanged: `U(k)` of `beat_list()`, the mirror `U(k)†` (the same
  charge; not the antiparticle frame), hops `X_s(k) = exp(-i α_s k_{a_s} σ_{a_s})`.
- **The hop's leak.** `p_s(k) = (1 - cos (2 α_s k_{a_s})) / 3` (`colour_leak`), `s` over the beat's fifteen hops.
- **The mass, the compounded keep.** `m(k) = K_b(k) = 1 - Π_s (1 - λ p_s(k))`. At first order in `λ` it is HAND-5's
  `λ G / 3`. `0 <= λ p_s <= 2/3` at `λ <= 1`, so `0 <= K_b < 1`, and `K_b = 0` only where every `p_s = 0`.
- **The carrier.** `W(k) = E(k) · diag(U(k), U(k)†) · E(k)`, `E = mix (m / 2)` (`MirrorCarrier.carrier`), HAND-5's
  with its `m` replaced by `K_b`. In each spin sector `cos Φ = cos ω cos m` (HAND-6 section 2), the half-gap
  `min (Φ, π - Φ)`.
- **The turn (G-V0), a consequence the run checks.** With `R` the spin rotation `R σ_b R† = σ_{b+1}` and
  `(T k)_a = k_{a+1}`: `R W(T k) R† = P W(k) P†`, `P = diag (F, F)`, `F` the beat's time-first frame. `K_b(T k) =
  K_b(k)` (`beat_axes_alike`), `R U(T k) R† = F U F†` (`frame_turn`, `beat_turn`), and `P` commutes with `E`.
- **No closing in `(0, 1]` (the gaps, derived).** A half-gap is zero where `cos ω cos m = ±1`, so only where
  `cos m = ±1`, so only where `K_b ∈ π Z`; with `0 <= K_b < 1` that is `K_b = 0`, every `p_s = 0`. The run computes
  where that holds in the zone (G-V5); the check found the origin alone at four strengths.
- **The partner.** `τ_z W τ_z = τ_x W† τ_x` holds as in HAND-5 (the mirror is `U†`, `m` real): phases pair `±φ`, the
  filled half is two of four.
- **Vacuum.** HAND-5's: the two eigenvectors with phase in `(0, π)`.
- **The fields.** HAND-5 section 2, with these conventions written out: (i) the link dresses each hop by its own axis
  with one convention on every axis (`turnOp_dress`); (ii) the field's momentum `q e_j` and polarisation `a` turn with
  `k`; (iii) the scalar `e^{-i φ}` after each frame, the same sign on both blocks; (iv) each `p_s` is dressed as HAND-5
  dresses that hop's turn, and `K_b`'s vertices are the product's Leibniz rule on them: first order
  `K_1(k + q, k) = Σ_s [Π_{t < s} (1 - λ p_t(k + q))] λ p_{s,1}(k + q, k) [Π_{t > s} (1 - λ p_t(k))]`, which telescopes
  to `K_b(k + q) - K_b(k)` at the bare level (Ward, first order); second order the same rule with the cross terms
  `s < t`. `E`'s vertices from `K_1`, `K_2` exactly as HAND-5's from `m_1`, `m_2`. `E` carries no scalar vertex.
- **The electron's readout.** HAND-5 with amendment 1: `Q = (1 + b τ_z ⊗ 1 + a τ_x ⊗ n·σ) / 2` (the carrier keeps
  HAND-5's spin sector, `m` being a scalar), `c_j` by the 3 by 3 Gram system, `Φ` the phase of `Q`'s particle band as
  HAND-5's rule defines it at every `l`.
- **The electron's read.** `delta_f(λ)`: HAND-5's Route R on this carrier (L2's point set, levels 3 and 4, readout
  `(3, 1.8, 0.8) μ`). By `HAND5_AMEND3.md`, carried here by the same ruling: the read is the axis mean of the three
  axes, the three axes and their spread reported with it. At `λ = 0` it is Route R's, `0.0205139`.
- **Light's read.** `delta_gamma(λ)`: HAND-6 sections 2 and 3 on this carrier (the coefficient of `q^2` at zero
  momentum, the principal value on spheres about the origin with `C_O = -1 / (40 π^2)`, per block).
- **The strength.** `λ = 1` (staked). **The bar** `b = 2e-5`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tiers.** Two forks, each committed as a contract alone before its code and certified bit for bit against its
Rust referee before any read: (i) the electron's, forked from `kernel_h5e.wasm` (`fce15ab3`) onto page 502, with
`m = K_b` and its Leibniz vertices; device layout by the electron's translator (`h5e/gpu`); (ii) light's, forked from
`kernel_h5.wasm` (`3cb5be4c`) onto page 503 with the same `m`; HAND-6's driver on it. Rust is the referee
(`holon_unify::hand7`, generalising `hand5e` and `hand5` in `m` only).

- **G-V0, the turn.** At the 1,000 points of `points_gw8.txt`, `λ = 1`: `|| R W(T k) R† - P W P† ||_max <= 1e-12`.
  (b) At the 20 points of `points_gw3.txt`, `λ = 0.3`: the dressed first- and second-order vertices of the turned
  carrier against `P`'s similarity with its own vertices, below `1e-12`.
- **G-V1, `λ = 0`.** HAND-5's G-W1 and the electron's G-W1 clause with its amendment 2 bar, and
  `|delta_f(0) - 0.0205139| <= b / 3` on the device at level 3 (`K_b = 0` there: the carrier is HAND-5's at `λ = 0`).
- **G-V2, Ward.** HAND-5's G-W3 (first order) and the electron's G7w (second order) on this carrier, below `1e-12` at
  the 20 points of `points_gw3.txt`, `λ = 1`.
- **G-V3, closed form against time domain.** The electron contract's G2 on this carrier, its arithmetic bar as
  amendment 2. The time-domain side is built from the beat's matrices independently of the closed form.
- **G-V4, the origin.** `K_b = O(|k|^2)`; the origin's speed `1` per frame on the 26 directions within `1e-8`; the
  electron's G5 slope `>= -1.5`.
- **G-V5, the gaps, before any integral.** HAND-6's G-Z0 on this carrier with `m = K_b`: the gap's minima off the
  origin (60-point grid and descent on `cos Φ = cos ω cos m`), the strip from the nearest complex zero of
  `1 - cos^2 ω cos^2 m`; smallest half-gap at least `0.05`, else NOT READ. The ridge bound is `max (dist (ω, π Z), K_b)`.
  The check's `0.738` at `λ = 1` reproduced within `1e-3`.
- **G-V6, the partner.** HAND-5's G-W8 at 1,000 fixed `k`, `λ = 1`.
- **G-V7, the axes.** Light: within each polarisation the three values over `j` within `b / 3` (HAND-6's G-Z6), a
  gate. Electron: the three axes and their spread reported with the axis mean (`HAND5_AMEND3.md`); not a bar.
- **G-V8, resolution.** The electron's `|X_4 - X_3| < b / 3`; light's HAND-6 G-Z3 `N_gamma <= b / 3`.
- **G-V9, the device.** Each fork's pins bit for bit on the device; launch shapes equal in bits; L2G7's audit in every
  production run; HAND-5's device plants GP2 (`-fmad=true`) and GP7 (the trap flag) convicted.
- HAND-6's G-ZT, G-Z1 to G-Z8 on light's side, on this carrier, each at its own bar.

## 4. Plants (each nonzero in the sector it acts on)

- **P-V0:** `K_b` computed with one axis's hops left out. G-V0 must fail (above `1e-3`).
- **P-V1:** the mirror block copied (`U` for `U†`). G-V6 must fail (above `1e-3`).
- **P-V2:** one hop's leak vertex left out of `K_1`. G-V2 must fail (above `1e-3`).
- **P-V3:** in the closed form only, `K_b` replaced by `λ G / 3` in `E`'s second-order vertex. G-V3 must fail (above
  `1e-6`).
- **P-V4:** `m = K_b + 1e-3`, nonzero at the origin. G-V4 must fail (the origin's speed off `1` by more than `1e-8`).
- **P-V5:** `m = 3 K_b`, which reaches `π` on the zone. G-V5 must fail (smallest half-gap below `0.05`).
- **P-V7:** light's `delta` on one `j` moved by `1e-4` in the reader. G-V7's light clause must fail.
- **P-V8:** level 3's totals handed to level 4. G-V8 must fail.
- **P-W9a, P-W9b** as the electron's amendment 1, at `λ = 0`, level 3: G-V1's electron clause must fail.
- HAND-6's plants P-Z0 to P-Z9 on light's side, each on this carrier; GP2 and GP7 on each device.

## 5. Staked, before the read

- No value of `delta_gamma` or `delta_f` at `λ > 0` on this carrier is forecast.
- With no closing in `(0, 1]`, the read at `λ = 1` is connected to `λ = 0` without a gap closing on the way.

## 6. Outcomes: exactly one, taken in this order, at `λ = 1`

1. **NOT READ.** A gate is red or a plant is not caught.
2. **RUNS.** HAND-6's outcome 2 on this carrier: a logarithm at the origin, the one massless point (G-V5).
3. **TWO.** `|delta_plus - delta_minus| > b`.
4. **UNRESOLVED.** `|d| <= N_gamma + e_f` and `|d| > b` (HAND-6's resolution rule), `d = delta_gamma - delta_f`.
5. Otherwise:

| cell | name | reading |
|---|---|---|
| `d < -b` | **LIGHT-FASTER** | light's deficit is smaller than the electron's by `|d|` |
| `-b <= d <= b` | **ONE-SPEED** | light and the electron have one one-loop deficit with the compounded keep |
| `d > b` | **LIGHT-SLOWER** | light's deficit is larger than the electron's by `d` |

## 7. What each outcome states, and what is owed beside it

- ONE-SPEED: with the beat's mass read as the leak kept hop by hop, light and the electron have one one-loop price at
  the walk's strength. A hit on the carrier.
- LIGHT-FASTER or LIGHT-SLOWER: the gap as a number.
- RUNS or TWO: the carrier does not give light one price at one loop.
- Owed, as runs of their own: that a read's leak is a mass between a thing and its mirror (R-ONE); the ladder in `λ`
  on this carrier; the form `Γ = -ln (1 - K_b)`; the electron's axes on one readout alike.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

The regime of every number read here: `beat_list()`'s beat with HAND-5's mirror `U†`, the mass `K_b = 1 - Π_s (1 -
λ p_s)` once a beat; `λ = 1`; the electron by Route R at levels 3 and 4 with HAND-5's `Q`, the axis mean; light at zero
momentum on HAND-6's layout.

## 8. Seen when this was written

Section 0's records; COMPOUND_KEEP_CHECK in full; HAND-5's electron at `λ = 0, 0.82, 0.86, 0.90, 0.95, 1` on HAND-5's
carrier; HAND-6's light on HAND-5's carrier as on `hand1/hand6-run`. Nothing on this carrier beyond its matrices.

## 9. The review of the first draft, item by item

- **B1** (corners massless): the carrier is changed. This one has no closing in `(0, 1]` (section 2, derived) and its
  gaps were computed before this text (`0.738` at `λ = 1`); G-V5 computes them again.
- **B2** (the turn does not make the electron alike): accepted, with the control's numbers (section 0). The electron's
  read is the axis mean by `HAND5_AMEND3.md`; G-V7's electron clause reports the spread; section 5 no longer states that
  a red G-V7 is the instrument's fault.
- **B3** (`Q` by block weight red by construction): gone; `Q` is HAND-5's, whose spin sector this carrier keeps.
- **B4** (the mirror): the mirror is HAND-5's `U†`, with HAND-5's text; `antiparticle_frame` is not cited.
- **M1**: conventions (i) to (iv) written in section 2; G-V0(b) added. Light's pointwise integrand under the turn is
  read by G-V7's light gate.
- **M2**: HAND-5's partner identity holds again; G-V6 with P-V1.
- **M3**: G-V5 is HAND-6's G-Z0 with `m = K_b`, whose `cos Φ = cos ω cos m` holds on this carrier pointwise; its own
  plant P-V5.
- **M4**: P-V3 enters the closed form only; the time-domain side is built independently.
- **M5**: the block-weight gate is gone with B3; no P-V6.
- **M6**: P-V4 for G-V4; GP2 and GP7 named for G-V9.
- **M7**: `Q`'s particle band by HAND-5's rule.
- **M8**: RUNS reads the origin, which G-V5 makes the one massless point.
- **S1**: `colour_leak` per hop and `hop_keep` cited; `beat_leak` as the first order.
- **S2**: G-V1 at `λ = 0` is HAND-5's G-W1, whose mirror reference is HAND-5's.
- **S3**: outcome 4, UNRESOLVED, carries HAND-6's margin.
- **S4**: the carrier's code exists; the read's does not.
- **S5**: no frame labelling is used; `F` is the beat's time-first frame.
- **N1 to N4**: of the first carrier; recorded with it in `REVIEW.md`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET, M-LOOP-BLIND, M-VOLUME-SCALE,
M-DEVICE-CLASS, M-BAR-FROM-THE-READ, M-SPINE-UNREAD, M-BARE-CHARGE, M-COND-PROBE

- M-PLANT-OBS, M-PLANT-SECTOR: each plant names its gate and its failing number.
- M-CONTROL-CANNOT-FAIL: G-V0 is a consequence's check and carries P-V0; G-V5 carries P-V5.
- M-BOUND-HYPOTHESIS-UNMET: `cos Φ = cos ω cos m` needs the mirror `U†` and a scalar `m`; both hold here.
- M-LOOP-BLIND: no loop marginal is read; the reads are gauge-checked by G-V2.
- M-VOLUME-SCALE: the electron's point set is L2's continuum rule; light's grid is judged by G-Z3.
- M-DEVICE-CLASS: each device layout is bit for bit with its referee.
- M-BAR-FROM-THE-READ: `b` is HAND-5's; every bar is set before any value of this carrier's read exists.
- M-SPINE-UNREAD: section 0 quotes `colour_leak`, `hop_keep`, `beat_leak`, step 2 and `MirrorCarrier`; the run reads
  the prices, which no theorem fixes.
- M-BARE-CHARGE: "dressed" is LinkRead's word; no bare charge is read.
- M-COND-PROBE: the read is a factor of the carrier `W`, inside the step whose spectrum and vertices the prices are read
  from; no operator is applied to the walk after the step as a probe.

witness: `CIRISHolon.ReadLeak.hop_keep`, `CIRISHolon.ReadLeak.colour_leak`, `CIRISHolon.StraightLine.step2_three_frames_one_beat`,
`CIRISHolon.MirrorCarrier.carrier`

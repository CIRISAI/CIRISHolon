# HAND-5: light's price on the beat with the read's masses on the 35 slow cones

DRAFT, 2026-12-13. Committed alone, before any code. Not frozen: one adversarial review by a fresh reader, its
fixes applied in one pass, then the freeze. Campaigns 44 and 133, the first owed edge of `STEELMAN.md` ("the hand").
Records will be `conformance/unify/hand5_runs/`. `HAND1_STAKE.md` with amendments 1 to 6 and its stage-1 read
(`HAND1_STAGE1_RESULTS.md`) are used by reference where named.

## 0. The spine and the record, read first

- `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `beat_axes_alike`: on the beat the three directions are
  alike.
- `CIRISHolon.ConeCount.all_36`, `zero_counts`: light's whole-zone logarithm is `-1.845477`, all of it from the 35
  cones slower than light, and no count of cones other than none, the origin, the eight corners or both gives zero.
- HAND-1 stage 1 (`HAND1_STAGE1_RESULTS.md`): light's one-loop static response on the beat, massless, runs with the
  regulator, `L = -1.92640` on all six pairs, as derived (outcome RUNS).
- `CIRISHolon.WilsonRead.dirac_sq`, `gap_iff`, `wilson_zero_iff`: a step `[[v·σ, m], [m, -v·σ]]` squares to
  `(|v|^2 + m^2) 1`; with `m = h sum_a (1 - cos k_a)` its gap closes only at the origin.
- `CIRISHolon.ReadLaw.law_is_subs`, `law_zero_iff`: the turning law `G(k)` is the sum over the beat's fifteen hops of
  each hop's turn `1 - cos (w k_a)`, zero only at the origin.
- `CIRISHolon.ReadWidth.record_overlap`, `one_bit_iff`: a read that writes one bit has width zero.
- `CIRISHolon.ReadLeak.colour_leak`, `beat_leak`: a width-zero read along the colour axis after each hop takes
  `(1 - cos (w k_a)) / 3` of the hop, `G(k) / 3` a beat, with nothing set.
- `CIRISHolon.LinkRead.turnOp_dress`, `beat_dress`, `spectrum_kept`: the read's turn is built of the walk's own hops,
  `1 - (T^w + T^-w) / 2`, so a link enters it exactly as it enters the hop, and a longitudinal link moves nothing.
  `spectrum_kept`'s scope is the kept beat's spectrum under a longitudinal link; that the gauge sector stays
  massless with the read on is what gate G-W2 reads, not what the theorem proves.

**What has been seen before this draft:** the records above; HAND-1's stage-1 read in full. No integral of any
four-band beat exists, in any run, scratch or note. The drafter has worked no value of `delta_gamma` with masses.

## 1. The question

**With the read's turn as a mass between a thing and its mirror, at the strength `ReadLeak` gives with nothing set,
does light's one-loop deficit on the beat stop running, and is it the electron's `X_F = 0.0205139`?**

## 2. Definitions

- **The four-band beat `W(k)`.** Two blocks: the thing, the beat of `beat_list()` (`HAND1_STAKE.md`), and its
  mirror, the same list with every hop's turn reversed (`rot(-θ)` for `rot(θ)`; the step `-v·σ` of
  `WilsonRead.dirac`), the same link phases on both. After every hop `s` on axis `a_s` of size `w_s` the read mixes
  the two blocks by `exp(-i μ_s τ_x)`, `τ_x` exchanging the blocks and acting as the identity on spin, with
  **`sin^2 μ_s(k) = K_s(k) = (1 - cos (w_s k_{a_s})) / 3`** (`ReadLeak.colour_leak`). `μ_s` is a function of the
  hop operator, `K_s = (1 - (T^w + T^-w) / 2) / 3`, and is built of hops (`LinkRead.turnOp_dress`).
- **The strength ladder.** `μ_s` at the scale `λ`: `sin^2 μ_s = λ K_s`, read at `λ = 1` (the staked point,
  ReadLeak's), and at `λ = 1/4, 1/16, 1/64` (the masses lighter, the 35 cones' logarithm partly back).
- **Vacuum.** The two lower bands of `W(k)` filled: the bands of `W` come in pairs `±ε` by the block structure; the
  filled half is the negative pair.
- **The fields.** HAND-1's static link `A_a` of momentum `q e_j` and its static scalar, entering every `k`-dependence
  of the step: each hop's phase, and each mixing `μ_s` through its hops. The vertices of `μ_s` follow from the
  vertices of its hop by the divided difference of `arcsin sqrt (λ K)` between `k` and `k + q`.
- **`E2`, `Z_E`, `Z_B`, `Delta`, the fit, `delta_gamma = D0 / 2`, the two polarisations, `N_gamma`, the bar
  `b = 2e-5`**: exactly HAND-1's (section 2), with the four-band beat in place of the two-band one, `N_f = 3`.
- **The readout.** `X_F = 0.0205139`, `X_B = 0.0247356`, at the record's equal-invariant point, as in HAND-1.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** HAND-1's stage-A kernel forked onto pages of its own, given the four-band step and the mixing's
vertices, certified bit for bit against the Rust referee (`holon_unify::lorentz3`, the four-band integrand
`pol_integrand_w`) before any staked value is read. Rust is the referee.

- **G-W1, the massless limit.** At `λ = 0` the four-band integrand equals twice HAND-1's two-band integrand at 20
  fixed `(k, q)` on `beat_list()`, within `1e-12` relative: the mirror block is a second copy and nothing mixes.
- **G-W2, light stays massless.** At every `λ` of the ladder, `|Z_B(q)| q^2 -> 0`: the 6-point fit's constant term in
  `q^2 Z_B` is below `b q_min^2`, `q_min = 0.0125`. A mass for light from the read fails it.
- **G-W3, Ward.** `ward_residual` of the four-band vertices, the mixing's included, below `1e-12` at 20 fixed
  `(k, q)` on `beat_list()` and `beat_rev_list()`.
- **G-W4, a longitudinal static link is pure gauge.** HAND-1's G-H3 on the four-band beat, the ratio between
  `q = 0.2` and `q = 0.1` read where the three axes agree within `0.1` (amendments 5 and 6).
- **G-W5, resolution.** `N_gamma <= b / 3`.
- **G-W6, the reversed beat.** HAND-1's G-H6 on the four-band beat.
- **G-W7, the axes.** HAND-1's G-H7.
- **G-W8, the gap.** At 1,000 fixed `k` (seed 2) away from the origin by at least `0.05`, the four-band quasi-energy
  gap is at least `0.9 x 2 μ_min(k)`, `μ_min(k)` the smallest `μ_s(k)` over the beat: the mass opens every cone.
- **C-W9, a check: the logarithm.** `L` of the 6-point fit at each `λ`. At `λ = 1` it decides outcome 2.

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P-W1:** the mirror block's turns not reversed (the thing copied). G-W8 must fail (the gap stays closed at the
  cones, `< 1e-6`).
- **P-W2:** the mixing applied without its link vertices (the read's turn left undressed). G-W3 must fail (`> 1e-3`).
- **P-W3:** a constant mixing `sin^2 μ = 1/3` at every `k`, zero at no mode. G-W2 must fail (light gains a mass).
- **P-W4:** at `λ = 0`, the mirror block dropped. G-W1 must fail (the ratio `1/2`, not `1`).
- **P-W5:** HAND-1's P-H2 on the four-band beat. G-W4 must fail.
- **P-W6:** a synthetic `ln (1 / q) / (12 pi^2)` added to `Z_E` at `λ = 1`. C-W9 must report outcome 2.
- **P-W7:** `T2 = 1e-4`. G-W5 must fail.

Each plant fails if its gate stays green with the plant in, at the gate's own number above.

## 5. Staked, before the read

- **The logarithm stops.** At `λ = 1` every one of the 35 cones carries a mass `μ` of order one (`G / 3 = 2.5` a
  beat at the axis cones), so light's logarithm from them is cut at the cell's scale and `L` at `λ = 1` is zero
  within `N_L`; along the ladder `|L|` grows back toward `1.845477` as `λ -> 0`.
- **No value of `delta_gamma` is forecast.**

## 6. Outcomes: exactly one, taken in this order

1. **NOT READ.** A gate is red or a plant is not caught.
2. **RUNS.** At `λ = 1`, `|L| / 2 > b / ln (1 / 0.0125)` on a pair: the masses do not stop light's running.
3. **TWO.** `|delta_plus - delta_minus| > b` at `λ = 1`.
4. Otherwise `delta_gamma` at `λ = 1` lies in HAND-1's cells (section 6): AWAY, STILL, PART, **ONE-SPEED**
   (`X_F - b` to `X_F + b`), BETWEEN, BAND, OVER.

Reported with it, deciding nothing: `delta_gamma` and `L` at each `λ` of the ladder, and the `λ` at which
`delta_gamma` crosses `X_F` if it does, by the ladder's interpolation in `ln λ`.

## 7. What each outcome states

- ONE-SPEED: with the read's turn at the strength the walk's own hops and a one-bit read along colour give, light
  and the electron have one one-loop deficit on the beat. The hand is then derived up to the identification owed
  below.
- RUNS, TWO, or another cell: the strength `G / 3` does not give one speed; the cell gives the gap as a number, and
  the ladder gives the `λ` that would.
- **Owed beside any outcome:** that the record's read is this one, taken after each hop along the colour axis
  (floor 4 takes one read a beat along that axis); the partners on light's side beside `0.0103789`.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL,
M-BOUND-HYPOTHESIS-UNMET, M-BARE-CHARGE.

- M-BARE-CHARGE: 'dressed' is LinkRead's word for a hop carrying its link's phase; no bare charge is read, the
  observable is light's static response, gauge-invariant by G-W3 and G-W4.
- M-PLANT-OBS, M-PLANT-SECTOR: each plant names its gate and its failing number, and is nonzero in the sector the
  plant acts on (the four-band carrier's thing and mirror blocks).
- M-LOOP-BLIND: no loop marginal is read; the read is light's static response, gauge-invariant by G-W3 and G-W4.
- M-VOLUME-SCALE: the cubature is the continuum zone's, no lattice of finite size; `N_gamma` holds the resolution.
- M-CONTROL-CANNOT-FAIL: each plant's failing outcome is stated with its number (section 4).
- M-BOUND-HYPOTHESIS-UNMET: `WilsonRead.gap_iff` needs `m ≠ 0` away from the origin: the run constructs it,
  `K_s(k) > 0` at every mode with `cos (w_s k_{a_s}) ≠ 1`, checked by G-W8; `LinkRead.turnOp_dress` needs the link
  longitudinal: G-W4 constructs that case, G-W2 and G-W3 read the transverse one.

The regime of every number read here: the beat of `beat_list()`, the read's strength `λ` on the ladder
`1, 1/4, 1/16, 1/64` with the staked point `λ = 1` (ReadLeak's), HAND-1's six `q` and its cubature tolerances.

witness: `CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.WilsonRead.gap_iff`, `CIRISHolon.LinkRead.turnOp_dress`.
